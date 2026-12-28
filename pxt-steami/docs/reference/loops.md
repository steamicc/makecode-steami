# Loops and time

### @description Repeat code at a regular pace, wait for a condition, measure a time.

## Repeat at a regular pace

``||loops:every||`` starts its code again at each interval, even when the code itself takes some time.
The rest of the program goes on.
Like ``||loops:forever||``, it begins when ``||loops:on start||`` is finished.

```blocks
let seconds = 0
loops.everyInterval(1000, function () {
    screen.clear()
    screen.value(seconds, "s")
    seconds += 1
})
```

## Wait for a condition

The program stops at ``||loops:pause until||`` as long as the condition is false.

```blocks
pauseUntil(() => sensors.isNear(100))
music.tone(1000, 100)
```

## Measure a time

The stopwatch counts in seconds. Start it again as often as you want.

```blocks
loops.startStopwatch()
pauseUntil(() => sensors.isShaken())
screen.value(loops.stopwatch(), "s")
```

``||loops:time since the start||`` never goes back to 0: it is the time since the board started, in
milliseconds.
