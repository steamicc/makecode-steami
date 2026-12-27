namespace pxsim {
    interface ScreenModule {
        memory: WebAssembly.Memory;
        _initialize(): void;
        start(): void;
        reserve(size: number): number;
        release(address: number): void;
        run(
            op: number,
            numbers: number,
            count: number,
            s: number,
            t: number,
        ): number;
        pixels(): number;
    }

    // The screen: the code of the board, compiled to WebAssembly by tools/screen-simulator.
    export class BoardScreenState {
        static readonly SIZE = 240;
        // Counts the frames, for the drawing of the board: 0 when the program does not use the screen.
        version = 0;
        private module: ScreenModule;

        async startAsync(): Promise<void> {
            if (this.module) return;
            const bytes = Uint8Array.from(atob(SCREEN_WASM), c =>
                c.charCodeAt(0),
            );
            const none = () => 0;
            const { instance } = await WebAssembly.instantiate(bytes, {
                // Only for the messages of the library, which the simulator does not show.
                wasi_snapshot_preview1: {
                    fd_write: none,
                    fd_close: none,
                    fd_seek: none,
                },
            });
            const module = instance.exports as unknown as ScreenModule;
            module._initialize();
            module.start();
            this.module = module;
        }

        run(op: number, numbers: number[], s: string, t: string): number {
            const m = this.module;
            const utf8 = (text: string) =>
                new TextEncoder().encode(text + '\0');
            const data = [
                new Uint8Array(
                    new Float32Array(numbers.length ? numbers : [0]).buffer,
                ),
                utf8(s),
                utf8(t),
            ];
            // Reserve first: it can move the memory.
            const at = data.map(bytes => m.reserve(bytes.length));
            data.forEach((bytes, i) =>
                new Uint8Array(m.memory.buffer).set(bytes, at[i]),
            );
            const result = m.run(op, at[0], numbers.length, at[1], at[2]);
            at.forEach(address => m.release(address));
            this.changed();
            return result;
        }

        changed(): void {
            this.version++;
            runtime.queueDisplayUpdate();
        }

        // The pixels, for a canvas.
        image(): ImageData {
            const n = BoardScreenState.SIZE * BoardScreenState.SIZE;
            const pixels = new Uint16Array(
                this.module.memory.buffer,
                this.module.pixels(),
                n,
            );
            const image = new ImageData(
                BoardScreenState.SIZE,
                BoardScreenState.SIZE,
            );
            for (let i = 0; i < n; i++) {
                const c = pixels[i];
                const [r, g, b] = [c >> 11, (c >> 5) & 63, c & 31];
                image.data[4 * i] = (r << 3) | (r >> 2);
                image.data[4 * i + 1] = (g << 2) | (g >> 4);
                image.data[4 * i + 2] = (b << 3) | (b >> 2);
                image.data[4 * i + 3] = 255;
            }
            return image;
        }
    }

    export interface BoardScreenBoard extends CommonBoard {
        boardScreen: BoardScreenState;
    }

    export function boardScreen(): BoardScreenState {
        return (board() as BoardScreenBoard).boardScreen;
    }
}

namespace pxsim.screen {
    export function _begin(): void {
        const resume = getResume();
        boardScreen()
            .startAsync()
            .then(() => resume());
    }

    export function _run(
        op: number,
        numbers: RefCollection,
        s: string,
        t: string,
    ): number {
        return boardScreen().run(op, numbers.toArray() as number[], s, t);
    }

    export function _show(): void {
        const resume = getResume();
        boardScreen().changed();
        setTimeout(resume, 0);
    }

    // As SteamiScreen::scroll(), which sleeps between two images: a module cannot.
    export function _scroll(text: string, delay: number, color: number): void {
        const resume = getResume();
        const mine = runtime;
        const state = boardScreen();
        const [TEXT_AT, RECTANGLE, TEXT_WIDTH, TEXT_HEIGHT, PIXELS] = [
            4, 18, 23, 24, 1,
        ];
        const size = BoardScreenState.SIZE;
        const width = state.run(TEXT_WIDTH, [0, 1], text, '');
        const height = state.run(TEXT_HEIGHT, [0, 1], '', '');
        const y = (size - height) / 2;
        let x = size;
        const step = () => {
            if (mine.dead) return;
            x -= 2;
            state.run(RECTANGLE, [0, 0, y, size, height, 1, PIXELS], '', '');
            state.run(TEXT_AT, [color, x, y, 1, PIXELS], text, '');
            if (x + width > 0) setTimeout(step, Math.max(0, delay));
            else resume();
        };
        if (text) step();
        else resume();
    }
}
