# Pins

### @description Use the pins of the edge connector.

The edge connector of the board has pins for the sensors, LEDs, servos and buzzers that you connect.
In the simulator, each pin of the program has a line under the board: move its slider to change what the pin reads.

A pin gives and accepts 3.3 V at most: never connect it to 5 V.
P5 and P11 are also the buttons A and B, and P19 and P20 the connector for I2C modules.

## Read 0 or 1

A push button connects P0 to GND.
The resistor inside the board keeps the pin at 1 while nobody presses.

```blocks
edge.setPull(EdgePin.P0, EdgePull.Up)
let presses = 0
edge.onLevel(EdgePin.P0, EdgeLevel.Low, function () {
    presses += 1
    screen.clear()
    screen.value(presses, "")
})
```

## Write 0 or 1

Connect P0, a 330 Ω resistor, a LED and GND, in this order: the LED blinks.

```blocks
forever(function () {
    edge.write(EdgePin.P0, 1)
    pause(500)
    edge.write(EdgePin.P0, 0)
    pause(500)
})
```

## Measure a voltage

P0, P1, P2, P3, P4 and P10 measure a voltage, from 0 (0 V) to 1023 (3.3 V).
Connect a potentiometer to 3V3, P0 and GND.

```blocks
forever(function () {
    screen.gauge(edge.readAnalog(EdgeAnalogPin.P0), 0, 1023)
    pause(100)
})
```

## Dim a LED

P7, P10 and P11 give fast pulses: the longer they last, the brighter the LED.

```blocks
forever(function () {
    for (let i = 0; i <= 20; i++) {
        edge.writeAnalog(EdgePwmPin.P10, i * 50)
        pause(50)
    }
})
```

## Turn a servo

Connect the orange or white wire to P10, the brown or black one to GND.
A small servo works with 3V3 on its red wire. A bigger one needs its own battery, with its GND connected to the one of the board.

```blocks
buttons.onEvent(BoardButton.A, ButtonEvent.Pressed, function () {
    edge.servo(EdgePwmPin.P10, 0)
})
buttons.onEvent(BoardButton.B, ButtonEvent.Pressed, function () {
    edge.servo(EdgePwmPin.P10, 180)
})
```

P7 and P11 share a clock with the buzzer of the board: a sound disturbs their servo. Choose P10 first.

## Play a note on a buzzer

```blocks
edge.playTone(EdgePwmPin.P10, 440, 500)
```
