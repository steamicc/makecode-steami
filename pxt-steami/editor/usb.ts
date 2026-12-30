/// <reference path="../node_modules/pxt-core/built/pxtlib.d.ts" />

import { flashImage } from './hex';
import { JacdacLink, MemoryAccess } from './jacdac';
import { LineCutter } from './lines';
import { translateMissingModule } from './missing-module';

/** The state of `carte`, of the package @steamicc/board-connection: the part used here. */
interface BoardState {
    /** The board is connected. */
    connectee: boolean;
    /** A connection has started. */
    connexion: boolean;
    /** Progress of a download, from 0 to 1. */
    progression: number | null;
    /** The last error, in French, and its code. */
    erreur: string | null;
    raison: string | null;
}

interface Board {
    readonly etat: BoardState;
    connecter(
        id: string,
        dapjsUrl?: string,
        options?: { choisir: () => Promise<pxt.usb.USBDevice> },
    ): Promise<void>;
    deconnecter(): Promise<void>;
    /** Gives true if the download succeeded. */
    flasherDonnees(id: string, data: ArrayBuffer): Promise<boolean>;
    /** Reads and writes the memory of the board while its program runs. */
    accederMemoire: MemoryAccess;
    ecouterSerie(listener: (bytes: Uint8Array) => void): () => void;
    abonner(listener: (state: BoardState) => void): () => void;
}

// Built from board-connection.mjs.
declare const SteamiBoard: { board: Board };

const ID = 'makecode';
/** The channel of the panel of the Jacdac modules. */
const JACDAC = 'jacdac';
export const VENDOR_ID = 0x0d28;
export const PRODUCT_ID = 0x0204;

/** The kinds of error for which MakeCode has its own explanations. */
const ERROR_TYPES: pxt.Map<string> = {
    'deja-utilisee': 'devicelocked',
    'daplink-decale': 'inittimeout',
};

function error(message: string, type?: string): Error {
    const e = new Error(message);
    if (type) (e as any).type = type;
    return e;
}

function boardError(state: BoardState): Error {
    return error(
        state.erreur || 'The board is busy.',
        ERROR_TYPES[state.raison],
    );
}

/**
 * The link between MakeCode and the board, through the connection shared with the wiki and the Python
 * editor. MakeCode shows the windows and the progress, and saves the file after a failure.
 */
export class SteamiWrapper implements pxt.packetio.PacketIOWrapper {
    readonly icon = 'usb';
    readonly familyID = VENDOR_ID;

    onSerial = (_buf: Uint8Array, _isStderr: boolean) => {};
    onCustomEvent = (_type: string, _payload: Uint8Array) => {};

    private readonly board = SteamiBoard.board;
    private readonly lines = new LineCutter(line =>
        this.onSerial(translateMissingModule(line), false),
    );
    private readonly jacdac = new JacdacLink(
        exchange => this.board.accederMemoire(exchange),
        frame => this.onCustomEvent(JACDAC, frame),
    );
    private connecting: Promise<void>;
    private connected = false;
    private lastSerialNumber: string;
    private onProgress: (progress: number) => void;

    constructor(public readonly io: pxt.packetio.PacketIO) {
        // MakeCode tells when a board that it knows is plugged in. The shared connection sees by itself
        // that the board is unplugged.
        this.io.onDeviceConnectionChanged = connect => {
            if (connect)
                this.reconnectAsync().catch(e =>
                    pxt.debug(`usb: ${e.message}`),
                );
        };
        this.board.ecouterSerie(bytes => this.lines.add(bytes));
        this.board.abonner(state => this.follow(state));
    }

    isConnected(): boolean {
        return this.board.etat.connectee;
    }

    isConnecting(): boolean {
        return !!this.connecting;
    }

    reconnectAsync(): Promise<void> {
        if (this.isConnected()) return Promise.resolve();
        if (!this.connecting) {
            this.connecting = this.connectAsync().finally(() => {
                this.connecting = undefined;
                this.io.onConnectionChanged();
            });
            this.io.onConnectionChanged();
        }
        return this.connecting;
    }

    disconnectAsync(): Promise<void> {
        return this.board.deconnecter();
    }

    async reflashAsync(
        resp: pxtc.CompileResult,
        progressCallback?: (percentageComplete: number) => void,
    ): Promise<void> {
        await this.reconnectAsync();
        const hex = resp.outfiles[pxtc.BINARY_HEX];
        const data = flashImage(hex) || new TextEncoder().encode(hex);
        this.onProgress = progressCallback;
        this.jacdac.forget();
        try {
            if (
                !(await this.board.flasherDonnees(
                    ID,
                    data.buffer as ArrayBuffer,
                ))
            )
                throw boardError(this.board.etat);
        } finally {
            this.onProgress = undefined;
        }
    }

    /** The panel of the Jacdac modules sends its packets to the board. */
    sendCustomEventAsync(type: string, payload: Uint8Array): Promise<void> {
        if (type === JACDAC) this.jacdac.send(payload);
        return Promise.resolve();
    }

    /** Open the first board that is free, starting with the last one used. */
    private async connectAsync(): Promise<void> {
        const devices = (await pxt.usb.tryGetDevicesAsync()).filter(
            device =>
                device.vendorId === VENDOR_ID &&
                device.productId === PRODUCT_ID,
        );
        if (!devices.length) throw error('Device not found.', 'devicenotfound');
        const isLast = (device: pxt.usb.USBDevice) =>
            device.serialNumber === this.lastSerialNumber ? 1 : 0;
        devices.sort((a, b) => isLast(b) - isLast(a));

        for (const device of devices) {
            await this.board.connecter(ID, undefined, {
                choisir: async () => device,
            });
            if (this.isConnected()) {
                this.lastSerialNumber = device.serialNumber;
                this.ownDevice(device);
                return;
            }
        }
        throw boardError(this.board.etat);
    }

    private follow(state: BoardState) {
        if (state.progression !== null) this.onProgress?.(state.progression);
        if (state.connectee === this.connected) return;
        this.connected = state.connectee;
        if (this.connected) this.jacdac.start();
        else {
            this.jacdac.stop();
            this.lines.clear();
            this.ownDevice(null);
        }
        this.io.onConnectionChanged();
    }

    /** MakeCode forgets this device on request, and waits for another one when there is none. */
    private ownDevice(device: pxt.usb.USBDevice | null) {
        (this.io as any).dev = device;
    }
}

export function mkSteamiPacketIOWrapper(
    io: pxt.packetio.PacketIO,
): pxt.packetio.PacketIOWrapper {
    return new SteamiWrapper(io);
}
