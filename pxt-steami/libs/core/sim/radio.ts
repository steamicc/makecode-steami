namespace pxsim {
    interface RadioMessage {
        kind: number;
        name: string;
        value: string;
    }

    // Another board, that the page plays: a line under the board sends its messages, and a slider moves it away.
    export class BoardRadioState {
        static readonly OTHER = 'STeaMi-51A0';
        queue: RadioMessage[] = [];
        last: RadioMessage = { kind: 0, name: '', value: '' };
        listening = false;
        signal = -55;
        fresh = false;
        private sent: HTMLOutputElement;
        // What the other board said last, as its announcement.
        private announced = '';

        show(): void {
            const row = panelRow('radio', 'div');
            if (!row) return;
            const input = document.createElement('input');
            input.type = 'text';
            input.placeholder = localization.lf('message from another board: a text, 12 or x=12');
            input.setAttribute('aria-label', input.placeholder);
            const button = document.createElement('button');
            button.textContent = '📡';
            button.title = localization.lf('send the message to the board');
            button.setAttribute('aria-label', button.title);
            button.style.flex = '0 0 40px';
            const send = () => this.receive(input.value);
            button.addEventListener('click', send);
            input.addEventListener('keydown', event => {
                if (event.key === 'Enter') send();
            });
            row.append(input, button);
        }

        showSignal(): void {
            const row = panelRow('signal');
            if (!row) return;
            row.title = localization.lf('signal of the other board');
            const icon = document.createElement('span');
            icon.textContent = '📶';
            icon.setAttribute('aria-hidden', 'true');
            const input = document.createElement('input');
            input.type = 'range';
            input.min = '-100';
            input.max = '-30';
            input.value = '' + this.signal;
            input.setAttribute('aria-label', row.title);
            const text = document.createElement('output');
            const write = () => {
                text.textContent = `${this.signal} dBm`;
                input.setAttribute('aria-valuetext', text.textContent);
            };
            input.addEventListener('input', () => {
                this.signal = +input.value;
                write();
            });
            write();
            row.append(icon, input, text);
        }

        private receive(text: string): void {
            this.announced = text;
            this.fresh = true;
            const named = /^([^=]+)=(.*)$/.exec(text);
            const name = named ? named[1].trim() : '';
            const value = named ? named[2].trim() : text;
            const isNumber = value.trim() !== '' && isFinite(+value);
            const kind = isNumber ? (/^\s*-?\d+\s*$/.test(value) ? 1 : 2) : named ? 3 : 0;
            // As the board: the oldest of nine messages is lost.
            this.queue.push({ kind, name, value });
            if (this.queue.length > 8) this.queue.shift();
        }

        // "Door=1" is an announcement of the other board under the name Door.
        hears(name: string): boolean {
            return name === BoardRadioState.OTHER || this.announced.startsWith(name + '=');
        }

        number(): number {
            const value = Math.round(+this.announced.replace(/^[^=]*=/, ''));
            return isFinite(value) && Math.abs(value) <= 32767 ? value : 0;
        }

        text(): string {
            const text = this.announced.replace(/^[^=]*=/, '');
            return isFinite(+text) ? '' : text;
        }

        // The last message that the program sent, or its announcement.
        write(text: string): void {
            const row = panelRow('radio-sent', 'div');
            if (row) {
                row.title = localization.lf('what the board sends');
                const icon = document.createElement('span');
                icon.textContent = '📤';
                icon.setAttribute('aria-hidden', 'true');
                this.sent = document.createElement('output');
                this.sent.style.flex = '1';
                this.sent.style.textAlign = 'left';
                row.append(icon, this.sent);
            }
            if (this.sent) this.sent.textContent = text;
        }
    }

    export interface BoardRadioBoard extends CommonBoard {
        boardRadio: BoardRadioState;
    }

    export function boardRadio(): BoardRadioState {
        return (board() as BoardRadioBoard).boardRadio;
    }
}

namespace pxsim.radio {
    export function _begin(): void {
        answerSoon()(true);
    }

    export function _send(kind: number, name: string, value: number, text: string): void {
        const done = answerSoon();
        const body = kind === 1 ? '' + value : text;
        boardRadio().write(name ? `${name} = ${body}` : body);
        // As slow as the board.
        runtime.schedule(() => done(true), 600);
    }

    export function _receive(): void {
        const done = answerSoon();
        const radio = boardRadio();
        radio.show();
        const next = radio.queue.shift();
        if (next) radio.last = next;
        done(!!next);
    }

    export function _kind(): number {
        return boardRadio().last.kind;
    }

    export function _part(what: number): string {
        const last = boardRadio().last;
        return what === 0 ? last.name : what === 1 ? last.value : BoardRadioState.OTHER.slice(-4);
    }

    export function _advertise(what: number, as: string, value: number, text: string): void {
        const done = answerSoon();
        const name = as || 'STeaMi-0000';
        const refused = (what === 1 && Math.abs(Math.round(value)) > 32767) || (what === 2 && name.length + text.length > 26);
        if (!refused) boardRadio().write(`📢 ${name}${what === 1 ? ' : ' + Math.round(value) : what === 2 ? ' : ' + text : ''}`);
        done(!refused);
    }

    export function _set(what: number, value: number): void {
        const done = answerSoon();
        if (what === 2) boardRadio().write('');
        if (what === 3) boardRadio().listening = value !== 0;
        done(undefined);
    }

    export function _about(what: number, name: string): void {
        const done = answerSoon();
        const radio = boardRadio();
        radio.show();
        radio.showSignal();
        if (!radio.hears(name)) return done(0);
        const fresh = radio.fresh;
        if (what === 3) radio.fresh = false;
        done(what === 0 ? 1 : what === 1 ? radio.signal : what === 2 ? radio.number() : fresh ? 1 : 0);
    }

    export function _text(what: number, name: string): void {
        const done = answerSoon();
        const radio = boardRadio();
        if (what === 0) return done('STeaMi-0000');
        radio.show();
        radio.showSignal();
        done(radio.hears(name) ? radio.text() : '');
    }

    export function _devices(prefix: string): void {
        const done = answerSoon();
        boardRadio().showSignal();
        done(BoardRadioState.OTHER);
    }
}
