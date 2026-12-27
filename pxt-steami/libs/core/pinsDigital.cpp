#include "pxt.h"

// Subset of the file of the same name in pxt-common-packages. No block yet: the pins of the board are
// not declared in the editor.

enum class PinPullMode {
    //% block="down"
    PullDown = 0,
    //% block="up"
    PullUp = 1,
    //% block="none"
    PullNone = 2
};

namespace DigitalInOutPinMethods {
/**
 * Read a pin or connector as either 0 or 1
 * @param name pin to read from
 */
//%
bool digitalRead(DigitalInOutPin name) {
    return PINOP(getDigitalValue()) != 0;
}

/**
 * Set a pin or connector value to either 0 or 1.
 * @param name pin to write to
 * @param value value to set on the pin
 */
//%
void digitalWrite(DigitalInOutPin name, bool value) {
    PINOP(setDigitalValue(value));
}

/**
 * Set the pull direction of this pin.
 * @param name pin to set the pull mode on
 * @param pull one of the pull configurations: PullUp, PullDown, PullNone
 */
//%
void setPull(DigitalInOutPin name, PinPullMode pull) {
    PullMode m = pull == PinPullMode::PullDown ? PullMode::Down : pull == PinPullMode::PullUp ? PullMode::Up : PullMode::None;
    PINOP(setPull(m));
}

} // namespace DigitalInOutPinMethods
