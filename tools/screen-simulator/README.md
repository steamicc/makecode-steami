# The screen of the simulator

The simulator does not imitate the drawings of the screen: it runs the code of the board,
`SteamiScreen` of [arduino-steami-lib](https://github.com/steamicc/arduino-steami-lib), compiled to
WebAssembly with the `SteamiMemoryBackend` of its tests. `pxt-steami/libs/core/screenops.h` has all the
drawings of the blocks and is compiled in both.

Run `tools/screen-simulator/build.sh` after a change of `screenops.h`, of `screen.cpp`, or of the version of
the library in `pxt-steami/libs/core/pxt.json`, and commit the result. The CI checks it with
`.github/scripts/check-screen-simulator.sh`.
