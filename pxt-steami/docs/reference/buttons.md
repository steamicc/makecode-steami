# Buttons

### @description Use the buttons A, B and MENU and the D-PAD.

The board has seven buttons: **A**, **B**, **MENU** and the four directions of the D-PAD, **up**,
**down**, **left** and **right**.

## Run code when a button is pressed

```blocks
buttons.onEvent(BoardButton.A, ButtonEvent.Pressed, function () {
    leds.setLedRGB(AllColors.Green)
})
buttons.onEvent(BoardButton.A, ButtonEvent.Released, function () {
    leds.setLedRGBOff()
})
```

## Look at a button

**is pressed** tells what the button does now. **was pressed** and **was released** tell what it did
since the last time the block asked, even if the press was very short.

```blocks
forever(function () {
    if (buttons.check(BoardButton.Up, ButtonState.WasPressed)) {
        leds.toggleLed(LedColor.Red)
    }
    pause(100)
})
```

## Wait for a button

``||buttons:next button pressed||`` waits as long as needed, and gives the button.

``||buttons:button pressed within||`` waits for the time you choose. It gives the button that was
pressed, or 0 when nobody pressed. Only the presses made during the wait count: to miss none in a
``||loops:forever||`` loop, use ``||buttons:on button||`` or ``was pressed``.

```blocks
if (buttons.pressedWithin(5000) == buttons.button(BoardButton.B)) {
    leds.setLedRGB(AllColors.Green)
} else {
    leds.setLedRGB(AllColors.Red)
}
```

``||buttons:name of||`` gives the name of the button, to write it: "A", "MENU" or "UP", for example.

```blocks
forever(function () {
    console.log(buttons.buttonName(buttons.nextPress()))
})
```
