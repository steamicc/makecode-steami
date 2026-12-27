enum EdgePin {
    P0 = 0,
    P1 = 1,
    P2 = 2,
    P3 = 3,
    P4 = 4,
    //% block="P5 (button A)"
    P5 = 5,
    P6 = 6,
    P7 = 7,
    P8 = 8,
    P9 = 9,
    P10 = 10,
    //% block="P11 (button B)"
    P11 = 11,
    P12 = 12,
    P13 = 13,
    P14 = 14,
    P15 = 15,
    P16 = 16,
    P19 = 19,
    P20 = 20
}

// The pins that measure a voltage.
enum EdgeAnalogPin {
    P0 = 0,
    P1 = 1,
    P2 = 2,
    P3 = 3,
    P4 = 4,
    P10 = 10
}

// The pins that give pulses. P7 and P11 share a timer with the buzzer of the board; P10 has its own.
enum EdgePwmPin {
    P10 = 10,
    P7 = 7,
    //% block="P11 (button B)"
    P11 = 11
}

enum EdgePull {
    //% block="to 3V3"
    Up = 1,
    //% block="to GND"
    Down = 0,
    //% block="none"
    None = 2
}

enum EdgeLevel {
    //% block="1"
    High = 1,
    //% block="0"
    Low = 0
}

/**
 * The pins of the edge connector, for the sensors, LEDs, servos and buzzers that you connect.
 */
//% weight=94 color=#b05a00 icon="\uf140" block="Pins"
//% groups='["Digital", "Analog", "Servo", "Buzzer"]'
namespace edge {
    // The frequency of the pulses of each pin, in the order P7, P10, P11.
    let periods: number[] = [1000, 1000, 1000];

    function periodIndex(pin: number): number {
        return pin === 7 ? 0 : pin === 10 ? 1 : 2;
    }

    function clamp(value: number, min: number, max: number): number {
        return Math.min(max, Math.max(min, value));
    }

    /**
     * Run code each time a pin goes to 1, or to 0.
     * @param pin the pin
     * @param level 1 or 0
     */
    //% blockId=edge_on_level block="on pin $pin goes to $level"
    //% help=edge group="Digital" weight=100
    export function onLevel(pin: EdgePin, level: EdgeLevel, handler: () => void): void {
        let before = read(pin);
        control.runInParallel(() => {
            while (true) {
                pause(10);
                const now = read(pin);
                if (now !== before && now === level) handler();
                before = now;
            }
        });
    }

    /**
     * Read a pin: 1 when it is at 3.3 V, 0 when it is at 0 V.
     * @param pin the pin
     */
    //% blockId=edge_read block="read pin $pin"
    //% help=edge group="Digital" weight=95 blockGap=8
    export function read(pin: EdgePin): number {
        return _read(pin);
    }

    /**
     * Write 1 (3.3 V) or 0 (0 V) on a pin.
     * @param pin the pin
     * @param value 0 or 1, eg: 1
     */
    //% blockId=edge_write block="write pin $pin to $value"
    //% value.min=0 value.max=1 value.defl=1
    //% help=edge group="Digital" weight=90 blockGap=8
    export function write(pin: EdgePin, value: number): void {
        _write(pin, value ? 1 : 0);
    }

    /**
     * Choose what an input reads when nothing holds it: a resistor inside the board pulls it to 3V3 or to GND.
     * @param pin the pin
     * @param pull the direction
     */
    //% blockId=edge_set_pull block="pull pin $pin $pull"
    //% help=edge group="Digital" weight=85
    export function setPull(pin: EdgePin, pull: EdgePull): void {
        _setPull(pin, pull);
    }

    /**
     * Measure the voltage of a pin: from 0 (0 V) to 1023 (3.3 V).
     * @param pin the pin
     */
    //% blockId=edge_read_analog block="read analog pin $pin"
    //% help=edge group="Analog" weight=100 blockGap=8
    export function readAnalog(pin: EdgeAnalogPin): number {
        return _readAnalog(pin);
    }

    /**
     * Give fast pulses on a pin, to dim a LED or to change the speed of a motor.
     * @param pin the pin
     * @param value from 0, always off, to 1023, always on, eg: 512
     */
    //% blockId=edge_write_pwm block="write analog pin $pin to $value"
    //% value.min=0 value.max=1023 value.defl=512
    //% help=edge group="Analog" weight=95 blockGap=8
    export function writeAnalog(pin: EdgePwmPin, value: number): void {
        _writePwm(pin, Math.round(clamp(value, 0, 1023)), periods[periodIndex(pin)]);
    }

    /**
     * Choose how many pulses a pin gives in a second. The next writing uses it.
     * @param pin the pin
     * @param hertz the number of pulses in a second, eg: 1000
     */
    //% blockId=edge_set_frequency block="set pulses of pin $pin to $hertz Hz"
    //% hertz.min=1 hertz.max=40000 hertz.defl=1000
    //% help=edge group="Analog" weight=90
    export function setFrequency(pin: EdgePwmPin, hertz: number): void {
        periods[periodIndex(pin)] = Math.round(1000000 / clamp(hertz, 1, 40000));
    }

    /**
     * Turn a servo to an angle.
     * @param pin the pin of the orange or white wire
     * @param angle from 0 to 180 degrees, eg: 90
     */
    //% blockId=edge_servo block="turn servo on $pin to $angle °"
    //% angle.shadow=protractorPicker angle.defl=90
    //% help=edge group="Servo" weight=100 blockGap=8
    export function servo(pin: EdgePwmPin, angle: number): void {
        _writeServo(pin, Math.round(500 + clamp(angle, 0, 180) * 2000 / 180));
    }

    /**
     * Turn a continuous servo at a speed.
     * @param pin the pin of the orange or white wire
     * @param speed from -100 to 100 %, 0 to stop, eg: 50
     */
    //% blockId=edge_continuous_servo block="turn continuous servo on $pin at $speed \\%"
    //% speed.shadow=speedPicker speed.defl=50
    //% help=edge group="Servo" weight=95 blockGap=8
    export function continuousServo(pin: EdgePwmPin, speed: number): void {
        _writeServo(pin, Math.round(1500 + clamp(speed, -100, 100) * 10));
    }

    /**
     * Release a servo: it holds its position no more.
     * @param pin the pin
     */
    //% blockId=edge_stop_servo block="release servo on $pin"
    //% help=edge group="Servo" weight=90
    export function releaseServo(pin: EdgePwmPin): void {
        _write(pin, 0);
    }

    /**
     * Play a note on a buzzer connected to a pin, and wait for its end.
     * @param pin the pin
     * @param frequency the note, eg: Note.C
     * @param ms how long
     */
    //% blockId=edge_play_tone block="play $frequency Hz on the buzzer of $pin for $ms"
    //% frequency.shadow=device_note ms.shadow=device_beat
    //% help=edge group="Buzzer" weight=100 blockGap=8
    export function playTone(pin: EdgePwmPin, frequency: number, ms: number): void {
        ringTone(pin, frequency);
        pause(ms);
        stopTone(pin);
    }

    /**
     * Play a note on a buzzer connected to a pin, until another block stops it.
     * @param pin the pin
     * @param frequency the note, eg: Note.C
     */
    //% blockId=edge_ring_tone block="ring $frequency Hz on the buzzer of $pin"
    //% frequency.shadow=device_note
    //% help=edge group="Buzzer" weight=95 blockGap=8
    export function ringTone(pin: EdgePwmPin, frequency: number): void {
        _tone(pin, frequency <= 0 ? 0 : Math.round(clamp(frequency, 20, 20000)));
    }

    /**
     * Stop the buzzer connected to a pin.
     * @param pin the pin
     */
    //% blockId=edge_stop_tone block="stop the buzzer of $pin"
    //% help=edge group="Buzzer" weight=90
    export function stopTone(pin: EdgePwmPin): void {
        _tone(pin, 0);
    }
}
