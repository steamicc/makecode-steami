// In the order of `all` in board.cpp.
enum BoardPad {
    P24,
    P25,
    P28,
    P29
}

enum PadMode {
    //% block="input with pull-up"
    InputPullUp = 3,
    //% block="input"
    Input = 4,
    //% block="output"
    Output = 5
}

// In the order of SteamiFunction.
enum BoardFunction {
    //% block="temperature"
    Temperature,
    //% block="humidity"
    Humidity,
    //% block="pressure"
    Pressure,
    //% block="distance"
    Distance,
    //% block="accelerometer"
    Accelerometer,
    //% block="gyroscope"
    Gyroscope,
    //% block="magnetometer"
    Magnetometer,
    //% block="compass"
    Compass,
    //% block="light"
    Light,
    //% block="color"
    Color,
    //% block="gesture"
    Gesture,
    //% block="battery"
    Battery,
    //% block="buttons"
    Buttons,
    //% block="screen"
    Screen,
    //% block="microphone"
    Microphone,
    //% block="proximity"
    Proximity,
    //% block="pads"
    Pads,
    //% block="USB file"
    UsbFile
}

/**
 * The four pads for crocodile clips: P24, P25, P28 and P29. They read and write 0 or 1.
 */
//% weight=95 color=#a80000 icon="\uf0c1" block="Pads"
//% groups='["Read", "Write", "Settings"]'
namespace pads {
    /**
     * Run code each time a pad touches GND, for example through a crocodile clip.
     * @param pad the pad
     */
    //% blockId=pads_on_touched block="on pad $pad touches GND"
    //% help=board group="Read" weight=100
    export function onTouched(pad: BoardPad, handler: () => void): void {
        let before = false;
        setMode(pad, PadMode.InputPullUp);
        control.runInParallel(() => {
            while (true) {
                const is = read(pad) === 0;
                if (is && !before) handler();
                before = is;
                pause(20);
            }
        });
    }

    /**
     * The level of a pad: 0 when it touches GND, 1 when it touches nothing.
     * @param pad the pad
     */
    //% blockId=pads_read block="read pad $pad"
    //% help=board group="Read" weight=95 blockGap=8
    export function read(pad: BoardPad): number {
        return _pad(pad, 0);
    }

    /**
     * True while a pad touches GND.
     * @param pad the pad
     */
    //% blockId=pads_is_touching block="pad $pad touches GND"
    //% help=board group="Read" weight=90
    export function isTouching(pad: BoardPad): boolean {
        return read(pad) === 0;
    }

    /**
     * Write 0 or 1 on a pad: 0 connects it to GND, 1 lets it go. Connect a LED and its resistor between 3V3 and the pad: 0 turns it on.
     * @param pad the pad
     * @param value 0 or 1, eg: 0
     */
    //% blockId=pads_write block="write pad $pad to $value"
    //% value.min=0 value.max=1 value.defl=0
    //% help=board group="Write" weight=100
    export function write(pad: BoardPad, value: number): void {
        _pad(pad, value ? 2 : 1);
    }

    /**
     * Choose what a pad does. The other blocks choose it by themselves.
     * @param pad the pad
     * @param mode with a pull-up, a pad that touches nothing reads 1
     */
    //% blockId=pads_set_mode block="set pad $pad as $mode"
    //% help=board group="Settings" weight=100
    export function setMode(pad: BoardPad, mode: PadMode): void {
        _pad(pad, mode);
    }
}

/**
 * The file of the STeaMi drive, that a computer shows when the board is plugged in. It stays when the board is off.
 */
//% weight=60 color=#5c6b73 icon="\uf0c7" block="USB file" advanced=true
//% groups='["Write", "Check"]'
namespace usbFile {
    let worked = true;

    /**
     * Name the file. Its content stays.
     * @param name 1 to 8 letters or digits, eg: "DATA"
     * @param extension up to 3 letters, eg: "CSV"
     */
    //% blockId=usbfile_set_name block="name the USB file $name . $extension"
    //% name.defl="DATA" extension.defl="CSV"
    //% help=board group="Write" weight=100 blockGap=8
    export function setName(name: string, extension: string): void {
        worked = _setName(name, extension);
    }

    /**
     * Add a line at the end of the file. It takes about 6 ms for each character.
     * @param text the line, eg: "12.5"
     */
    //% blockId=usbfile_write_line block="add line $text to the USB file"
    //% text.shadowOptions.toString=true
    //% help=board group="Write" weight=95 blockGap=8
    export function writeLine(text: string): void {
        worked = _writeLine(text);
    }

    /**
     * Erase the content of the file. It takes up to 20 seconds when the file is full.
     */
    //% blockId=usbfile_clear block="erase the USB file"
    //% help=board group="Write" weight=90
    export function clear(): void {
        worked = _clear();
    }

    /**
     * True when the file holds nothing, for example to write a title only once.
     */
    //% blockId=usbfile_is_empty block="USB file is empty"
    //% help=board group="Check" weight=100 blockGap=8
    export function isEmpty(): boolean {
        return _isEmpty();
    }

    /**
     * True when the last block that names, writes or erases the file worked. It fails when the file is full.
     */
    //% blockId=usbfile_has_worked block="last change of the USB file worked"
    //% help=board group="Check" weight=95
    export function hasWorked(): boolean {
        return worked;
    }
}

/**
 * What the board is, and what it has.
 */
//% weight=55 color=#4a5568 icon="\uf2db" block="Board" advanced=true
//% groups='["About the board", "Name", "Chips"]'
namespace steami {
    /**
     * The release of the board: "V1c", for example.
     */
    //% blockId=steami_release block="board release"
    //% help=board group="About the board" weight=100 blockGap=8
    export function release(): string {
        return _text(0);
    }

    /**
     * True when the board is a V1c.
     */
    //% blockId=steami_is_v1c block="board is a V1c"
    //% help=board group="About the board" weight=95 blockGap=8
    export function isV1c(): boolean {
        return release() === "V1c";
    }

    /**
     * True when the board has what a function needs. A V1c has no light, color and gesture sensor.
     * @param feature the function
     */
    //% blockId=steami_has block="board has $feature"
    //% help=board group="About the board" weight=90 blockGap=8
    export function has(feature: BoardFunction): boolean {
        return _has(feature);
    }

    /**
     * The revision number kept in the memory of the board, or -1 when it has none.
     */
    //% blockId=steami_revision block="board revision number"
    //% help=board group="About the board" weight=85 blockGap=8
    export function revision(): number {
        return _revision();
    }

    /**
     * How the board knows its release: "config" from its memory, "sensors" from the sensors that answer, or "unknown".
     */
    //% blockId=steami_origin block="source of the board release"
    //% help=board group="About the board" weight=80
    export function origin(): string {
        return _text(1);
    }

    /**
     * The name kept in the memory of the board. Empty when it has none.
     */
    //% blockId=steami_name block="board name"
    //% help=board group="Name" weight=100 blockGap=8
    export function boardName(): string {
        return _text(2);
    }

    /**
     * Keep a name in the memory of the board. It stays after a new program.
     * @param name the name, eg: "STeaMi 1"
     */
    //% blockId=steami_set_name block="set the board name to $name"
    //% name.defl="STeaMi 1"
    //% help=board group="Name" weight=95
    export function setBoardName(name: string): void {
        _setName(name);
    }

    /**
     * Write the release and the chips of the board on the serial port.
     */
    //% blockId=steami_print_info block="write the board information on serial"
    //% help=board group="Chips" weight=100 blockGap=8
    export function printInfo(): void {
        _printInfo();
    }

    /**
     * The addresses of the chips that answer inside the board, on its I2C bus.
     */
    //% blockId=steami_scan_i2c block="I2C addresses of the chips"
    //% help=board group="Chips" weight=95
    export function scanI2c(): number[] {
        const found = _scan();
        const list: number[] = [];
        for (let i = 0; i < found.length; i++) list.push(found[i]);
        return list;
    }
}
