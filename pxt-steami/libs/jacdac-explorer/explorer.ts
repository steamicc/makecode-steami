namespace jacdac.explorer {
    const YELLOW = 0xffbf23;
    const NOTES = [262, 294, 330, 349, 392, 440, 494, 523];
    const COLORS = [0xff0000, 0x00ff00, 0x0000ff, 0xffbf00, 0xff00ff, 0x00ffff];
    const COLOR_NAMES = ['rouge', 'vert', 'bleu', 'jaune', 'magenta', 'cyan'];
    const LED_BRIGHTNESS = 0.1;

    // Registers that say what a module can do.
    const NUM_PIXELS = 0x182;
    const MIN_ANGLE = 0x110;
    const MAX_ANGLE = 0x111;

    /** The announces of the board, two each second, between two requests for the readings of a module. */
    const ANNOUNCES = 6;
    /** A change of this part of the dial brings a module to the front. */
    const BIG_CHANGE = 0.15;
    /** No module comes to the front by itself for this time after a button or another change. */
    const QUIET_MS = 3000;
    /** Letters in the narrowest row that is selected in the list, on the small screen. */
    const SMALL_ROW = 11;
    const REFRESH_MS = 100;
    /** A module that restarts keeps its page for this time. */
    const GONE_MS = 3000;

    /** One service of a module that is plugged in. */
    class Shown {
        value: number;
        /** The value at the last time the module came to the front, or was not moving. */
        calm: number;
        /** The announces of the board since the last request for the readings. */
        announces = 0;
        /** Time when the module left, 0 while it is there. */
        goneAt = 0;
        step = -1;
        state = '';
        /** Number of the LEDs of a LED module. */
        pixels = 8;
        /** The angles that a servo accepts: 0 to 180 for some, -90 to 90 for others. */
        minAngle = 0;
        maxAngle = 180;

        constructor(
            public device: jacdac.Device,
            public index: number,
            public kind: Kind,
            public note: number,
        ) {}

        is(pkt: jacdac.JDPacket) {
            return (
                this.index === pkt.serviceIndex &&
                this.device.deviceId === pkt.deviceIdentifier
            );
        }

        send(command: number, data?: Buffer) {
            const pkt = data
                ? jacdac.JDPacket.from(command, data)
                : jacdac.JDPacket.onlyHeader(command);
            pkt.serviceIndex = this.index;
            pkt._sendCmd(this.device);
        }

        set(register: number, format: string, value: number) {
            this.send(
                jacdac.CMD_SET_REG | register,
                jacdac.jdpack(format, [value]),
            );
        }

        askReadings() {
            this.announces = 0;
            if (this.kind.isSensor)
                this.set(jacdac.SystemReg.StreamingSamples, 'u8', 255);
        }

        text(): string {
            if (!this.kind.isSensor) return this.state;
            if (this.value === undefined) return '...';
            if (this.kind.yes)
                return this.value >= 0.5 ? this.kind.yes : this.kind.no;
            return `${rounded(this.value, this.kind.decimals)} ${this.kind.unit}`;
        }
    }

    let running = false;
    let list: Shown[] = [];
    let current = 0;
    let inMenu = false;
    let quietUntil = 0;
    /** A page was chosen, by a button or by a change: it stays when another module arrives. */
    let touched = false;
    let notes = 0;
    let drawn = '';
    let noteToPlay = 0;

    function rounded(value: number, decimals: number): number {
        const power = decimals ? 10 : 1;
        return Math.round(value * power) / power;
    }

    function announced(device: jacdac.Device) {
        if (device === jacdac.bus.selfDevice) return;
        for (let i = 1; i < device.serviceClassLength; i++) {
            const kind = kindOf(device.serviceClassAt(i));
            if (!kind) continue;
            let shown = list.find(
                s => s.device.deviceId === device.deviceId && s.index === i,
            );
            if (shown && shown.device !== device) {
                // It has restarted: it sends nothing until it is asked again.
                shown.device = device;
                shown.goneAt = 0;
            }
            if (!shown) {
                const isButton = kind.service === BUTTON;
                shown = new Shown(
                    device,
                    i,
                    kind,
                    isButton ? NOTES[notes++ % NOTES.length] : 0,
                );
                insert(shown);
                if (kind.service === LED)
                    shown.send(jacdac.CMD_GET_REG | NUM_PIXELS);
                if (kind.service === SERVO) {
                    shown.send(jacdac.CMD_GET_REG | MIN_ANGLE);
                    shown.send(jacdac.CMD_GET_REG | MAX_ANGLE);
                }
            }
            shown.askReadings();
        }
    }

    /** A module sends its readings only for a while: ask again before the end. */
    function askAgain() {
        for (const shown of list)
            if (!shown.goneAt && ++shown.announces >= ANNOUNCES)
                shown.askReadings();
    }

    /** In the order of the kinds, whatever the order in which the modules arrive. */
    function insert(shown: Shown) {
        const front = list[current];
        let place = 0;
        while (place < list.length && !isBefore(shown, list[place])) place++;
        list.insertAt(place, shown);
        if (front && touched) current = list.indexOf(front);
    }

    function isBefore(a: Shown, b: Shown): boolean {
        if (a.kind !== b.kind) return orderOf(a.kind) < orderOf(b.kind);
        if (a.device !== b.device) return a.device.deviceId < b.device.deviceId;
        return a.index < b.index;
    }

    function nameOf(shown: Shown): string {
        return (isSmall() && shown.kind.shortName) || shown.kind.name;
    }

    function isSmall(): boolean {
        return screen.info(ScreenInfo.Width) < 240;
    }

    /** A row of the list. On the small screen, the name is cut rather than the measure or its unit. */
    function rowOf(shown: Shown): string {
        const kind = shown.kind;
        const name = nameOf(shown);
        const text = shown.text();
        const row = `${name} ${text}`;
        if (
            !isSmall() ||
            row.length <= SMALL_ROW ||
            !kind.isSensor ||
            kind.yes ||
            shown.value === undefined
        )
            return row;
        const value = `${rounded(shown.value, kind.decimals)}`;
        // A unit that is a word is left out.
        const measure = kind.unit.length > 3 ? value : value + kind.unit;
        let start = name.substr(0, Math.max(1, SMALL_ROW - 1 - measure.length));
        if (start.charAt(start.length - 1) === '.')
            start = start.substr(0, start.length - 1);
        return `${start} ${measure}`;
    }

    function gone(device: jacdac.Device) {
        for (const shown of list)
            if (shown.device === device) shown.goneAt = control.millis();
    }

    function forgetGone() {
        const limit = control.millis() - GONE_MS;
        if (!list.some(s => s.goneAt && s.goneAt < limit)) return;
        const front = list[current];
        list = list.filter(s => !s.goneAt || s.goneAt >= limit);
        const place = list.indexOf(front);
        current =
            place >= 0
                ? place
                : Math.max(0, Math.min(current, list.length - 1));
    }

    function received(pkt: jacdac.JDPacket) {
        if (!pkt.isReport || !pkt.isRegGet) return;
        const code = pkt.regCode;
        const reading = code === jacdac.SystemReg.Reading;
        if (
            !reading &&
            code !== NUM_PIXELS &&
            code !== MIN_ANGLE &&
            code !== MAX_ANGLE
        )
            return;
        const shown = list.find(s => s.is(pkt));
        if (!shown) return;
        const service = shown.kind.service;
        if (reading && shown.kind.isSensor)
            measured(
                shown,
                jacdac.jdunpack<number[]>(pkt.data, shown.kind.format),
            );
        else if (service === LED && code === NUM_PIXELS)
            shown.pixels = Math.constrain(jacdac.uintOfBuffer(pkt.data), 1, 64);
        else if (service === SERVO && code === MIN_ANGLE)
            shown.minAngle = jacdac.jdunpack<number[]>(pkt.data, 'i16.16')[0];
        else if (service === SERVO && code === MAX_ANGLE)
            shown.maxAngle = jacdac.jdunpack<number[]>(pkt.data, 'i16.16')[0];
    }

    function measured(shown: Shown, numbers: number[]) {
        const kind = shown.kind;
        shown.value =
            kind.service === ACCELEROMETER
                ? Math.sqrt(
                      numbers[0] * numbers[0] +
                          numbers[1] * numbers[1] +
                          numbers[2] * numbers[2],
                  )
                : numbers[0] * kind.factor;
        if (shown.calm === undefined) shown.calm = shown.value;
        if (
            Math.abs(shown.value - shown.calm) >
            BIG_CHANGE * (kind.max - kind.min)
        ) {
            shown.calm = shown.value;
            toFront(shown);
        }
    }

    function toFront(shown: Shown) {
        const now = control.millis();
        if (inMenu || (now < quietUntil && list[current] !== shown)) return;
        current = Math.max(0, list.indexOf(shown));
        touched = true;
        quietUntil = now + QUIET_MS;
    }

    function happened(pkt: jacdac.JDPacket) {
        const shown = list.find(s => s.is(pkt));
        if (!shown || shown.kind.service !== BUTTON) return;
        if (pkt.eventCode === jacdac.SystemEvent.Active)
            noteToPlay = shown.note;
    }

    function move(by: number) {
        if (!list.length) return;
        current = (current + by + list.length) % list.length;
        touched = true;
        quietUntil = control.millis() + QUIET_MS;
    }

    function act(on: boolean) {
        if (inMenu) {
            inMenu = false;
            quietUntil = control.millis() + QUIET_MS;
            return;
        }
        const shown = list[current];
        if (!shown || shown.kind.isSensor) return;
        // The page stays while the pupil drives the module.
        touched = true;
        quietUntil = control.millis() + QUIET_MS;
        if (on) shown.step++;
        switch (shown.kind.service) {
            case LED:
            case LED_STRIP:
                light(shown, on);
                break;
            case SERVO: {
                // One end, the middle, the other end, the middle.
                const middle = Math.round(
                    (shown.minAngle + shown.maxAngle) / 2,
                );
                const angles = [shown.minAngle, middle, shown.maxAngle, middle];
                const angle = angles[Math.max(0, shown.step) % angles.length];
                if (on) shown.set(0x2, 'i16.16', angle);
                shown.set(jacdac.SystemReg.Intensity, 'u8', on ? 1 : 0);
                shown.state = on ? `${angle}°` : 'relâché';
                break;
            }
            case RELAY:
                shown.set(jacdac.SystemReg.Intensity, 'u8', on ? 1 : 0);
                shown.state = on ? 'fermé' : 'ouvert';
                break;
            case VIBRATION_MOTOR:
                // 400 ms at 80 %: the duration is in steps of 8 ms.
                if (on) shown.send(0x80, jacdac.jdpack('u8 u0.8', [50, 0.8]));
                break;
            case BUZZER:
                if (on)
                    shown.send(
                        0x81,
                        jacdac.jdpack('u16 u0.16 u16', [
                            NOTES[shown.step % NOTES.length],
                            0.2,
                            300,
                        ]),
                    );
                break;
        }
    }

    function light(shown: Shown, on: boolean) {
        const place = Math.max(0, shown.step) % COLORS.length;
        const color = on ? COLORS[place] : 0;
        const rgb = [(color >> 16) & 0xff, (color >> 8) & 0xff, color & 0xff];
        if (shown.kind.service === LED) {
            const pixels = Buffer.create(3 * shown.pixels);
            for (let i = 0; i < pixels.length; i++) pixels[i] = rgb[i % 3];
            shown.set(jacdac.SystemReg.Intensity, 'u0.8', LED_BRIGHTNESS);
            shown.send(jacdac.CMD_SET_REG | jacdac.SystemReg.Value, pixels);
        } else {
            shown.set(jacdac.SystemReg.Intensity, 'u0.8', LED_BRIGHTNESS);
            // The light program "setall #color", then "show".
            shown.send(
                0x81,
                Buffer.fromArray([0xd0, 0xc1, rgb[0], rgb[1], rgb[2], 0xd5, 0]),
            );
        }
        shown.state = on ? COLOR_NAMES[place] : 'éteint';
    }

    function draw() {
        forgetGone();
        const shown = list[current];
        // Written again only when something changes: the screen does not flicker.
        const now = !shown
            ? 'none'
            : inMenu
              ? 'menu' + current + list.map(s => s.kind.name + s.text()).join()
              : `${current}/${list.length}${shown.device.deviceId}${shown.index}${shown.text()}`;
        if (now === drawn) return;
        drawn = now;

        screen.clear();
        if (!shown) {
            screen.title('Jacdac', YELLOW);
            screen.text('Brancher', ScreenPlace.Center, 2);
            screen.subtitle('un module');
        } else if (inMenu) {
            screen.menu(list.map(rowOf), current, YELLOW);
        } else {
            page(shown);
        }
    }

    function page(shown: Shown) {
        const kind = shown.kind;
        const place = `${current + 1}/${list.length}`;
        screen.title(nameOf(shown), YELLOW);
        if (kind.isSensor && !kind.yes && shown.value !== undefined) {
            let onDial = Math.constrain(shown.value, kind.min, kind.max);
            // A knob turns without end.
            if (kind.service === ROTARY_ENCODER)
                onDial = ((shown.value % kind.max) + kind.max) % kind.max;
            screen.gauge(onDial, kind.min, kind.max, YELLOW, 6);
            screen.text(
                `${rounded(shown.value, kind.decimals)}`,
                ScreenPlace.Center,
                3,
            );
            screen.subtitle(`${kind.unit}\n${place}`);
        } else if (kind.isSensor && shown.value === undefined) {
            screen.text('...', ScreenPlace.Center, 2);
            screen.subtitle(place);
        } else if (kind.isSensor) {
            const on = shown.value >= 0.5;
            screen.circle(
                on ? ScreenShape.Filled : ScreenShape.Outline,
                64,
                58,
                14,
                on ? YELLOW : 0x999999,
            );
            screen.subtitle(`${shown.text()}\n${place}`);
        } else {
            screen.text(shown.state || '-', ScreenPlace.Center, 2);
            screen.subtitle(
                `A ${kind.actionA}${kind.actionB ? '\nB ' + kind.actionB : ''}\n${place}`,
            );
        }
    }

    export function start() {
        if (running) return;
        running = true;
        jacdac.bus.subscribe(jacdac.DEVICE_ANNOUNCE, announced);
        // Not DEVICE_ANNOUNCE, which comes only when a module arrives or restarts.
        jacdac.bus.subscribe(jacdac.SELF_ANNOUNCE, askAgain);
        jacdac.bus.subscribe(jacdac.DEVICE_DISCONNECT, gone);
        jacdac.bus.subscribe(jacdac.PACKET_PROCESS, received);
        jacdac.bus.subscribe(jacdac.EVENT, happened);
        jacdac.start({ noWait: true });

        buttons.onEvent(BoardButton.Up, ButtonEvent.Pressed, () => move(-1));
        buttons.onEvent(BoardButton.Left, ButtonEvent.Pressed, () => move(-1));
        buttons.onEvent(BoardButton.Down, ButtonEvent.Pressed, () => move(1));
        buttons.onEvent(BoardButton.Right, ButtonEvent.Pressed, () => move(1));
        buttons.onEvent(
            BoardButton.Menu,
            ButtonEvent.Pressed,
            () => (inMenu = !inMenu),
        );
        buttons.onEvent(BoardButton.A, ButtonEvent.Pressed, () => act(true));
        buttons.onEvent(BoardButton.B, ButtonEvent.Pressed, () => act(false));

        // Away from the bus, which must not wait for the end of a note.
        control.runInBackground(() => {
            while (true) {
                if (noteToPlay) {
                    const note = noteToPlay;
                    noteToPlay = 0;
                    music.playTone(note, 150);
                }
                pause(10);
            }
        });
        control.runInBackground(() => {
            while (true) {
                draw();
                pause(REFRESH_MS);
            }
        });
    }
}

namespace modules {
    /**
     * Show the Jacdac modules that are plugged in on the screen, one page for each, with their values.
     * The arrows change the page, MENU shows the list, A and B drive the module.
     */
    //% blockId=jacdac_explorer_show block="show the Jacdac modules on the screen"
    //% group="Explorer" weight=100
    export function showOnScreen(): void {
        jacdac.explorer.start();
    }
}
