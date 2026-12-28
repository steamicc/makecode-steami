# Sensors

The sensors of the board. A block starts its sensor by itself, the first time that the program uses it.
In the simulator, a slider appears under the board for each sensor of the program.

## Measure the air

```blocks
forever(function () {
    screen.clear()
    screen.title("AIR")
    screen.value(sensors.temperature(), "°C")
    pause(1000)
})
```

The board warms its own sensor: it shows a few degrees more than the air of the room.

## Measure a distance

``||sensors:distance||`` gives -1 when the sensor sees nothing.

```blocks
forever(function () {
    if (sensors.isNear(100)) {
        music.tone(1000, 100)
    }
    pause(200)
})
```

## React to a limit

The code runs when the measurement goes over the limit, and also at the start when it is already over it.
It runs once: the measurement must come back a little behind the limit before it runs again.

```blocks
sensors.onCrossing(Measure.Temperature, Crossing.Above, 30, function () {
    leds.setLedRGB(AllColors.Red)
})
sensors.onCrossing(Measure.Temperature, Crossing.Below, 28, function () {
    leds.setLedRGBOff()
})
```

When the distance sensor sees nothing, the distance is above every limit.

## React to a movement

```blocks
sensors.onMove(BoardMove.Shaken, function () {
    leds.setLedRGB(AllColors.Red)
})
sensors.onMove(BoardMove.ScreenDown, function () {
    leds.setLedRGBOff()
})
```

## Know the position

``||sensors:position||`` tells how the board lies. Compare it with one position, or show its name:

```blocks
forever(function () {
    if (sensors.position() == sensors.positionValue(BoardPosition.ScreenDown)) {
        music.tone(1000, 100)
    }
    console.log(sensors.positionName(sensors.position()))
    pause(500)
})
```

## Find the north

Calibrate the compass first: turn the board in every direction until the end. Then hold it flat, far from
magnets and iron.

```blocks
sensors.calibrateCompass(12)
forever(function () {
    screen.clear()
    screen.compass(sensors.heading())
    pause(100)
})
```

## Listen to the sound

The level is an estimate in decibels: the microphone is not calibrated. About 40 dB is a quiet room, and
60 dB someone who speaks.

```blocks
sensors.onLoudSound(70, function () {
    leds.setLedRGB(AllColors.Red)
    pause(200)
    leds.setLedRGBOff()
})
```

``||sensors:sound frequency||`` finds the strongest note, of a flute or of a whistle for example.

```blocks
forever(function () {
    screen.clear()
    screen.value(sensors.soundFrequency(), "Hz")
    pause(200)
})
```

## Read the battery

```blocks
screen.gauge(sensors.battery(BatteryValue.Charge), 0, 100)
```

## Light, color and gesture

These sensors are on the V1a and V1b boards. A V1c board does not have them: their blocks give 0, and
``||sensors:ready||`` is false.

```blocks
if (sensors.isReady(BoardSensor.Light)) {
    screen.value(sensors.light())
}
```
