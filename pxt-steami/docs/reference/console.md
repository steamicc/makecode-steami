# Data

### @description Send texts and numbers to the computer, and see the numbers as graphs.

The blocks of **Data** send what the program measures to the computer. The simulator shows it too: try it without a board first.

## Draw a graph

Give a name to the number: each name has its own graph.

```blocks
forever(function () {
    console.logValue("temperature", sensors.temperature())
    pause(500)
})
```

Start the program, then click **Show data** under the simulator. The graph goes on while the program runs. The button at the top right saves the numbers in a file, to open it with a spreadsheet.

To compare two numbers, give them two names:

```blocks
forever(function () {
    console.logValue("x", sensors.acceleration(BoardAxis.X))
    console.logValue("y", sensors.acceleration(BoardAxis.Y))
    pause(100)
})
```

## See the numbers of the board

1. [Connect the board](/device/usb#webusb), then click **Download**.
2. Click **Show data Device**.

A pause in the loop is needed: ten numbers per second make a smooth graph.

## Send a text

``||console:send text||`` writes a line, to follow what the program does.

```blocks
console.log("start")
```

``||console:send text without a new line||`` stays on the same line: the next text follows it.

```blocks
buttons.onEvent(BoardButton.A, ButtonEvent.Pressed, function () {
    console.write(".")
})
```

## See also

To draw a graph on the screen of the board, without a computer: [the widgets](/reference/screen).
