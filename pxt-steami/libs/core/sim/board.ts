namespace pxsim {
    const PADS = ['P24', 'P25', 'P28', 'P29'];

    // The four pads of the board. A button under the board connects each of them to GND.
    export class BoardPadsState {
        private grounded = [false, false, false, false];
        // What the program writes, or null for an input.
        private written: number[] = [null, null, null, null];
        private buttons: HTMLButtonElement[] = [];

        read(pad: number): number {
            this.show(pad);
            return this.grounded[pad] || this.written[pad] === 0 ? 0 : 1;
        }

        write(pad: number, value: number): void {
            this.written[pad] = value;
            this.show(pad);
        }

        private show(pad: number): void {
            const row = panelRow('pads', 'div');
            if (row)
                PADS.forEach((name, i) => {
                    const button = document.createElement('button');
                    button.dataset.pad = name;
                    button.addEventListener('click', () => {
                        this.grounded[i] = !this.grounded[i];
                        this.show(i);
                    });
                    this.buttons[i] = button;
                    row.append(button);
                    this.show(i);
                });
            const level = this.grounded[pad] || this.written[pad] === 0 ? 0 : 1;
            const button = this.buttons[pad];
            if (!button) return;
            button.textContent = `${PADS[pad]}${this.grounded[pad] ? ' ⏚' : ''} : ${level}`;
            button.title = localization.lf('connect the pad to GND');
            button.setAttribute('aria-pressed', '' + this.grounded[pad]);
        }
    }

    // The file of the USB drive. A row under the board shows its name, its number of lines and its last line.
    export class BoardUsbFileState {
        private name = 'DATA.CSV';
        lines: string[] = [];
        private text: HTMLElement;

        setName(name: string, extension: string): boolean {
            // As the drive: 8 characters and 3, without the characters that FAT refuses.
            const refused = /^ |["*+,./:;<=>?[\\\]|\x00-\x1f\x7f-\uffff]/;
            if (!name || name.length > 8 || extension.length > 3 || refused.test(name) || refused.test(extension)) return false;
            this.name = (extension ? `${name}.${extension}` : name).toUpperCase();
            this.show();
            return true;
        }

        show(): void {
            const row = panelRow('usbfile', 'div');
            if (row) {
                row.title = localization.lf('file of the USB drive');
                this.text = document.createElement('output');
                row.append('📄 ', this.text);
            }
            if (!this.text) return;
            const last = this.lines.length ? ` : ${this.lines[this.lines.length - 1]}` : '';
            this.text.textContent = `${this.name} (${this.lines.length})${last}`;
        }
    }

    export interface BoardPartsBoard extends CommonBoard {
        boardPads: BoardPadsState;
        boardUsbFile: BoardUsbFileState;
        boardName: string;
    }

    export function boardParts(): BoardPartsBoard {
        return board() as BoardPartsBoard;
    }
}

namespace pxsim.pads {
    export function _pad(pad: number, op: number): void {
        const done = answerSoon();
        const state = boardParts().boardPads;
        if (pad < 0 || pad > 3) return done(0);
        if (op === 0) return done(state.read(pad));
        // An output starts released: 1.
        state.write(pad, op === 1 ? 0 : op === 3 || op === 4 ? null : 1);
        done(1);
    }
}

namespace pxsim.usbFile {
    export function _setName(name: string, extension: string): void {
        answerSoon()(boardParts().boardUsbFile.setName(name, extension));
    }

    export function _writeLine(text: string): void {
        const done = answerSoon();
        const file = boardParts().boardUsbFile;
        file.lines.push(text);
        file.show();
        // As slow as the board.
        runtime.schedule(() => done(true), 6 * (text.length + 1));
    }

    export function _isEmpty(): void {
        const done = answerSoon();
        const file = boardParts().boardUsbFile;
        file.show();
        done(!file.lines.length);
    }

    export function _clear(): void {
        const done = answerSoon();
        const file = boardParts().boardUsbFile;
        file.lines = [];
        file.show();
        runtime.schedule(() => done(true), 400);
    }
}

namespace pxsim.steami {
    // The chips of a V1c board on its internal bus.
    const chips: [number, string][] = [
        [0x1e, 'LIS2MDL'],
        [0x20, 'MCP23009E'],
        [0x29, 'VL53L1X'],
        [0x3b, 'DAPLink'],
        [0x55, 'BQ27441'],
        [0x6b, 'ISM330DL'],
        [0x76, 'BME280']
    ];

    export function _text(what: number): void {
        answerSoon()(what === 0 ? 'V1c' : what === 1 ? 'config' : boardParts().boardName);
    }

    export function _revision(): void {
        answerSoon()(131);
    }

    export function _has(feature: number): void {
        // Neither light, color nor gesture on a V1c.
        answerSoon()(feature >= 0 && feature < 18 && (feature < 8 || feature > 10));
    }

    export function _setName(name: string): void {
        boardParts().boardName = name;
        answerSoon()(true);
    }

    export function _printInfo(): void {
        const done = answerSoon();
        control.__log(1, 'STeaMi V1c\n' + chips.map(([address, name]) => `0x${address.toString(16)} ${name}\n`).join(''));
        done(undefined);
    }

    export function _scan(): void {
        answerSoon()(new RefBuffer(new Uint8Array(chips.map(([address]) => address))));
    }
}
