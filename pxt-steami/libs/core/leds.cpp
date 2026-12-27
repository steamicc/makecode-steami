#include "pxt.h"
#include <SteamiLed.h>

enum class LedColor {
    //% block="red"
    Red = 0,
    //% block="green"
    Green = 1,
    //% block="blue"
    Blue = 2
};

enum class AllColors {
    //% block="red" color=#ff0000
    Red,
    //% block="green" color=#00ff00
    Green,
    //% block="blue" color=#0000ff
    Blue,
    //% block="yellow" color=#ffff00
    Yellow,
    //% block="magenta" color=#ff00ff
    Magenta,
    //% block="cyan" color=#00ffff
    Cyan,
    //% block="white" color=#ffffff
    White
};

//% weight=100 color=#4287f5 icon="\uf0eb"
//% block="LED"
namespace leds {

static SteamiLed led;

// The colours of the LED that make each colour of the list: bit 0 red, bit 1 green, bit 2 blue.
static const uint8_t mixes[] = {0b001, 0b010, 0b100, 0b011, 0b101, 0b110, 0b111};

static bool isColor(LedColor color) {
    return color >= LedColor::Red && color <= LedColor::Blue;
}

/**
 * Turn on or off one colour of the LED. The two others do not change.
 * @param color the colour
 * @param on true to turn it on
 */
//% blockId=leds_set_led block="turn the %color LED %on"
//% on.shadow="toggleOnOff" on.defl="true"
//% help=leds weight=100 blockGap=8
void setLed(LedColor color, bool on) {
    if (!isColor(color))
        return;
    const auto c = static_cast<SteamiLed::Color>(color);
    if (on)
        led.on(c);
    else
        led.off(c);
}

/**
 * Turn on one colour of the LED if it is off, or turn it off if it is on.
 * @param color the colour
 */
//% blockId=leds_toggle_led block="toggle the %color LED"
//% help=leds weight=95 blockGap=8
void toggleLed(LedColor color) {
    if (isColor(color))
        led.toggle(static_cast<SteamiLed::Color>(color));
}

/**
 * Give one colour to the LED. Yellow, magenta, cyan and white mix red, green and blue.
 * @param color the colour
 */
//% blockId=leds_setLedRGB block="set the LED to %color"
//% help=leds weight=90 blockGap=8
void setLedRGB(AllColors color) {
    const auto index = static_cast<unsigned>(color);
    const uint8_t mix = index < sizeof(mixes) ? mixes[index] : 0;
    for (int c = 0; c < 3; c++)
        setLed(static_cast<LedColor>(c), (mix >> c) & 1);
}

/**
 * Turn off the LED, all its colours.
 */
//% blockId=leds_setLedRGBOff block="turn off the LED"
//% help=leds weight=85
void setLedRGBOff() {
    led.off();
}

} // namespace leds
