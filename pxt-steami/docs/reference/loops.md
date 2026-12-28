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

### ~ hint

#### A wait that never ends

``||loops:every||`` and ``||loops:forever||`` begin when ``||loops:on start||`` is finished. So, in
``||loops:on start||``, do not wait for something that one of them changes: the program would wait forever.

### ~

Put the wait in ``||loops:forever||`` instead. Here, the counter moves, and the board plays a note each time
it reaches 5:

```blocks
let seconds = 0
loops.everyInterval(1000, function () {
    seconds += 1
})
forever(function () {
    pauseUntil(() => seconds >= 5)
    music.tone(1000, 100)
    seconds = 0
})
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
