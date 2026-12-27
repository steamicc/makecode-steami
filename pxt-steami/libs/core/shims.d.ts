// Auto-generated. Do not edit.
declare namespace control {

    /**
     * Gets the number of milliseconds elapsed since power on.
     */
    //% help=control/millis weight=50
    //% blockId=control_running_time block="millis (ms)" shim=control::millis
    function millis(): int32;

    /**
     * Gets current time in microseconds. Overflows every ~18 minutes.
     */
    //% shim=control::micros
    function micros(): int32;

    /**
     * Schedules code that run in the background.
     */
    //% help=control/in-background blockAllowMultiple=1 afterOnStart=true
    //% blockId="control_in_background" block="run in background" blockGap=8 shim=control::inBackground
    function inBackground(a: () => void): void;

    /**
     * Registers an event handler.
     */
    //% weight=20 blockGap=8 blockId="control_on_event" block="on event|from
    //% src=control_event_source_id|with value %value=control_event_value_id" % help=control/on-event %
    //% blockExternalInputs=1 flags.defl=0 shim=control::onEvent
    function onEvent(src: int32, value: int32, handler: () => void, flags?: int32): void;

    /**
     * Registers an event handler, with the flags given to the message bus.
     */
    //% flags.defl=16 shim=control::internalOnEvent
    function internalOnEvent(src: int32, value: int32, handler: () => void, flags?: int32): void;

    /**
     * Reset the device.
     */
    //% weight=30 async help=control/reset blockGap=8
    //% blockId="control_reset" block="reset" shim=control::reset
    function reset(): void;

    /**
     * Block the current fiber for the given microseconds
     * @param micros number of micro-seconds to wait. eg: 4
     */
    //% help=control/wait-micros weight=29 async
    //% blockId="control_wait_us" block="wait (µs)%micros"
    //% micros.label="microseconds" shim=control::waitMicros
    function waitMicros(micros: int32): void;

    /**
     * Blocks the calling thread until the specified event is raised.
     */
    //% help=control/wait-for-event async
    //% blockId=control_wait_for_event block="wait for event|from %src|with value %value"
    //% src.label="source" value.label="value" shim=control::waitForEvent
    function waitForEvent(src: int32, value: int32): void;

    /**
     * Announce that an event happened to registered handlers.
     * @param src ID of the MicroBit Component that generated the event
     * @param value Component specific code indicating the cause of the event.
     */
    //% weight=21 blockGap=12 blockId="control_raise_event"
    //% help=control/raise-event
    //% block="raise event|from %src|with value %value" blockExternalInputs=1 shim=control::raiseEvent
    function raiseEvent(src: int32, value: int32): void;

    /**
     * Gets the value of the last event executed on the bus
     */
    //% blockId=control_event_value" block="event value"
    //% help=control/event-value
    //% weight=18 shim=control::eventValue
    function eventValue(): int32;

    /**
     * Gets the timestamp of the last event executed on the bus
     */
    //% blockId=control_event_timestamp" block="event timestamp"
    //% help=control/event-timestamp
    //% weight=19 blockGap=8 shim=control::eventTimestamp
    function eventTimestamp(): int32;

    /**
     * Determine the version of system software currently running.
     */
    //% blockId="control_device_dal_version" block="device dal version"
    //% help=control/device-dal-version shim=control::deviceDalVersion
    function deviceDalVersion(): string;

    /**
     * Allocates the next user notification event
     */
    //% help=control/allocate-notify-event shim=control::allocateNotifyEvent
    function allocateNotifyEvent(): int32;

    /**
     * Derive a unique, consistent serial number of this device from internal data.
     */
    //% blockId="control_device_serial_number" block="device serial number" weight=9
    //% help=control/device-serial-number shim=control::deviceSerialNumber
    function deviceSerialNumber(): int32;

    /**
     * Derive a unique, consistent 64-bit serial number of this device from internal data.
     */
    //% blockId="control_device_long_serial_number" block="device long serial number" weight=9
    //% help=control/device-long-serial-number shim=control::deviceLongSerialNumber
    function deviceLongSerialNumber(): Buffer;

    /**
     *
     */
    //% shim=control::__log
    function __log(priority: int32, text: string): void;

    /** Write a message to DMESG debugging buffer. */
    //% shim=control::dmesg
    function dmesg(s: string): void;

    /** Write a message and value (pointer) to DMESG debugging buffer. */
    //% shim=control::dmesgPtr
    function dmesgPtr(str: string, ptr: Object): void;
}
declare namespace control {

    /**
     * Force GC and dump basic information about heap.
     */
    //% shim=control::gc
    function gc(): void;

    /**
     * Force GC and halt waiting for debugger to do a full heap dump.
     */
    //% shim=control::heapDump
    function heapDump(): void;

    /**
     * Set flags used when connecting an external debugger.
     */
    //% shim=control::setDebugFlags
    function setDebugFlags(flags: int32): void;

    /**
     * Record a heap snapshot to debug memory leaks.
     */
    //% shim=control::heapSnapshot
    function heapSnapshot(): void;

    /**
     * Return true if profiling is enabled in the current build.
     */
    //% shim=control::profilingEnabled
    function profilingEnabled(): boolean;
}
declare namespace pins {

    /**
     * Get a pin by configuration id (DAL.CFG_PIN...)
     */
    //% shim=pins::pinByCfg
    function pinByCfg(key: int32): DigitalInOutPin;

    /**
     * Create a new zero-initialized buffer.
     * @param size number of bytes in the buffer
     */
    //% shim=pins::createBuffer
    function createBuffer(size: int32): Buffer;

    /**
     * Get the duration of the last pulse in microseconds. This function should be called from a
     * ``onPulsed`` handler.
     */
    //% help=pins/pulse-duration blockGap=8
    //% blockId=pins_pulse_duration block="pulse duration (µs)"
    //% weight=19 shim=pins::pulseDuration
    function pulseDuration(): int32;
}


declare interface DigitalInOutPin {
    /**
     * Read a pin or connector as either 0 or 1
     * @param name pin to read from
     */
    //% shim=DigitalInOutPinMethods::digitalRead
    digitalRead(): boolean;

    /**
     * Set a pin or connector value to either 0 or 1.
     * @param name pin to write to
     * @param value value to set on the pin
     */
    //% shim=DigitalInOutPinMethods::digitalWrite
    digitalWrite(value: boolean): void;

    /**
     * Set the pull direction of this pin.
     * @param name pin to set the pull mode on
     * @param pull one of the pull configurations: PullUp, PullDown, PullNone
     */
    //% shim=DigitalInOutPinMethods::setPull
    setPull(pull: PinPullMode): void;
}



    //% indexerGet=BufferMethods::getByte indexerSet=BufferMethods::setByte
declare interface Buffer {
    /**
     * Reads an unsigned byte at a particular location
     */
    //% shim=BufferMethods::getUint8
    getUint8(off: int32): int32;

    /**
     * Returns false when the buffer can be written to.
     */
    //% shim=BufferMethods::isReadOnly
    isReadOnly(): boolean;

    /**
     * Writes an unsigned byte at a particular location
     */
    //% shim=BufferMethods::setUint8
    setUint8(off: int32, v: int32): void;

    /**
     * Write a number in specified format in the buffer.
     */
    //% shim=BufferMethods::setNumber
    setNumber(format: NumberFormat, offset: int32, value: number): void;

    /**
     * Read a number in specified format from the buffer.
     */
    //% shim=BufferMethods::getNumber
    getNumber(format: NumberFormat, offset: int32): number;

    /** Returns the length of a Buffer object. */
    //% property shim=BufferMethods::length
    length: int32;

    /**
     * Fill (a fragment) of the buffer with given value.
     */
    //% offset.defl=0 length.defl=-1 shim=BufferMethods::fill
    fill(value: int32, offset?: int32, length?: int32): void;

    /**
     * Return a copy of a fragment of a buffer.
     */
    //% offset.defl=0 length.defl=-1 shim=BufferMethods::slice
    slice(offset?: int32, length?: int32): Buffer;

    /**
     * Shift buffer left in place, with zero padding.
     * @param offset number of bytes to shift; use negative value to shift right
     * @param start start offset in buffer. Default is 0.
     * @param length number of elements in buffer. If negative, length is set as the buffer length minus
     * start. eg: -1
     */
    //% start.defl=0 length.defl=-1 shim=BufferMethods::shift
    shift(offset: int32, start?: int32, length?: int32): void;

    /**
     * Convert a buffer to string assuming UTF8 encoding
     */
    //% shim=BufferMethods::toString
    toString(): string;

    /**
     * Convert a buffer to its hexadecimal representation.
     */
    //% shim=BufferMethods::toHex
    toHex(): string;

    /**
     * Rotate buffer left in place.
     * @param offset number of bytes to shift; use negative value to shift right
     * @param start start offset in buffer. Default is 0.
     * @param length number of elements in buffer. If negative, length is set as the buffer length minus
     * start. eg: -1
     */
    //% start.defl=0 length.defl=-1 shim=BufferMethods::rotate
    rotate(offset: int32, start?: int32, length?: int32): void;

    /**
     * Write contents of `src` at `dstOffset` in current buffer.
     */
    //% shim=BufferMethods::write
    write(dstOffset: int32, src: Buffer): void;

    /**
     * Compute k-bit FNV-1 non-cryptographic hash of the buffer.
     */
    //% shim=BufferMethods::hash
    hash(bits: int32): uint32;
}
declare namespace control {

    /**
     * Create a new zero-initialized buffer.
     * @param size number of bytes in the buffer
     */
    //% deprecated=1 shim=control::createBuffer
    function createBuffer(size: int32): Buffer;

    /**
     * Create a new buffer with UTF8-encoded string
     * @param str the string to put in the buffer
     */
    //% deprecated=1 shim=control::createBufferFromUTF8
    function createBufferFromUTF8(str: string): Buffer;
}
declare namespace loops {

    /**
     * Repeats the code forever in the background. On each iteration, allows other codes to run.
     * @param body code to execute
     */
    //% help=loops/forever weight=100 afterOnStart=true deprecated=true
    //% blockId=forever_deprecated block="forever" blockAllowMultiple=1 shim=loops::forever
    function forever(a: () => void): void;

    /**
     * Pause for the specified time in milliseconds
     * @param ms how long to pause for, eg: 100, 200, 500, 1000, 2000
     */
    //% help=loops/pause weight=99 deprecated=true
    //% async block="pause %pause=timePicker|ms"
    //% ms.label="value"
    //% blockId=device_pause_deprecated shim=loops::pause
    function pause(ms: int32): void;
}
declare namespace control {

    /**
     * Determines if the USB has been enumerated.
     */
    //% shim=control::isUSBInitialized
    function isUSBInitialized(): boolean;
}



    //% weight=100 color=#4287f5 icon="\uf0eb"
    //% block="LED"
declare namespace leds {

    /**
     * Turn on or off one colour of the LED. The two others do not change.
     * @param color the colour
     * @param on true to turn it on
     */
    //% blockId=leds_set_led block="turn the %color LED %on"
    //% on.shadow="toggleOnOff" on.defl="true"
    //% help=leds weight=100 blockGap=8 on.defl=1 shim=leds::setLed
    function setLed(color: LedColor, on?: boolean): void;

    /**
     * Turn on one colour of the LED if it is off, or turn it off if it is on.
     * @param color the colour
     */
    //% blockId=leds_toggle_led block="toggle the %color LED"
    //% help=leds weight=95 blockGap=8 shim=leds::toggleLed
    function toggleLed(color: LedColor): void;

    /**
     * Give one colour to the LED. Yellow, magenta, cyan and white mix red, green and blue.
     * @param color the colour
     */
    //% blockId=leds_setLedRGB block="set the LED to %color"
    //% help=leds weight=90 blockGap=8 shim=leds::setLedRGB
    function setLedRGB(color: AllColors): void;

    /**
     * Turn off the LED, all its colours.
     */
    //% blockId=leds_setLedRGBOff block="turn off the LED"
    //% help=leds weight=85 shim=leds::setLedRGBOff
    function setLedRGBOff(): void;
}



    //% weight=99 color=#d6426f icon="\uf11b"
    //% block="Buttons"
declare namespace buttons {

    /**
     * Run code each time a button is pressed or released.
     * @param button the button
     * @param event what the button does
     */
    //% blockId=buttons_on_event block="on button %button %event"
    //% help=buttons weight=100 blockGap=8 shim=buttons::onEvent
    function onEvent(button: BoardButton, event: ButtonEvent, body: () => void): void;

    /**
     * Tell if a button is pressed now, or if it was pressed or released since the last time this block
     * asked.
     * @param button the button
     * @param state what to check
     */
    //% blockId=buttons_check block="button %button %state"
    //% help=buttons weight=95 blockGap=8 shim=buttons::check
    function check(button: BoardButton, state: ButtonState): boolean;

    /**
     * The number of presses on a button since the last time this block counted them.
     * @param button the button
     */
    //% blockId=buttons_presses block="presses on button %button"
    //% help=buttons weight=90 shim=buttons::presses
    function presses(button: BoardButton): int32;

    /**
     * Wait until a button is pressed, whichever it is.
     */
    //% blockId=buttons_wait block="wait for a button press"
    //% async help=buttons weight=85 blockGap=8 shim=buttons::waitForPress
    function waitForPress(): void;

    /**
     * Wait until a button is pressed, and give this button. Give 0 when nobody pressed in time.
     * @param ms the longest wait, in milliseconds, eg: 5000
     */
    //% blockId=buttons_pressed_within block="button pressed within %ms ms"
    //% ms.shadow="timePicker"
    //% async help=buttons weight=80 blockGap=8 ms.defl=5000 shim=buttons::pressedWithin
    function pressedWithin(ms?: int32): int32;

    /**
     * A button, to compare with the one that was pressed.
     * @param button the button
     */
    //% blockId=buttons_button block="button %button"
    //% help=buttons weight=75 shim=buttons::button
    function button(button: BoardButton): int32;
}
declare namespace music {

    /**
     * Play a square wave on the buzzer until the next call, or make it silent. The buzzer has no volume: a
     * wave that is high for less time is less loud. At 100 it is high for half of the time, as tone() does.
     */
    //% shim=music::_buzzer
    function _buzzer(frequency: int32, volume: int32): void;
}
declare namespace sensors {

    /**
     * Read a sensor. Other fibers may run meanwhile.
     */
    //% async shim=sensors::_read
    function _read(op: int32, value: number): number;

    /**
     * Record `count` samples of the microphone, on 16 bits. Shorter when the microphone does not answer.
     */
    //% async shim=sensors::_record
    function _record(count: int32): Buffer;

    /**
     * An axis of the last measurement, 0 to 2, or 3 for the strength. It does not sleep, so nobody can measure
     * something else between _read() and this.
     */
    //% shim=sensors::_axis
    function _axis(i: int32): number;

    /**
     * The name of the chip of a sensor, or what is wrong with it.
     */
    //% shim=sensors::_about
    function _about(sensor: int32, chip: boolean): string;
}
declare namespace pads {

    /**
     * Read a pad (0), write 0 or 1 (1, 2), or choose its mode: input with pull-up, input, output (3 to 5).
     */
    //% async shim=pads::_pad
    function _pad(pad: int32, op: int32): int32;
}
declare namespace usbFile {

    /**
     * Name the file of the USB drive. The content stays.
     */
    //% async shim=usbFile::_setName
    function _setName(name: string, extension: string): boolean;

    /**
     * Add a line at the end of the file.
     */
    //% async shim=usbFile::_writeLine
    function _writeLine(text: string): boolean;

    /**
     * True when the file holds nothing.
     */
    //% async shim=usbFile::_isEmpty
    function _isEmpty(): boolean;

    /**
     * Erase the content of the file.
     */
    //% async shim=usbFile::_clear
    function _clear(): boolean;
}
declare namespace steami {

    /**
     * A text about the board: its release (0), where the release comes from (1), its name (2).
     */
    //% async shim=steami::_text
    function _text(what: int32): string;

    /**
     * The revision code kept in the board, or -1.
     */
    //% async shim=steami::_revision
    function _revision(): int32;

    /**
     * True when the board has the chip of a function, a `BoardFunction`.
     */
    //% async shim=steami::_has
    function _has(feature: int32): boolean;

    /**
     * Keep a name in the board. The other settings stay.
     */
    //% async shim=steami::_setName
    function _setName(name: string): boolean;

    /**
     * Write the release and the chips of the board on the serial port.
     */
    //% async shim=steami::_printInfo
    function _printInfo(): void;

    /**
     * The addresses that answer on the internal I2C bus, one byte each.
     */
    //% async shim=steami::_scan
    function _scan(): Buffer;
}
declare namespace screen {

    /**
     * Start the screen. It takes the memory of the frame, 115 KB on the round screen, and sleeps meanwhile:
     * _run() must not, because it is not `async`.
     */
    //% async shim=screen::_begin
    function _begin(): void;

    /**
     * Run an operation of screenops.h. `list` is an array of numbers.
     */
    //% shim=screen::_run
    function _run(op: int32, list: any, s: string, t: string): int32;

    /**
     * Send the drawings to the screen now.
     */
    //% async shim=screen::_show
    function _show(): void;

    /**
     * Scroll a text on the line of the middle.
     */
    //% async shim=screen::_scroll
    function _scroll(s: string, delay: int32, color: int32): void;
}

// Auto-generated. Do not edit. Really.
