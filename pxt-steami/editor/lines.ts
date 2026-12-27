const NEW_LINE = 10;

/** Time after which the start of a line is given without waiting for its end. */
export const PARTIAL_LINE_MS = 500;

/**
 * Cuts the bytes of the serial port into lines: "Show data" reads a number cut in two as two numbers,
 * and an accent cut in two is lost.
 */
export class LineCutter {
    private pending: number[] = [];
    private timer: any;

    constructor(private readonly onLine: (line: Uint8Array) => void) {}

    add(bytes: Uint8Array) {
        clearTimeout(this.timer);
        for (const byte of Array.from(bytes)) {
            this.pending.push(byte);
            if (byte === NEW_LINE) this.flush();
        }
        if (this.pending.length) this.timer = setTimeout(() => this.flush(), PARTIAL_LINE_MS);
    }

    clear() {
        clearTimeout(this.timer);
        this.pending = [];
    }

    private flush() {
        const line = Uint8Array.from(this.pending);
        this.clear();
        this.onLine(line);
    }
}
