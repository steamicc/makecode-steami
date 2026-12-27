# The pictures in the blocks of the screen

The blocks of the widgets show what they draw. `generate.mjs` draws each widget with the screen of the simulator, which is the code of the board, and writes `pxt-steami/libs/core/pictures.jres`. It also draws the places of "show text", in `ScreenPlace` (`pxt-steami/libs/core/screen.ts`).

Run it again after `tools/screen-simulator/build.sh`, when the library draws the widgets another way:

```sh
node tools/block-pictures/generate.mjs
```

A block shows a picture with `` `pictures.gauge` `` in its text. The translations must have it too.
