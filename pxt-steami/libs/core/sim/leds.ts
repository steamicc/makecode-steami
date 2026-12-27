namespace pxsim {
    // The LED of the board: three lights in one, red, green and blue.
    export class LedState {
        private lit = [false, false, false];

        set(color: number, on: boolean): void {
            if (color < 0 || color > 2 || this.lit[color] === on) return;
            this.lit[color] = on;
            runtime.queueDisplayUpdate();
        }

        toggle(color: number): void {
            this.set(color, !this.lit[color]);
        }

        // The colour to draw, or null when the LED is off.
        color(): string {
            if (!this.lit.some(on => on)) return null;
            return '#' + this.lit.map(on => (on ? 'ff' : '00')).join('');
        }
    }

    export interface LedBoard extends CommonBoard {
        ledState: LedState;
    }

    export function ledState(): LedState {
        return (board() as LedBoard).ledState;
    }
}

namespace pxsim.leds {
    // As in ../leds.cpp: bit 0 red, bit 1 green, bit 2 blue.
    const mixes = [0b001, 0b010, 0b100, 0b011, 0b101, 0b110, 0b111];

    export function setLed(color: number, on: boolean): void {
        ledState().set(color, !!on);
    }

    export function toggleLed(color: number): void {
        ledState().toggle(color);
    }

    export function setLedRGB(color: number): void {
        const mix = mixes[color] || 0;
        for (let c = 0; c < 3; c++) ledState().set(c, !!((mix >> c) & 1));
    }

    export function setLedRGBOff(): void {
        for (let c = 0; c < 3; c++) ledState().set(c, false);
    }
}
