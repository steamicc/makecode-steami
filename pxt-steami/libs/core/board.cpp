#include "pxt.h"

#include <SteamiBoard.h>
#include <SteamiPad.h>
#include <SteamiUsbFile.h>

#include <string>
#include <vector>

// The pads, the file of the USB drive and the board share the chips of the internal bus. A call may
// sleep between two transfers, and each object belongs to one fiber: the others wait.
static codal::FiberLock lock;

namespace {
struct Turn {
    Turn() { lock.wait(); }
    ~Turn() { lock.notify(); }
};
} // namespace

namespace pads {

// In the order of `BoardPad` in board.ts.
static SteamiPad all[] = {SteamiPad(STEAMI_PAD_P24), SteamiPad(STEAMI_PAD_P25), SteamiPad(STEAMI_PAD_P28),
                          SteamiPad(STEAMI_PAD_P29)};

/**
 * Read a pad (0), write 0 or 1 (1, 2), or choose its mode: input with pull-up, input, output (3 to 5).
 */
//% async
int _pad(int pad, int op) {
    if (pad < 0 || pad > 3)
        return 0;
    Turn turn;
    SteamiPad &p = all[pad];
    switch (op) {
    case 0:
        return p.read();
    case 1:
    case 2:
        return p.write(op == 2);
    case 3:
    case 4:
        return p.setInput(op == 3);
    case 5:
        return p.setOutput();
    }
    return 0;
}

} // namespace pads

namespace usbFile {

static SteamiUsbFile file;

/**
 * Name the file of the USB drive. The content stays.
 */
//% async
bool _setName(String name, String extension) {
    // Before sleeping: the garbage collector could take the texts.
    const std::string n(name->getUTF8Data(), name->getUTF8Size());
    const std::string e(extension->getUTF8Data(), extension->getUTF8Size());
    Turn turn;
    return file.setName(n.c_str(), e.c_str());
}

/**
 * Add a line at the end of the file.
 */
//% async
bool _writeLine(String text) {
    const std::string line(text->getUTF8Data(), text->getUTF8Size());
    Turn turn;
    return file.writeLine(line.c_str());
}

/**
 * True when the file holds nothing.
 */
//% async
bool _isEmpty() {
    Turn turn;
    return file.isEmpty();
}

/**
 * Erase the content of the file.
 */
//% async
bool _clear() {
    Turn turn;
    return file.clear();
}

} // namespace usbFile

namespace steami {

/**
 * A text about the board: its release (0), where the release comes from (1), its name (2).
 */
//% async
String _text(int what) {
    std::string text;
    {
        Turn turn;
        if (what == 0) {
            text = Steami.releaseName();
        } else if (what == 1) {
            switch (Steami.origin()) {
            case SteamiOrigin::CONFIG:
                text = "config";
                break;
            case SteamiOrigin::PROBE:
                text = "sensors";
                break;
            default:
                text = "unknown";
            }
        } else if (auto config = Steami.config()) {
            config->boardName(text);
        }
    }
    return mkString(text.c_str(), text.length());
}

/**
 * The revision code kept in the board, or -1.
 */
//% async
int _revision() {
    Turn turn;
    return Steami.revision();
}

/**
 * True when the board has the chip of a function, a `BoardFunction`.
 */
//% async
bool _has(int feature) {
    if (feature < 0 || feature >= static_cast<int>(SteamiFunction::COUNT))
        return false;
    Turn turn;
    return Steami.has(static_cast<SteamiFunction>(feature));
}

/**
 * Keep a name in the board. The other settings stay.
 */
//% async
bool _setName(String name) {
    const std::string wanted(name->getUTF8Data(), name->getUTF8Size());
    Turn turn;
    auto config = Steami.config();
    // save() replaces everything: without the stored settings, the calibrations would be lost.
    if (!config || !config->load())
        return false;
    std::string current;
    // The memory wears out: write only a new name.
    if (config->boardName(current) && current == wanted)
        return true;
    config->setBoardName(wanted.c_str());
    return config->save();
}

/**
 * Write the release and the chips of the board on the serial port.
 */
//% async
void _printInfo() {
    Turn turn;
    Steami.printInfo();
}

/**
 * The addresses that answer on the internal I2C bus, one byte each.
 */
//% async
Buffer _scan() {
    std::vector<uint8_t> found;
    {
        Turn turn;
        // The chip of the pads and of the cross stays silent until its first use.
        Steami.claim(SteamiChip::MCP23009E);
        auto &bus = Steami.wire();
        // The other addresses are reserved. CODAL has them on 8 bits.
        for (int address = 0x08; address < 0x78; address++) {
            if (bus.write(static_cast<uint16_t>(address << 1), nullptr, 0, false) == DEVICE_OK)
                found.push_back(address);
        }
    }
    return mkBuffer(found.data(), found.size());
}

} // namespace steami
