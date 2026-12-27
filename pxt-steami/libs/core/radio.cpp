#include "pxt.h"

#include <SteamiRadio.h>

#include <cmath>
#include <string>

namespace screen {
SteamiScreen &shared(); // screen.cpp
}

// The radio between boards: the same messages as steami.Radio of MicroPython and SteamiRadio of Arduino.
namespace radio {

// Made at the first use: a program without radio keeps its 4 KB.
static SteamiRadio *instance;
static SteamiRadioMessage message; // the last one that _receive() took
static codal::FiberLock starting;

static void keepAlive() {
    while (true) {
        instance->update();
        fiber_sleep(5);
    }
}

static SteamiRadio &get() {
    starting.wait();
    if (!instance) {
        auto *made = new SteamiRadio();
        made->begin(); // sleeps
        instance = made;
        create_fiber(keepAlive);
    }
    starting.notify();
    return *instance;
}

static std::string copy(String s) {
    return std::string(s->getUTF8Data(), s->getUTF8Size());
}

static String give(const std::string &s) {
    return mkString(s.c_str(), s.length());
}

/**
 * Start the radio. False without its wireless stack.
 */
//% async
bool _begin() {
    return get().isAvailable();
}

/**
 * Send a text (0), a number with or without a name (1), or a text with a name (2).
 */
//% async
bool _send(int kind, String name, TNumber value, String text) {
    // Before sleeping: the garbage collector could take them.
    const std::string n = copy(name);
    const std::string t = copy(text);
    const double number = toDouble(value);
    SteamiRadio &radio = get();
    if (kind == 0)
        return radio.send(t.c_str());
    if (kind == 2)
        return radio.sendValue(n.c_str(), t.c_str());
    if (std::floor(number) == number && std::fabs(number) < 1e15)
        return radio.sendValue(n.c_str(), static_cast<long long>(number));
    return radio.sendValue(n.c_str(), number);
}

/**
 * Take the oldest message received, or false.
 */
//% async
bool _receive() {
    return get().receive(message);
}

/**
 * The kind of the message taken: 0 text, 1 integer, 2 float, 3 text with a name.
 */
//%
int _kind() {
    return message.kind;
}

/**
 * The name (0), the value (1) or the sender (2) of the message taken.
 */
//%
String _part(int what) {
    return give(what == 0 ? message.name : what == 1 ? message.value : message.sender);
}

/**
 * Announce a name alone (0), with an integer (1) or with a text (2). An empty name is the one of the board.
 */
//% async
bool _advertise(int what, String name, TNumber value, String text) {
    std::string n = copy(name);
    const std::string t = copy(text);
    const double number = toDouble(value);
    SteamiRadio &radio = get();
    if (n.empty())
        n = radio.name();
    if (what == 1)
        return radio.advertise(n, number);
    if (what == 2)
        return radio.advertise(n, t);
    return radio.advertise(n);
}

/**
 * Settings: group (0), time between two announcements (1), stop announcing (2), listen (3), activity on the screen (4).
 */
//% async
void _set(int what, int value) {
    SteamiRadio &radio = get();
    switch (what) {
    case 0:
        radio.setGroup(value < 0 ? 0 : value > 255 ? 255 : value);
        break;
    case 1:
        radio.setInterval(value < SteamiRadio::INTERVAL_MIN_MS   ? SteamiRadio::INTERVAL_MIN_MS
                          : value > SteamiRadio::INTERVAL_MAX_MS ? SteamiRadio::INTERVAL_MAX_MS
                                                                 : value);
        break;
    case 2:
        radio.stopAdvertising();
        break;
    case 3:
        radio.listen(value != 0);
        break;
    case 4:
        if (value)
            screen::shared().begin();
        radio.showActivity(screen::shared(), value != 0);
        break;
    }
}

/**
 * About a board near this one: heard (0), signal in dBm (1), number (2), a new announcement (3).
 */
//% async
int _about(int what, String name) {
    const std::string n = copy(name);
    SteamiRadio &radio = get();
    switch (what) {
    case 0:
        return radio.heard(n);
    case 1:
        return radio.rssi(n);
    case 2:
        return radio.value(n);
    case 3:
        return radio.received(n);
    }
    return 0;
}

/**
 * The name of this board (0), or the text announced by another one (1).
 */
//% async
String _text(int what, String name) {
    const std::string n = copy(name);
    SteamiRadio &radio = get();
    return give(what == 0 ? radio.name() : radio.text(n));
}

/**
 * The boards heard, the strongest first, one in each line.
 */
//% async
String _devices(String prefix) {
    const std::string p = copy(prefix);
    std::string names[SteamiRadio::MAX_DEVICES];
    const int count = get().devices(names, SteamiRadio::MAX_DEVICES, p.c_str());
    std::string all;
    for (int i = 0; i < count; i++) {
        if (i)
            all += '\n';
        all += names[i];
    }
    return give(all);
}

} // namespace radio
