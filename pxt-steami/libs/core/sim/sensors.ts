namespace pxsim {
    interface SensorSlider {
        icon: string;
        unit: string;
        min: number;
        max: number;
        step?: number;
        value: number;
    }

    // The sensors of a V1c board, that the user sets with sliders. A slider appears when the program reads its
    // sensor for the first time.
    export class BoardSensorsState {
        private sliders: Map<SensorSlider> = {
            temperature: { icon: '🌡️', unit: '°C', min: -10, max: 50, value: 22 },
            humidity: { icon: '💧', unit: '%', min: 0, max: 100, value: 45 },
            pressure: { icon: '🌬️', unit: 'hPa', min: 700, max: 1060, value: 1013 },
            distance: { icon: '📏', unit: 'mm', min: 0, max: 2000, step: 5, value: 500 },
            lean: { icon: '↕️', unit: '°', min: -180, max: 180, step: 5, value: 0 },
            roll: { icon: '↔️', unit: '°', min: -180, max: 180, step: 5, value: 0 },
            turnX: { icon: 'x', unit: '°/s', min: -500, max: 500, step: 10, value: 0 },
            turnY: { icon: 'y', unit: '°/s', min: -500, max: 500, step: 10, value: 0 },
            turnZ: { icon: 'z', unit: '°/s', min: -500, max: 500, step: 10, value: 0 },
            heading: { icon: '🧭', unit: '°', min: 0, max: 359, value: 0 },
            sound: { icon: '🎤', unit: 'dB', min: 20, max: 120, value: 45 },
            pitch: { icon: '🎵', unit: 'Hz', min: 60, max: 4000, step: 10, value: 440 },
            battery: { icon: '🔋', unit: '%', min: 0, max: 100, value: 80 },
            current: { icon: '⚡', unit: 'mA', min: -200, max: 200, step: 10, value: -60 }
        };
        private moving: { move: string; until: number };
        private panel: HTMLElement;
        started: Map<boolean> = {};
        axes = [0, 0, 0];

        get(name: string): number {
            this.show(name);
            return this.sliders[name].value;
        }

        // The gravity in g on x, y and z, as the board measures it: flat with the screen up, z is -1.
        acceleration(): number[] {
            const rad = Math.PI / 180;
            const lean = this.get('lean') * rad;
            const roll = this.get('roll') * rad;
            this.showMoves();
            if (this.moving && Date.now() < this.moving.until) {
                if (this.moving.move === 'fall') return [0, 0, 0.05];
                return [2.5, -1.5, -1.8];
            }
            return [Math.sin(lean), Math.cos(lean) * Math.sin(roll), -Math.cos(lean) * Math.cos(roll)];
        }

        private name(name: string): string {
            // One lf() by name: the translation tool reads them here.
            switch (name) {
                case 'temperature':
                    return localization.lf('temperature');
                case 'humidity':
                    return localization.lf('relative humidity');
                case 'pressure':
                    return localization.lf('pressure');
                case 'distance':
                    return localization.lf('distance');
                case 'lean':
                    return localization.lf('lean forward or backward');
                case 'roll':
                    return localization.lf('lean left or right');
                case 'turnX':
                case 'turnY':
                case 'turnZ':
                    return localization.lf('rotation speed') + ' ' + name.charAt(4).toLowerCase();
                case 'heading':
                    return localization.lf('compass heading');
                case 'sound':
                    return localization.lf('sound level');
                case 'pitch':
                    return localization.lf('sound frequency');
                case 'battery':
                    return localization.lf('battery charge');
                case 'current':
                    return localization.lf('battery current');
                case 'shake':
                    return localization.lf('shake the board');
                case 'fall':
                    return localization.lf('drop the board');
            }
            return name;
        }

        private row(id: string): HTMLElement {
            if (!this.panel || !this.panel.isConnected) {
                this.panel = document.createElement('div');
                this.panel.className = 'sim-sensors';
                document.body.appendChild(this.panel);
                document.body.classList.add('with-sensors');
            }
            if (this.panel.querySelector(`[data-id="${id}"]`)) return null;
            const row = document.createElement(id === 'moves' ? 'div' : 'label');
            row.dataset.id = id;
            this.panel.appendChild(row);
            return row;
        }

        private show(name: string): void {
            const row = this.row(name);
            if (!row) return;
            const slider = this.sliders[name];
            const label = this.name(name);
            row.title = label;
            const icon = document.createElement('span');
            icon.textContent = slider.icon;
            icon.setAttribute('aria-hidden', 'true');
            const input = document.createElement('input');
            input.type = 'range';
            input.min = '' + slider.min;
            input.max = '' + slider.max;
            input.step = '' + (slider.step || 1);
            input.value = '' + slider.value;
            input.setAttribute('aria-label', label);
            const text = document.createElement('output');
            const write = () => {
                text.textContent = `${slider.value} ${slider.unit}`;
                input.setAttribute('aria-valuetext', text.textContent);
            };
            input.addEventListener('input', () => {
                slider.value = +input.value;
                write();
            });
            write();
            row.append(icon, input, text);
        }

        private showMoves(): void {
            const row = this.row('moves');
            if (!row) return;
            for (const [move, icon] of [
                ['shake', '👋'],
                ['fall', '🪂']
            ]) {
                const button = document.createElement('button');
                button.dataset.move = move;
                button.textContent = `${icon} ${this.name(move)}`;
                button.addEventListener('click', () => {
                    this.moving = { move, until: Date.now() + 500 };
                });
                row.append(button);
            }
        }
    }

    export interface BoardSensorsBoard extends CommonBoard {
        boardSensors: BoardSensorsState;
    }

    export function boardSensors(): BoardSensorsState {
        return (board() as BoardSensorsBoard).boardSensors;
    }
}

namespace pxsim.sensors {
    // In the order of BoardSensor.
    const chips = [
        'BME280',
        'BME280',
        'BME280',
        'VL53L1X',
        'ISM330DL',
        'ISM330DL',
        'LIS2MDL',
        'LIS2MDL',
        'BQ27441',
        '',
        '',
        '',
        'IMP34DT05'
    ];
    const FULL_CAPACITY = 500;

    // As the drivers of the library compute them.
    function dewPoint(celsius: number, humidity: number): number {
        const gamma = Math.log(Math.max(humidity, 0.01) / 100) + (17.625 * celsius) / (243.04 + celsius);
        return (243.04 * gamma) / (17.625 - gamma);
    }

    function position(a: number[]): number {
        const limit = 0.75;
        if (a[2] > limit) return 0;
        if (a[2] < -limit) return 1;
        if (a[0] > limit) return 2;
        if (a[0] < -limit) return 3;
        if (a[1] > limit) return 4;
        if (a[1] < -limit) return 5;
        return 6;
    }

    // A field as in France: 20 µT along the ground, 43 µT down.
    function field(state: BoardSensorsState): number[] {
        const angle = (state.get('heading') * Math.PI) / 180;
        return [-20 * Math.sin(angle), 20 * Math.cos(angle), -43];
    }

    function battery(state: BoardSensorsState, value: number): number {
        const charge = state.get('battery');
        const current = state.get('current');
        const capacity = Math.round((charge * FULL_CAPACITY) / 100);
        switch (value) {
            case 0:
                return charge;
            case 1:
                return Math.round(3400 + charge * 8) / 1000;
            case 2:
                return current;
            case 3:
                return capacity;
            case 4:
                return FULL_CAPACITY;
            case 5:
                return current >= 0 ? -1 : Math.floor((capacity * 60) / -current);
            case 6:
                return 100;
            case 7:
                return 25;
        }
        return NaN;
    }

    export function _read(op: number, value: number): void {
        const done = getResume();
        // Nobody can turn this board: the calibration works, after its time.
        if (op === 14 || op === 15) runtime.schedule(() => done(1), value * 1000);
        else done(measure(op, value));
    }

    function measure(op: number, value: number): number {
        const state = boardSensors();
        switch (op) {
            case 0:
                return state.get('temperature');
            case 1:
                return state.get('humidity');
            case 2:
                return dewPoint(state.get('temperature'), state.get('humidity'));
            case 3:
                return state.get('pressure');
            case 4:
                return 44330 * (1 - Math.pow(state.get('pressure') / value, 0.1903));
            case 5:
                return state.get('distance');
            case 6:
                if (value === 0) state.axes = state.acceleration();
                else if (value === 1) state.axes = [state.get('turnX'), state.get('turnY'), state.get('turnZ')];
                else state.axes = field(state);
                return 0;
            case 8:
                return position(state.acceleration());
            case 9:
                return state.get('heading');
            case 10:
                return battery(state, value);
            case 16:
                state.started[value] = true;
                return chips[value] ? 1 : 0;
            case 18:
                return state.get('sound');
            case 19:
                return state.get('sound') < value ? NaN : state.get('pitch');
            case 20:
                return 1;
        }
        // A V1c board has no light sensor, and this one keeps no calibration.
        return 0;
    }

    // A pure note, as loud and as high as the sliders say. 94 dB is a wave of 16400, with the same gain as the board.
    export function _record(count: number): void {
        const done = getResume();
        const state = boardSensors();
        const size = Math.max(0, Math.min(4000, count | 0));
        const top = Math.min(32767, 16400 * Math.pow(10, (state.get('sound') - 94) / 20));
        const step = (2 * Math.PI * state.get('pitch')) / 16000;
        const data = new Uint8Array(size * 2);
        const view = new DataView(data.buffer);
        for (let i = 0; i < size; i++) view.setInt16(2 * i, Math.round(top * Math.sin(step * i)), true);
        runtime.schedule(() => done(new RefBuffer(data)), size / 16);
    }

    export function _axis(i: number): number {
        const a = boardSensors().axes;
        return i < 3 ? a[i] : Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]);
    }

    export function _about(sensor: number, chip: boolean): string {
        if (chip) return chips[sensor] || '';
        if (!chips[sensor]) return 'not on this board';
        return boardSensors().started[sensor] ? '' : 'not started';
    }
}
