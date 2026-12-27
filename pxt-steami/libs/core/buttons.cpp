#include "pxt.h"
#include <SteamiButtonEvents.h>
#include <SteamiEvents.h>

// The numbers of SteamiButton. Not named Button: codal::Button already exists.
enum class BoardButton {
    //% block="A"
    A = 1,
    //% block="B"
    B = 2,
    //% block="MENU"
    Menu = 3,
    //% block="up"
    Up = 4,
    //% block="down"
    Down = 5,
    //% block="left"
    Left = 6,
    //% block="right"
    Right = 7
};

enum class ButtonState {
    //% block="is pressed"
    IsPressed,
    //% block="was pressed"
    WasPressed,
    //% block="was released"
    WasReleased
};

enum class ButtonEvent {
    //% block="pressed"
    Pressed = DEVICE_BUTTON_EVT_DOWN,
    //% block="released"
    Released = DEVICE_BUTTON_EVT_UP
};

//% weight=99 color=#d6426f icon="\uf11b"
//% block="Buttons"
namespace buttons {

static const int COUNT = 7;

// In the order of BoardButton.
static const uint16_t sources[COUNT] = {DEVICE_ID_BUTTON_A,    DEVICE_ID_BUTTON_B,    STEAMI_ID_BUTTON_MENU, DEVICE_ID_BUTTON_UP,
                                        DEVICE_ID_BUTTON_DOWN, DEVICE_ID_BUTTON_LEFT, DEVICE_ID_BUTTON_RIGHT};

// The only reader of the buttons: a second one could take a tap of the D-PAD before this one. What
// the blocks need comes from its events.
static SteamiButtonEvents events;
static bool started;
static uint8_t held;     // bit i: button i is pressed
static uint8_t pressed;  // bit i: pressed since the last time the program asked
static uint8_t released; // bit i: released since the last time the program asked
static uint16_t counts[COUNT];

// For the blocks that wait. They do not touch `pressed`: `was pressed` keeps what it has seen, and
// several threads can wait at the same time.
static uint32_t allPresses;
static uint8_t lastPressed; // the number of the button

static int indexOf(BoardButton button) {
    const int i = static_cast<int>(button) - 1;
    return i >= 0 && i < COUNT ? i : -1;
}

static void onButton(Event e) {
    for (int i = 0; i < COUNT; i++) {
        if (sources[i] != e.source)
            continue;
        const uint8_t bit = 1 << i;
        if (e.value == DEVICE_BUTTON_EVT_DOWN) {
            held |= bit;
            pressed |= bit;
            counts[i]++;
            lastPressed = i + 1;
            allPresses++;
        } else if (e.value == DEVICE_BUTTON_EVT_UP) {
            held &= ~bit;
            released |= bit;
        }
    }
}

// The buttons cost a transfer on the I2C bus every 20 ms: only the programs that use them pay it.
static void start() {
    if (started)
        return;
    started = true;
    // A button held before the start sends no event: look at it once. Static, because the interrupts of the
    // buttons write in it while it sleeps, when the stack of this fiber belongs to another one.
    static SteamiButtons now;
    for (int i = 0; i < COUNT; i++)
        if (now.isPressed(static_cast<SteamiButton>(i + 1)))
            held |= 1 << i;
    for (int i = 0; i < COUNT; i++)
        devMessageBus.listen(sources[i], DEVICE_EVT_ANY, onButton, MESSAGE_BUS_LISTENER_IMMEDIATE);
    events.startEvents();
}

static bool take(uint8_t &latch, int i) {
    const uint8_t bit = 1 << i;
    const bool set = latch & bit;
    latch &= ~bit;
    return set;
}

/**
 * Run code each time a button is pressed or released.
 * @param button the button
 * @param event what the button does
 */
//% blockId=buttons_on_event block="on button %button %event"
//% help=buttons weight=100 blockGap=8
void onEvent(BoardButton button, ButtonEvent event, Action body) {
    const int i = indexOf(button);
    if (i < 0)
        return;
    start();
    registerWithDal(sources[i], static_cast<int>(event), body);
}

/**
 * Tell if a button is pressed now, or if it was pressed or released since the last time this block
 * asked.
 * @param button the button
 * @param state what to check
 */
//% blockId=buttons_check block="button %button %state"
//% help=buttons weight=95 blockGap=8
bool check(BoardButton button, ButtonState state) {
    const int i = indexOf(button);
    if (i < 0)
        return false;
    start();
    switch (state) {
    case ButtonState::WasPressed:
        return take(pressed, i);
    case ButtonState::WasReleased:
        return take(released, i);
    default:
        return held & (1 << i);
    }
}

/**
 * The number of presses on a button since the last time this block counted them.
 * @param button the button
 */
//% blockId=buttons_presses block="presses on button %button"
//% help=buttons weight=90
int presses(BoardButton button) {
    const int i = indexOf(button);
    if (i < 0)
        return 0;
    start();
    const int n = counts[i];
    counts[i] = 0;
    return n;
}

/**
 * Wait until a button is pressed, whichever it is.
 */
//% blockId=buttons_wait block="wait for a button press"
//% async help=buttons weight=85 blockGap=8
void waitForPress() {
    start();
    const uint32_t before = allPresses;
    while (allPresses == before)
        fiber_sleep(10);
}

/**
 * Wait until a button is pressed, whichever it is, and give this button.
 */
//% blockId=buttons_next_press block="next button pressed"
//% async help=buttons weight=82 blockGap=8
int nextPress() {
    waitForPress();
    return lastPressed;
}

/**
 * Wait until a button is pressed, and give this button. Give 0 when nobody pressed in time.
 * @param ms the longest wait, in milliseconds, eg: 5000
 */
//% blockId=buttons_pressed_within block="button pressed within %ms ms"
//% ms.shadow="timePicker" ms.defl=5000
//% async help=buttons weight=80 blockGap=8
int pressedWithin(int ms) {
    start();
    const uint32_t before = allPresses;
    const CODAL_TIMESTAMP end = system_timer_current_time() + (ms > 0 ? ms : 0);
    while (allPresses == before) {
        if (system_timer_current_time() >= end)
            return 0;
        fiber_sleep(10);
    }
    return lastPressed;
}

/**
 * A button, to compare with the one that was pressed.
 * @param button the button
 */
//% blockId=buttons_button block="button %button"
//% help=buttons weight=75
int button(BoardButton button) {
    return static_cast<int>(button);
}

} // namespace buttons
