// The screen of the simulator: SteamiScreen of arduino-steami-lib, drawing in memory. See README.md.
#include <Arduino.h>
#include <Wire.h>
#include <stdlib.h>

#include "SteamiBoard.h"
#include "SteamiMemoryBackend.h"
#include "screenops.h"

#define API extern "C" __attribute__((visibility("default")))

static SteamiMemoryBackend panel(240, 240);
static SteamiBoard board(Wire, SteamiBoardPins::steami());
static ScreenOps ops(board);

API void start() {
    board.setDisplayBackend(panel);
    ops.screen.begin();
}
API void *reserve(int size) {
    return malloc(size);
}
API void release(void *p) {
    free(p);
}
API int run(int op, const float *numbers, int count, char *s, const char *t) {
    return ops.run(static_cast<ScreenOp>(op), numbers, count, s, t);
}
API const uint16_t *pixels() {
    return panel.pixels().data();
}
