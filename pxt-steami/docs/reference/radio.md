# Radio

### @description Send messages between boards, without a cable.

Boards talk to each other through the air, up to about ten metres.
A STeaMi programmed in MicroPython or in Arduino understands the same messages.
In the simulator, a line under the board plays another board: type `Hello`, `12` or `x=12`, then press the button.

## Messages

All the boards of the same group receive a message. Give each team its own number, from 0 to 255.

```blocks
radio.setGroup(1)
buttons.onEvent(BoardButton.A, ButtonEvent.Pressed, function () {
    radio.sendText("Hello")
})
radio.onReceivedText(function (receivedText) {
    screen.clear()
    screen.title(receivedText)
})
```

Sending takes about half a second, and the board hears nothing meanwhile: leave a pause between two messages.

A number travels alone or with its name. A board can send the temperature of another room:

```blocks
radio.setGroup(1)
forever(function () {
    radio.sendValue("temp", sensors.temperature())
    pause(5000)
})
```

```blocks
radio.setGroup(1)
radio.onReceivedValue(function (name, value) {
    if (name == "temp") {
        screen.gauge(value, 0, 40)
    }
})
```

A text can have a name too, for a question and its answer: ``||radio:radio send text question = ...||``.

## Announcements

An announcement repeats all the time, and the boards nearby read the last one.
Use it for a value that changes often: nobody waits, and the program does not stop.

```blocks
forever(function () {
    radio.announceNumber(sensors.soundLevel())
    pause(200)
})
```

``||radio:announce Door = 1||`` announces under a name that you choose: another board reads it with ``||radio:number announced by Door||``.

## Boards nearby

``||radio:signal of||`` measures the strength of another board: about -40 dBm very near, -90 dBm far away.
Use it to play hot and cold. ``||radio:name of this board on the radio||`` gives the name to look for.

```blocks
forever(function () {
    screen.gauge(radio.signal("STeaMi-51A0"), -100, -30)
    pause(300)
})
```
