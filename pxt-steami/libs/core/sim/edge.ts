namespace pxsim {
    interface EdgePinRow {
        input: HTMLInputElement;
        text: HTMLOutputElement;
    }

    // The pins of the edge connector. Each pin of the program has a row under the board: a slider for what
    // it reads, or the value that the program writes.
    export class BoardEdgeState {
        // What the slider gives, 0 to 1023, or null before anyone moves it.
        private chosen: { [pin: number]: number } = {};
        private pulls: { [pin: number]: number } = {};
        private written: { [pin: number]: number } = {};
        private rows: { [pin: number]: EdgePinRow } = {};

        // A digital input changes in the middle of the range of the slider.
        private level(pin: number): number {
            if (this.chosen[pin] !== undefined) return this.chosen[pin];
            return this.pulls[pin] === 1 ? 1023 : 0;
        }

        readDigital(pin: number): number {
            const value = this.level(pin) >= 512 ? 1 : 0;
            this.showInput(pin, true);
            return value;
        }

        readAnalog(pin: number): number {
            this.showInput(pin, false);
            return this.level(pin);
        }

        setPull(pin: number, pull: number): void {
            this.pulls[pin] = pull;
            this.showInput(pin, true);
        }

        write(pin: number, value: number, text: string): void {
            this.written[pin] = value;
            const row = this.row(pin);
            if (!row) return;
            row.input.disabled = true;
            row.input.step = '1';
            row.input.value = '' + value;
            this.setText(pin, text);
        }

        private setText(pin: number, text: string): void {
            const row = this.rows[pin];
            if (row.text.textContent !== text) row.text.textContent = text;
            row.input.setAttribute('aria-valuetext', text);
        }

        private showInput(pin: number, digital: boolean): void {
            delete this.written[pin];
            const row = this.row(pin);
            if (!row) return;
            const value = this.level(pin);
            row.input.disabled = false;
            row.input.step = digital ? '1023' : '1';
            row.input.value = '' + value;
            this.setText(pin, digital ? (value >= 512 ? '1' : '0') : '' + value);
        }

        private row(pin: number): EdgePinRow {
            const row = panelRow('P' + pin);
            if (row) {
                row.title = localization.lf('pin of the edge connector');
                const name = document.createElement('span');
                name.textContent = 'P' + pin;
                name.style.width = '28px';
                const input = document.createElement('input');
                input.type = 'range';
                input.min = '0';
                input.max = '1023';
                input.setAttribute('aria-label', 'P' + pin);
                const text = document.createElement('output');
                input.addEventListener('input', () => {
                    this.chosen[pin] = +input.value;
                    this.setText(pin, input.step === '1023' ? (+input.value ? '1' : '0') : input.value);
                });
                row.append(name, input, text);
                this.rows[pin] = { input, text };
            }
            return this.rows[pin];
        }
    }

    export interface BoardEdgeBoard extends CommonBoard {
        boardEdge: BoardEdgeState;
    }

    export function boardEdge(): BoardEdgeState {
        return (board() as BoardEdgeBoard).boardEdge;
    }
}

namespace pxsim.edge {
    export function _read(pin: number): number {
        return boardEdge().readDigital(pin);
    }

    export function _write(pin: number, value: number): void {
        boardEdge().write(pin, value ? 1023 : 0, value ? '1' : '0');
    }

    export function _setPull(pin: number, pull: number): void {
        boardEdge().setPull(pin, pull);
    }

    export function _readAnalog(pin: number): number {
        return boardEdge().readAnalog(pin);
    }

    export function _writePwm(pin: number, value: number, periodUs: number): void {
        boardEdge().write(pin, value, `${Math.round((value * 100) / 1023)} %`);
    }

    export function _writeServo(pin: number, pulseUs: number): void {
        const angle = Math.round(((pulseUs - 500) * 180) / 2000);
        boardEdge().write(pin, Math.round((angle * 1023) / 180), `${angle} °`);
    }

    export function _tone(pin: number, hertz: number): void {
        boardEdge().write(pin, hertz ? 512 : 0, hertz ? `♪ ${hertz} Hz` : '0');
        if (hertz) AudioContextManager.tone(hertz, 0.5);
        else AudioContextManager.stop();
    }
}
