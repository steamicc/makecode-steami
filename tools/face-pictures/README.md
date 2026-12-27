# The pictures of the faces

The block "show face" shows the face itself, not its name. The pictures are in `ScreenFace` (`pxt-steami/libs/core/screen.ts`), made from the shapes that the library draws on the board. Make them again when the faces of the library change:

```sh
tools/face-pictures/generate.py <folder of arduino-steami-lib>
```

The names stay: a screen reader reads them, and the JavaScript editor uses them.
