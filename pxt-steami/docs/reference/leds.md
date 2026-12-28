# LED

### @description Turn on the LED of the board and choose its colour.

The board has one LED with three lights inside: red, green and blue. Mix them to get other colours.

## Choose a colour

```blocks
leds.setLedRGB(AllColors.Yellow)
pause(1000)
leds.setLedRGBOff()
```

## Use one light at a time

``||leds:turn the LED||`` changes one light and leaves the two others as they are. Here, red then green
make yellow.

```blocks
leds.setLed(LedColor.Red, true)
pause(1000)
leds.setLed(LedColor.Green, true)
```

## Give a light to a function

``||leds:light||`` is a light to keep in a variable, or to give to a function:

```blocks
function blink (light: number) {
    leds.setLight(light, true)
    pause(200)
    leds.setLight(light, false)
    pause(200)
}
blink(leds.light(LedColor.Red))
blink(leds.light(LedColor.Green))
```

## Blink

``||leds:toggle the LED||`` turns the light on if it is off, and off if it is on.

```blocks
forever(function () {
    leds.toggleLed(LedColor.Blue)
    pause(500)
})
```
