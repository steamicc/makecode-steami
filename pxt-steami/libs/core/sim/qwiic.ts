namespace pxsim {
    // The checksum of the Sensirion sensors: polynomial 0x31, from 0xff.
    function crc8(high: number, low: number): number {
        let crc = 0xff;
        for (const byte of [high, low]) {
            crc ^= byte;
            for (let i = 0; i < 8; i++) crc = (crc & 0x80 ? (crc << 1) ^ 0x31 : crc << 1) & 0xff;
        }
        return crc;
    }

    // An SCD41 on the Qwiic connector, as its datasheet describes it (version 1.7): the program talks to it as to
    // the real one. Its sliders appear when it starts to measure.
    export class SimulatedSCD41 {
        static readonly ADDRESS = 0x62;
        private static readonly PERIOD_MS = 5000;
        // When the next measurement is ready, or 0 when the sensor does not measure.
        private next = 0;
        private busyUntil = 0;
        private ready = false;
        private answer: number[] = [];

        private update(): void {
            const now = Date.now();
            if (!this.next || now < this.next) return;
            this.ready = true;
            const late = Math.floor((now - this.next) / SimulatedSCD41.PERIOD_MS) + 1;
            this.next += late * SimulatedSCD41.PERIOD_MS;
        }

        write(data: Uint8Array): boolean {
            this.answer = [];
            if (Date.now() < this.busyUntil || data.length < 2) return false;
            this.update();
            const sensors = boardSensors();
            switch ((data[0] << 8) | data[1]) {
                case 0x21b1: // start_periodic_measurement
                    if (this.next) return false;
                    this.next = Date.now() + SimulatedSCD41.PERIOD_MS;
                    for (const name of ['co2', 'co2Temperature', 'co2Humidity']) sensors.get(name);
                    return true;
                case 0x3f86: // stop_periodic_measurement
                    this.next = 0;
                    this.ready = false;
                    this.busyUntil = Date.now() + 500;
                    return true;
                case 0x3682: // get_serial_number
                    if (this.next) return false;
                    this.answer = [0x5354, 0x6561, 0x4d69];
                    return true;
                case 0xe4b8: // get_data_ready_status
                    this.answer = [this.ready ? 0x8006 : 0x8000];
                    return true;
                case 0xec05: // read_measurement
                    if (!this.ready) return true;
                    this.ready = false;
                    this.answer = [
                        sensors.get('co2'),
                        Math.round(((sensors.get('co2Temperature') + 45) * 65535) / 175),
                        Math.round((sensors.get('co2Humidity') * 65535) / 100)
                    ];
                    return true;
            }
            return false;
        }

        // Null when the sensor has nothing to say: it does not acknowledge its address.
        read(size: number): Uint8Array {
            if (!this.answer.length) return null;
            const bytes: number[] = [];
            for (const word of this.answer) {
                const high = word >> 8;
                const low = word & 0xff;
                bytes.push(high, low, crc8(high, low));
            }
            this.answer = [];
            return new Uint8Array(size).fill(0xff).map((byte, i) => (i < bytes.length ? bytes[i] : byte));
        }
    }

    export interface BoardQwiicBoard extends CommonBoard {
        scd41: SimulatedSCD41;
    }

    export function boardSCD41(): SimulatedSCD41 {
        return (board() as BoardQwiicBoard).scd41;
    }
}

namespace pxsim.qwiic {
    export function _write(address: number, data: RefBuffer): boolean {
        return address === SimulatedSCD41.ADDRESS && boardSCD41().write(data.data);
    }

    export function _read(address: number, size: number): RefBuffer {
        const data = address === SimulatedSCD41.ADDRESS ? boardSCD41().read(size) : null;
        return new RefBuffer(data || new Uint8Array(0));
    }
}
