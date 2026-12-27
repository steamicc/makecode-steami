#include "pxt.h"
#include "STM32PWM.h"

namespace music {

/**
 * Play a square wave on the buzzer until the next call, or make it silent. The buzzer has no volume: a
 * wave that is high for less time is less loud. At 100 it is high for half of the time, as tone() does.
 */
//%
void _buzzer(int frequency, int volume) {
    // Not at the start of the program: the clock of the chip is not set yet.
    static codal::STM32PWM buzzer(PinName::PA_11, 440);
    static bool used = false;
    if (frequency <= 0 || volume <= 0) {
        // Not stop(), which would let the pin float.
        if (used)
            buzzer.setDutyCycleFromResolution(0);
        return;
    }
    if (volume > 100)
        volume = 100;
    used = true;
    buzzer.setFrequency(frequency);
    // The ear does not hear twice the sound for twice the time.
    const int duty = 512 * volume * volume / 10000;
    buzzer.setDutyCycleFromResolution(duty > 0 ? duty : 1);
    buzzer.start();
}

} // namespace music
