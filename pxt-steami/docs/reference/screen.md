# Screen

### @description Write, show values and draw on the screen of the board.

The drawings show by themselves when the program pauses: draw everything, and the screen changes once.
The same blocks work on the round color screen and on the older gray one.

## Show a measurement

```blocks
screen.clear()
screen.title("OVEN")
screen.value(180, "°C")
screen.gauge(180, 0, 250)
```

## Show a face, then your own drawing

```blocks
screen.face(ScreenFace.Happy)
pause(2000)
screen.clear()
screen.setDrawingStyle(ScreenSize.Small, 0xff0000)
screen.drawing(`
    . # # . . # # .
    # # # # # # # #
    # # # # # # # #
    # # # # # # # #
    . # # # # # # .
    . . # # # # . .
    . . . # # . . .
    . . . . . . . .
    `)
```

``||screen:show next drawings||`` chooses the size and the color of your drawings. A small one leaves
room for texts.

## Choose in a menu

```blocks
let choice = 0
buttons.onEvent(BoardButton.Down, ButtonEvent.Pressed, function () {
    choice += 1
    screen.clear()
    screen.menu(["Red", "Green", "Blue"], choice)
})
```

## Draw shapes

Points are placed on a grid of 128 by 128, the same on every board: 0, 0 is the top left corner and
64, 64 the center. The corners are outside of a round screen. Press **+** on a block to count in pixels.

```blocks
screen.circle(ScreenShape.Outline, 64, 64, 50, 0x00ffff)
screen.rectangle(ScreenShape.Filled, 44, 54, 40, 20, 0xff0000)
```
