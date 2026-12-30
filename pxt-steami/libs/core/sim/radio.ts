namespace pxsim {
    interface RadioMessage {
        kind: number; // as _kind() of ../radio.cpp
        name: string;
        value: string;
        sender?: string;
        group?: number;
    }

    interface RadioAnnouncement {
        name: string;
        value: number;
        text: string;
    }

    // What the simulated boards send each other: a message, or an announcement.
    interface RadioPacket extends SimulatorBroadcastMessage {
        type: 'radiopacket';
        steami: { message?: RadioMessage; announcement?: RadioAnnouncement };
    }

    interface HeardBoard extends RadioAnnouncement {
        time: number;
        fresh: boolean;
    }

    /**
     * The other boards. While no other simulated board is heard, the page plays one: a line under the board sends its
     * messages, and a slider moves it away.
     *
     * A second simulated board opens at the first message that asks for it (see send): pxt does it, with the same
     * program. The page /multi has one board in each of its two editors.
     */
    export class BoardRadioState {
        static readonly FIRST = 'STeaMi-0000';
        static readonly OTHER = 'STeaMi-51A0';
        // The radio of the board hears nothing under this signal, in dBm (data sheet of the STM32WB55, at 1 Mbit/s).
        private static readonly FAINTEST = -96;
        // A silent board is forgotten after this time, as on the board.
        private static readonly MAX_AGE = 3000;
        readonly name = BoardRadioState.nameOfThisBoard();
        last: RadioMessage = { kind: 0, name: '', value: '' };
        // The program has blocks that listen: a second board is useful.
        listens = false;
        signal = -55;
        private queue: RadioMessage[] = [];
        private group = 0;
        // True when another simulated board was heard.
        private met = false;
        private heard = new Map<string, HeardBoard>();
        private announcement: RadioAnnouncement;
        private repeating = false;
        private sent: HTMLOutputElement;
        private title: HTMLOutputElement;
        // What the board that the page plays said last, as its announcement.
        private announced = '';
        private fresh = false;

        // pxt does not tell a board which one it is: its place in the page does.
        private static nameOfThisBoard(): string {
            try {
                const first = window.parent.document.querySelector('.simframe:not(.simmsg) iframe') as HTMLIFrameElement;
                const editor = window.parent.frameElement;
                const second = (first && first.contentWindow !== window) || (editor && editor.id === 'right');
                return second ? BoardRadioState.OTHER : BoardRadioState.FIRST;
            } catch (e) {
                // in the page of another site
                return BoardRadioState.FIRST;
            }
        }

        // The name and the group, as soon as the program uses the radio.
        showName(): void {
            const row = panelRow('radio-name', 'div');
            if (row) {
                this.title = document.createElement('output');
                this.title.style.flex = '1';
                this.title.style.textAlign = 'left';
                this.title.style.fontWeight = '600';
                row.append(this.title);
            }
            if (this.title) this.title.textContent = `${this.name} · ${localization.lf('group {0}', this.group)}`;
        }

        // Known from the start, before a block listens: a program may have two roles, one on each board.
        setProgram(code: string): void {
            this.listens = /\bradio\._(receive|about|devices)\b/.test(code);
        }

        setGroup(group: number): void {
            this.group = Math.max(0, Math.min(255, group));
            this.showName();
        }

        show(): void {
            this.showName();
            if (this.met) return;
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
            const send = () => this.play(input.value);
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

        // A message of the board that the page plays.
        private play(text: string): void {
            this.announced = text;
            this.fresh = true;
            const named = /^([^=]+)=(.*)$/.exec(text);
            const name = named ? named[1].trim() : '';
            const value = named ? named[2].trim() : text;
            const isNumber = value.trim() !== '' && isFinite(+value);
            const kind = isNumber ? (/^\s*-?\d+\s*$/.test(value) ? 1 : 2) : named ? 3 : 0;
            this.push({ kind, name, value });
        }

        // As the board: the oldest of nine messages is lost.
        private push(message: RadioMessage): void {
            this.queue.push(message);
            if (this.queue.length > 8) this.queue.shift();
        }

        // The next message of the group. A second board gets its first message before its program chooses the group:
        // the messages of the other groups are left out here, and not when they arrive.
        take(): boolean {
            while (this.queue.length) {
                const next = this.queue.shift();
                if (next.group !== undefined && next.group !== this.group) continue;
                if (next.group !== undefined) this.meet();
                this.last = next;
                return true;
            }
            return false;
        }

        // Another simulated board is there: the page stops playing one.
        private meet(): void {
            if (this.met) return;
            this.met = true;
            const row = document.querySelector('.sim-sensors [data-id="radio"]');
            if (row) row.remove();
            this.showSignal();
        }

        receivePacket(packet: RadioPacket): void {
            const { message, announcement } = packet.steami || ({} as RadioPacket['steami']);
            if (this.signal < BoardRadioState.FAINTEST) return;
            if (message) this.push(message);
            if (announcement) {
                this.meet();
                this.heard.set(announcement.name, { ...announcement, time: Date.now(), fresh: true });
            }
        }

        private post(steami: RadioPacket['steami']): void {
            Runtime.postMessage(<RadioPacket>{
                type: 'radiopacket',
                broadcast: true,
                // The twin of a program that only sends would not listen: no second board for it. The other editor of
                // /multi hears it all the same.
                toParentIFrameOnly: !this.listens,
                steami,
            });
        }

        send(message: RadioMessage): void {
            this.post({ message: { ...message, sender: this.name.slice(-4), group: this.group } });
        }

        announce(announcement: RadioAnnouncement): void {
            this.announcement = announcement;
            this.post({ announcement });
            if (this.repeating) return;
            this.repeating = true;
            const again = () => {
                this.repeating = !!this.announcement;
                if (!this.repeating) return;
                this.post({ announcement: this.announcement });
                runtime.schedule(again, 500);
            };
            runtime.schedule(again, 500);
        }

        stopAnnouncing(): void {
            this.announcement = undefined;
        }

        // What a board announced, or undefined when it is not heard. The page only plays a board while it is the only one.
        about(name: string): HeardBoard {
            if (this.met) {
                const board = this.heard.get(name);
                return board && Date.now() - board.time <= BoardRadioState.MAX_AGE ? board : undefined;
            }
            // "Door=1" is an announcement of the other board under the name Door.
            const played = name === BoardRadioState.OTHER || this.announced.startsWith(name + '=');
            if (!played || this.signal < BoardRadioState.FAINTEST) return undefined;
            const text = this.announced.replace(/^[^=]*=/, '');
            const value = Math.round(+text);
            const isNumber = isFinite(value);
            return {
                name,
                time: Date.now(),
                fresh: this.fresh,
                value: isNumber && Math.abs(value) <= 32767 ? value : 0,
                text: isNumber ? '' : text,
            };
        }

        // True once for each announcement.
        news(name: string): boolean {
            const board = this.about(name);
            if (!board || !board.fresh) return false;
            if (this.met) board.fresh = false;
            else this.fresh = false;
            return true;
        }

        names(prefix: string): string[] {
            if (!this.met) return this.about(BoardRadioState.OTHER) ? [BoardRadioState.OTHER] : [];
            return Array.from(this.heard.keys()).filter(name => name.startsWith(prefix) && this.about(name));
        }

        // The last message that the program sent, or its announcement.
        write(text: string): void {
            this.showName();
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
    // The blocks that read the other boards.
    function listen(): BoardRadioState {
        const radio = boardRadio();
        radio.show();
        radio.showSignal();
        return radio;
    }

    export function _begin(): void {
        answerSoon()(true);
    }

    // `sort` is not _kind(): 0 a text, 1 a number, 2 a text with a name.
    export function _send(sort: number, name: string, value: number, text: string): void {
        const done = answerSoon();
        const radio = boardRadio();
        const body = sort === 1 ? '' + value : text;
        radio.write(name ? `${name} = ${body}` : body);
        const kind = sort === 1 ? (Number.isInteger(value) ? 1 : 2) : sort === 2 ? 3 : 0;
        radio.send({ kind, name, value: body });
        // As slow as the board.
        runtime.schedule(() => done(true), 600);
    }

    export function _receive(): void {
        const done = answerSoon();
        const radio = boardRadio();
        radio.show();
        done(radio.take());
    }

    export function _kind(): number {
        return boardRadio().last.kind;
    }

    export function _part(what: number): string {
        const last = boardRadio().last;
        return what === 0 ? last.name : what === 1 ? last.value : last.sender || BoardRadioState.OTHER.slice(-4);
    }

    export function _advertise(what: number, as: string, value: number, text: string): void {
        const done = answerSoon();
        const radio = boardRadio();
        const name = as || radio.name;
        const rounded = Math.round(value);
        const refused = (what === 1 && Math.abs(rounded) > 32767) || (what === 2 && name.length + text.length > 26);
        if (!refused) {
            radio.write(`📢 ${name}${what === 1 ? ' : ' + rounded : what === 2 ? ' : ' + text : ''}`);
            radio.announce({ name, value: what === 1 ? rounded : 0, text: what === 2 ? text : '' });
        }
        done(!refused);
    }

    export function _set(what: number, value: number): void {
        const done = answerSoon();
        const radio = boardRadio();
        if (what === 0) radio.setGroup(value);
        if (what === 2) {
            radio.stopAnnouncing();
            radio.write('');
        }
        done(undefined);
    }

    export function _about(what: number, name: string): void {
        const done = answerSoon();
        const radio = listen();
        const board = radio.about(name);
        if (!board) return done(0);
        done(what === 0 ? 1 : what === 1 ? radio.signal : what === 2 ? board.value : radio.news(name) ? 1 : 0);
    }

    export function _text(what: number, name: string): void {
        const done = answerSoon();
        if (what === 0) return done(boardRadio().name);
        const board = listen().about(name);
        done(board ? board.text : '');
    }

    export function _devices(prefix: string): void {
        const done = answerSoon();
        const radio = boardRadio();
        radio.showSignal();
        done(radio.names(prefix).join('\n'));
    }
}
