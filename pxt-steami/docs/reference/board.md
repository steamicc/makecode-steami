# Pads, USB file and board

## The pads

The board has four pads for crocodile clips: P24, P25, P28 and P29.
In the simulator, a button under the board connects each pad to GND.

Hold a clip on GND in one hand, and touch the pad with another clip on it: the board counts the touches.

```blocks
let touches = 0
pads.onTouched(BoardPad.P24, function () {
    touches += 1
    screen.clear()
    screen.value(touches, "")
})
```

A pad connects to GND when the program writes 0, and lets go when it writes 1.
To light a LED, connect 3V3, a 330 Ω resistor, the LED and the pad, in this order.
A pad takes 25 mA at most: never connect it straight to 3V3.

```blocks
forever(function () {
    pads.write(BoardPad.P25, 0)
    pause(500)
    pads.write(BoardPad.P25, 1)
    pause(500)
})
```

## The file of the USB drive

The board keeps a file in its memory. A computer shows it in the STeaMi drive, and a spreadsheet opens it.
This program measures the temperature every minute, even far from the computer.

```blocks
usbFile.setName("TEMP", "CSV")
if (usbFile.isEmpty()) {
    usbFile.writeLine("temperature")
}
forever(function () {
    usbFile.writeLine("" + sensors.temperature())
    pause(60000)
})
```

The computer reads the file when it finds the board: unplug the board, then plug it in again to see the new lines.
The file stays after a new program. ``||usbFile:erase the USB file||`` empties it.

## The board

``||steami:board has||`` helps a program that runs on every release: a V1c has no light sensor.

```blocks
if (steami.has(BoardFunction.Light)) {
    screen.value(sensors.light(), "")
} else {
    screen.text(steami.release(), ScreenPlace.Center)
}
```

``||steami:set the board name||`` keeps a name in the board, to know the boards of a class one from another.
It stays after a new program.
