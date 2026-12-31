/**
 * The CO₂ sensor SCD41 of Sensirion, on a Qwiic connector of the board.
 */
//% weight=60 color=#00796b icon="\uf0c2" block="CO₂ sensor"
namespace scd41 {
    // From the datasheet of the SCD4x, version 1.7.
    const ADDRESS = 0x62;
    const START = 0x21b1;
    const STOP = 0x3f86;
    const WAKE_UP = 0x36f6;
    const SERIAL_NUMBER = 0x3682;
    const DATA_READY = 0xe4b8;
    const READ = 0xec05;
    const PERIOD_MS = 5000;

    let measuring = false;
    // A sensor that does not answer is not searched again before this time.
    let searchAt = 0;
    // The last measurement, and when it was read: -1 before the first one.
    let readAt = -1;
    let ppm = NaN;
    let celsius = NaN;
    let percent = NaN;

    // A reading pauses between its transfers: the other blocks wait for their turn.
    let busy = false;

    function take(): void {
        while (busy) pause(5);
        busy = true;
    }

    function crc8(data: Buffer, at: number): number {
        let crc = 0xff;
        for (let i = at; i < at + 2; i++) {
            crc ^= data[i];
            for (let bit = 0; bit < 8; bit++) crc = (crc & 0x80 ? (crc << 1) ^ 0x31 : crc << 1) & 0xff;
        }
        return crc;
    }

    // Send a command, and wait until the sensor has executed it.
    function send(command: number, ms: number): boolean {
        const data = control.createBuffer(2);
        data[0] = command >> 8;
        data[1] = command & 0xff;
        if (!qwiic._write(ADDRESS, data)) return false;
        pause(ms + 1);
        return true;
    }

    // The words of an answer, or null when the sensor does not answer or when a word has a wrong checksum.
    function askOnce(command: number, count: number): number[] {
        if (!send(command, 1)) return null;
        const data = qwiic._read(ADDRESS, 3 * count);
        if (data.length < 3 * count) return null;
        const words: number[] = [];
        for (let i = 0; i < 3 * count; i += 3) {
            if (crc8(data, i) !== data[i + 2]) return null;
            words.push(data[i] * 256 + data[i + 1]);
        }
        return words;
    }

    // A long cable may spoil an answer: ask again before giving up.
    function ask(command: number, count: number): number[] {
        for (let i = 0; i < 3; i++) {
            const words = askOnce(command, count);
            if (words) return words;
        }
        return null;
    }

    function lose(): void {
        measuring = false;
        searchAt = control.millis() + 1000;
        readAt = -1;
        ppm = celsius = percent = NaN;
    }

    function start(): boolean {
        if (measuring) return true;
        if (control.millis() < searchAt) return false;
        // After a reset of the board the sensor still measures, and accepts nothing else before this command.
        if (!send(STOP, 500)) {
            // It sleeps, or it is not there. It never acknowledges this one.
            send(WAKE_UP, 0);
            pause(31);
        }
        measuring = !!ask(SERIAL_NUMBER, 3) && send(START, 1);
        if (!measuring) lose();
        return measuring;
    }

    // Read the new measurement if there is one. Wait only for the first one, or for one that is late.
    function update(): void {
        if (!start()) return;
        const begin = control.millis();
        while (true) {
            const status = ask(DATA_READY, 1);
            if (!status) {
                lose();
                return;
            }
            if (status[0] & 0x07ff) {
                // A spoiled measurement is lost, because reading takes it out of the sensor: wait for the next one.
                const words = askOnce(READ, 3);
                if (words) {
                    ppm = words[0];
                    celsius = Math.round((-45 + 175 * words[1] / 65535) * 100) / 100;
                    percent = Math.round(100 * words[2] / 65535 * 100) / 100;
                    readAt = control.millis();
                    return;
                }
            } else if (readAt >= 0 && control.millis() - readAt <= PERIOD_MS) {
                return;
            }
            if (control.millis() - begin > 2 * PERIOD_MS) {
                lose();
                return;
            }
            pause(20);
        }
    }

    function measure(): void {
        take();
        update();
        busy = false;
    }

    /**
     * How much CO₂ the air holds, in parts per million: about 420 outside, more in a closed room.
     * A new measurement comes every 5 seconds. NaN when the sensor does not answer.
     */
    //% blockId=scd41_co2 block="CO₂ (ppm)"
    //% help=scd41 weight=100 blockGap=8
    export function co2(): number {
        measure();
        return ppm;
    }

    /**
     * The temperature that the sensor measures, in degrees Celsius.
     */
    //% blockId=scd41_temperature block="temperature of the SCD41 (°C)"
    //% help=scd41 weight=95 blockGap=8
    export function temperature(): number {
        measure();
        return celsius;
    }

    /**
     * How much water the air holds, in percent of what it could hold.
     */
    //% blockId=scd41_humidity block="relative humidity of the SCD41 (\\%)"
    //% help=scd41 weight=90
    export function humidity(): number {
        measure();
        return percent;
    }

    /**
     * True when the sensor has a measurement that the program did not read yet.
     */
    //% blockId=scd41_is_new block="new measurement of the SCD41"
    //% help=scd41 weight=85 blockGap=8
    export function isNew(): boolean {
        take();
        const status = start() ? ask(DATA_READY, 1) : null;
        busy = false;
        return !!status && (status[0] & 0x07ff) !== 0;
    }

    /**
     * Start the sensor, and tell if it answers.
     */
    //% blockId=scd41_is_ready block="SCD41 ready"
    //% help=scd41 weight=80
    export function isReady(): boolean {
        take();
        const ready = start() && !!ask(DATA_READY, 1);
        if (measuring && !ready) lose();
        busy = false;
        return ready;
    }
}
