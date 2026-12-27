#include "pxt.h"
#include "screenops.h"

namespace screen {

static ScreenOps ops;

// For the radio, which shows its activity there.
SteamiScreen &shared() {
    return ops.screen;
}

static RefCollection *asRefCollection(TValue v) {
    return reinterpret_cast<RefCollection *>(v);
}

static bool waiting; // the fiber that sends the frame is on its way

static void send() {
    // The fibers do not interrupt each other: this one runs when the program pauses, so after all the
    // drawings that follow each other. They reach the screen together, without a block to ask for it.
    waiting = false;
    ops.screen.show();
}

static void changed() {
    if (waiting)
        return;
    waiting = true;
    create_fiber(send);
}

/**
 * Start the screen. It takes the memory of the frame, 115 KB on the round screen, and sleeps meanwhile:
 * _run() must not, because it is not `async`.
 */
//% async
void _begin() {
    ops.screen.begin();
}

/**
 * Run an operation of screenops.h. `list` is an array of numbers.
 */
//%
int _run(int op, TValue list, String s, String t) {
    auto numbers = asRefCollection(list);
    // malloc() can collect the garbage.
    registerGCObj(numbers);
    registerGCObj(s);
    registerGCObj(t);
    const int n = numbers->length();
    float *a = (float *)malloc(sizeof(float) * (n + 1));
    for (int i = 0; i < n; i++)
        a[i] = toFloat((TNumber)numbers->getAt(i));
    const int length = s->getUTF8Size();
    char *text = (char *)malloc(length + 1);
    memcpy(text, s->getUTF8Data(), length);
    text[length] = 0;
    const auto o = static_cast<ScreenOp>(op);
    const int result = ops.run(o, a, n, text, t->getUTF8Data());
    free(text);
    free(a);
    unregisterGCObj(t);
    unregisterGCObj(s);
    unregisterGCObj(numbers);
    if (o < ScreenOp::Decimals)
        changed();
    return result;
}

/**
 * Send the drawings to the screen now.
 */
//% async
void _show() {
    ops.screen.show();
}

/**
 * Scroll a text on the line of the middle.
 */
//% async
void _scroll(String s, int delay, int color) {
    // SteamiScreen sleeps between two images: another fiber may free the text meanwhile.
    registerGCObj(s);
    ops.screen.scroll(s->getUTF8Data(), delay < 0 ? 0 : delay > 65535 ? 65535 : delay, ScreenOps::color(color));
    unregisterGCObj(s);
}

} // namespace screen
