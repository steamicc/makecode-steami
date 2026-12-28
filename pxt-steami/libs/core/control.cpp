#include "pxt.h"

#if defined(NRF52_SERIES) || defined(PICO_BOARD)
#define _estack __StackTop
#endif
extern uint32_t _estack;

enum EventFlags {
    //%
    QueueIfBusy = MESSAGE_BUS_LISTENER_QUEUE_IF_BUSY,
    //%
    DropIfBusy = MESSAGE_BUS_LISTENER_DROP_IF_BUSY,
    //%
    Reentrant = MESSAGE_BUS_LISTENER_REENTRANT
};


namespace control {

/**
 * The time since the start of the board, in milliseconds.
 */
//% help=loops weight=18
//% blockId=control_running_time block="time since the start (ms)" blockNamespace="loops"
int millis() {
    return system_timer_current_time();
}

/**
 * Gets current time in microseconds. Overflows every ~18 minutes.
 */
//%
int micros() {
    return system_timer_current_time_us() & 0x3fffffff;
}

/**
 * Schedules code that run in the background.
 */
//% help=control/in-background blockAllowMultiple=1 afterOnStart=true
//% blockId="control_in_background" block="run in background" blockGap=8 blockHidden=1
void inBackground(Action a) {
    runInParallel(a);
}

/**
 * Registers an event handler.
 */
//% weight=20 blockGap=8 blockId="control_on_event" block="on event|from %src|with value %value"
//% help=control/on-event blockExternalInputs=1 blockHidden=1
void onEvent(int src, int value, Action handler, int flags = 0) {
    if (!flags)
        flags = ::EventFlags::QueueIfBusy;
    registerWithDal(src, value, handler, (int)flags);
}

/**
 * Registers an event handler, with the flags given to the message bus.
 */
//%
void internalOnEvent(int src, int value, Action handler, int flags = 16) {
    registerWithDal(src, value, handler, flags);
}

/**
 * Reset the device.
 */
//% weight=30 async help=control/reset blockGap=8
//% blockId="control_reset" block="reset" blockHidden=1
void reset() {
    target_reset();
}

/**
 * Block the current fiber for the given microseconds
 * @param micros number of micro-seconds to wait. eg: 4
 */
//% help=control/wait-micros weight=29 async
//% blockId="control_wait_us" block="wait (µs)%micros" blockHidden=1
//% micros.label="microseconds"
void waitMicros(int micros) {
    sleep_us(micros);
}

/**
 * Blocks the calling thread until the specified event is raised.
 */
//% help=control/wait-for-event async
//% blockId=control_wait_for_event block="wait for event|from %src|with value %value" blockHidden=1
//% src.label="source" value.label="value"
void waitForEvent(int src, int value) {
    pxt::waitForEvent(src, value);
}

/**
 * Announce that an event happened to registered handlers.
 * @param src ID of the MicroBit Component that generated the event
 * @param value Component specific code indicating the cause of the event.
 */
//% weight=21 blockGap=12 blockId="control_raise_event"
//% help=control/raise-event
//% block="raise event|from %src|with value %value" blockExternalInputs=1 blockHidden=1
void raiseEvent(int src, int value) {
    Event evt(src, value);
}

/**
 * Gets the value of the last event executed on the bus
 */
//% blockId=control_event_value block="event value" blockHidden=1
//% help=control/event-value
//% weight=18
int eventValue() {
    return pxt::lastEvent.value;
}

/**
 * Gets the timestamp of the last event executed on the bus
 */
//% blockId=control_event_timestamp block="event timestamp" blockHidden=1
//% help=control/event-timestamp
//% weight=19 blockGap=8
int eventTimestamp() {
    return pxt::lastEvent.timestamp;
}

/**
 * Determine the version of system software currently running.
 */
//% blockId="control_device_dal_version" block="device dal version" blockHidden=1
//% help=control/device-dal-version
String deviceDalVersion() {
    return mkString(device.getVersion());
}

/**
 * Allocates the next user notification event
 */
//% help=control/allocate-notify-event
int allocateNotifyEvent() {
    return ::allocateNotifyEvent();
}

/**
 * Derive a unique, consistent serial number of this device from internal data.
 */
//% blockId="control_device_serial_number" block="device serial number" blockHidden=1 weight=9
//% help=control/device-serial-number
int deviceSerialNumber() {
    uint64_t serial_num = pxt::getLongSerialNumber();
    return hash_fnv1(&serial_num, sizeof(serial_num)) & 0x3fffffff;
}

/**
 * Derive a unique, consistent 64-bit serial number of this device from internal data.
 */
//% blockId="control_device_long_serial_number" block="device long serial number" blockHidden=1 weight=9
//% help=control/device-long-serial-number
Buffer deviceLongSerialNumber() {
    uint64_t serial_num = pxt::getLongSerialNumber();
    return mkBuffer((uint8_t *)&serial_num, sizeof(uint64_t));
}

/**
 *
 */
//%
void __log(int priority, String text) {
    if (NULL == text)
        return;
    pxt::sendSerial(text->getUTF8Data(), text->getUTF8Size());
}

/** Write a message to DMESG debugging buffer. */
//%
void dmesg(String s) {
    DMESG("# %s", s->getUTF8Data());
}

/** Write a message and value (pointer) to DMESG debugging buffer. */
//%
void dmesgPtr(String str, Object_ ptr) {
    DMESG("# %s: %p", str->getUTF8Data(), ptr);
}

//%
uint32_t _ramSize() {
    return (uint32_t)&_estack & 0x1fffffff;
}

} // namespace control