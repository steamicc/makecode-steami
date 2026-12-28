/** Words of the memory of the board, read and written while its program runs. */
export interface Memory {
    lire(address: number, count: number): Promise<Uint32Array>;
    ecrire(address: number, words: Uint32Array): Promise<void>;
}

/** Runs one exchange with the memory, in turn with the other commands sent to the board. */
export type MemoryAccess = <T>(
    exchange: (memory: Memory) => Promise<T>,
) => Promise<T>;

const RAM_START = 0x20000000;
const RAM_END = 0x20030000;
/** Raises an interrupt of the board: one bit for each. */
const NVIC_ISPR = 0xe000e200;

// The exchange buffer, from mbbridge.cpp of pxt-jacdac, in words: the signature, the number of the
// interrupt, a frame for the computer, a frame for the board. The program leaves its address in the
// last word of the RAM.
const SIGNATURE = [0x786d444a, 0xb0a6c0e9];
const FROM_BOARD = 3;
const TO_BOARD = FROM_BOARD + 64;
/** One USB packet: the signature and a short frame, as most are. */
const FIRST_READ = 14;

/** Size given by the board at its start: it waits for the computer. */
const WAITING = 0xff;
const FRAME_HEADER = 12;
const MAX_FRAME = 252;

/** Nothing to read: time before the next look. */
export const IDLE_MS = 10;
/** No Jacdac in the program, or no answer: time before the next search. */
export const SEARCH_MS = 1000;
/** Frames that wait for the board: the next ones are lost. */
export const MAX_WAITING = 40;

/** A frame starts with its CRC on two bytes, then the size of its data. */
const dataSize = (firstWord: number) => (firstWord >>> 16) & 0xff;

/**
 * The Jacdac frames that the program of the board receives and sends, and those that the panel of
 * the simulator sends to the modules.
 */
export class JacdacLink {
    /** The loop that runs, null when stopped. A new one never lets an old one go on. */
    private loop: object = null;
    private toSend: Uint32Array[] = [];
    /** Address of the exchange buffer, 0 when it is not known. */
    private buffer = 0;
    private wake: () => void;

    constructor(
        private readonly access: MemoryAccess,
        private readonly onFrame: (frame: Uint8Array) => void,
    ) {}

    start(): void {
        if (this.loop) return;
        this.loop = {};
        void this.run(this.loop);
    }

    stop(): void {
        this.loop = null;
        this.forget();
        this.wake?.();
    }

    /** The program changes: its buffer is somewhere else. */
    forget(): void {
        this.buffer = 0;
        this.toSend = [];
    }

    /** Dropped when the program of the board has no Jacdac. */
    send(frame: Uint8Array): void {
        if (
            !this.buffer ||
            frame.length < FRAME_HEADER ||
            frame.length > MAX_FRAME
        )
            return;
        if (this.toSend.length >= MAX_WAITING) return;
        const bytes = new Uint8Array((frame.length + 3) & ~3);
        bytes.set(frame);
        this.toSend.push(new Uint32Array(bytes.buffer));
    }

    private async run(loop: object): Promise<void> {
        while (this.loop === loop) {
            let pause = SEARCH_MS;
            try {
                if (!this.buffer) {
                    const buffer = await this.access(memory =>
                        this.find(memory),
                    );
                    if (this.loop !== loop) return;
                    this.buffer = buffer;
                }
                if (this.buffer) pause = (await this.exchange()) ? 0 : IDLE_MS;
            } catch (e) {
                // Download in progress, board that restarts...
                if (this.loop === loop) this.forget();
            }
            if (pause && this.loop === loop) await this.sleep(pause);
        }
    }

    private sleep(ms: number): Promise<void> {
        return new Promise(resolve => {
            const timer = setTimeout(resolve, ms);
            this.wake = () => {
                clearTimeout(timer);
                resolve();
            };
        });
    }

    private async find(memory: Memory): Promise<number> {
        const [address] = await memory.lire(RAM_END - 4, 1);
        const last = RAM_END - 4 * (TO_BOARD + 64);
        if (address < RAM_START || address > last || address % 4) return 0;
        const words = await memory.lire(address, 2);
        return words[0] === SIGNATURE[0] && words[1] === SIGNATURE[1]
            ? address
            : 0;
    }

    /** One frame at most in each direction. Gives true if there was one. */
    private async exchange(): Promise<boolean> {
        const buffer = this.buffer;
        const frame = await this.access(memory => this.receive(memory, buffer));
        if (frame && this.buffer === buffer) this.onFrame(frame);
        if (!this.toSend.length) return !!frame;
        const sent = await this.access(memory => this.transmit(memory, buffer));
        return !!frame || sent;
    }

    private async receive(
        memory: Memory,
        buffer: number,
    ): Promise<Uint8Array | null> {
        const words = await memory.lire(buffer, FIRST_READ);
        if (words[0] !== SIGNATURE[0] || words[1] !== SIGNATURE[1])
            throw new Error('Another program runs on the board.');
        const size = dataSize(words[FROM_BOARD]);
        if (!size) return null;

        let frame: Uint8Array = null;
        if (size !== WAITING) {
            const count = Math.ceil((FRAME_HEADER + size) / 4);
            const all = new Uint32Array(count);
            const known = words.slice(FROM_BOARD, FROM_BOARD + count);
            all.set(known);
            if (count > known.length)
                all.set(
                    await memory.lire(
                        buffer + 4 * FIRST_READ,
                        count - known.length,
                    ),
                    known.length,
                );
            frame = new Uint8Array(all.buffer, 0, FRAME_HEADER + size);
        }
        // The place is free: the board puts the next frame there.
        await memory.ecrire(buffer + 4 * FROM_BOARD, new Uint32Array([0]));
        await this.interrupt(memory, words[2] & 0xff);
        return frame;
    }

    private async transmit(memory: Memory, buffer: number): Promise<boolean> {
        const [, , irq] = await memory.lire(buffer, 3);
        const [taken] = await memory.lire(buffer + 4 * TO_BOARD, 1);
        // A download or a restart may have emptied the queue meanwhile.
        if (dataSize(taken) || !this.toSend.length) return false;
        const frame = this.toSend.shift();
        // The first word says that the frame is there: it goes last.
        await memory.ecrire(buffer + 4 * (TO_BOARD + 1), frame.slice(1));
        await memory.ecrire(buffer + 4 * TO_BOARD, frame.slice(0, 1));
        await this.interrupt(memory, irq & 0xff);
        return true;
    }

    private interrupt(memory: Memory, irq: number): Promise<void> {
        return memory.ecrire(
            NVIC_ISPR + 4 * (irq >> 5),
            new Uint32Array([(1 << (irq & 31)) >>> 0]),
        );
    }
}
