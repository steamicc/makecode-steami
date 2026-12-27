#include "pxt.h"

#include "STeaMi.h"

// The pins of the edge connector. The blocks give the number that the board shows: 0 for P0.

namespace {

codal::STM32Pin *edgePin(int number) {
    codal::STeaMiIO &io = codal::default_device_instance->io;
    codal::STM32Pin *const all[] = {&io.p0,  &io.p1,  &io.p2,  &io.p3,  &io.p4,  &io.p5,  &io.p6,
                                    &io.p7,  &io.p8,  &io.p9,  &io.p10, &io.p11, &io.p12, &io.p13,
                                    &io.p14, &io.p15, &io.p16, nullptr, nullptr, &io.p19, &io.p20};
    return number < 0 || number > 20 ? nullptr : all[number];
}

// A bit for each pin that gives the pulses of a servo.
uint32_t servos = 0;

constexpr uint32_t SERVO_PERIOD_US = 20000;

} // namespace

namespace edge {

/**
 * Read 0 or 1.
 */
//%
int _read(int pin) {
    codal::STM32Pin *p = edgePin(pin);
    if (!p)
        return 0;
    servos &= ~(1u << pin);
    return p->getDigitalValue();
}

/**
 * Write 0 or 1.
 */
//%
void _write(int pin, int value) {
    codal::STM32Pin *p = edgePin(pin);
    if (!p)
        return;
    servos &= ~(1u << pin);
    p->setDigitalValue(value ? 1 : 0);
}

/**
 * Choose the resistor of an input: 0 to GND, 1 to 3V3, 2 none.
 */
//%
void _setPull(int pin, int pull) {
    codal::STM32Pin *p = edgePin(pin);
    if (!p)
        return;
    servos &= ~(1u << pin);
    p->setPull(pull == 1 ? codal::PullMode::Up : pull == 0 ? codal::PullMode::Down : codal::PullMode::None);
}

/**
 * Read a voltage, 0 to 1023.
 */
//%
int _readAnalog(int pin) {
    codal::STM32Pin *p = edgePin(pin);
    if (!p)
        return 0;
    servos &= ~(1u << pin);
    const int value = p->getAnalogValue();
    return value < 0 ? 0 : value;
}

/**
 * Give pulses that last `value` / 1023 of the period.
 */
//%
void _writePwm(int pin, int value, int periodUs) {
    codal::STM32Pin *p = edgePin(pin);
    if (!p)
        return;
    servos &= ~(1u << pin);
    p->setAnalogPeriodUs(periodUs < 25 ? 25 : periodUs);
    p->setAnalogValue(value < 0 ? 0 : value > 1023 ? 1023 : value);
}

/**
 * Play a sound on a buzzer: `hertz` equal pulses in a second, or 0 to stop.
 */
//%
void _tone(int pin, int hertz) {
    if (hertz <= 0)
        _write(pin, 0);
    else
        _writePwm(pin, 512, 1000000 / hertz);
}

/**
 * Give a servo a pulse every 20 ms.
 */
//%
void _writeServo(int pin, int pulseUs) {
    codal::STM32Pin *p = edgePin(pin);
    if (!p)
        return;
    if (!(servos & (1u << pin))) {
        // setServoPulseUs() alone leaves the pin in the state of a digital output: a later write would do nothing.
        p->setAnalogPeriodUs(SERVO_PERIOD_US);
        p->setAnalogValue(0);
        servos |= 1u << pin;
    }
    p->setServoPulseUs(pulseUs < 400 ? 400 : pulseUs > 2600 ? 2600 : pulseUs);
}

} // namespace edge
