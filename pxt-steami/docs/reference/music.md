# Sound

The blocks of the buzzer of the board. It plays one sound at a time: a new one silences the last one.

## Play a sound

``||music:play Hz for ms||`` starts a sound and the program goes on. With 0 ms, it plays until the next
sound, or until ``||music:stop the sound||``.

```blocks
buttons.onEvent(BoardButton.A, ButtonEvent.Pressed, function () {
    music.tone(440, 200)
})
```

## Play notes

``||music:play note||`` waits for the end of the note. The tempo says how long a beat lasts.

```blocks
music.setTempo(100)
music.playTone(262, music.beat(BeatFraction.Whole))
music.playTone(330, music.beat(BeatFraction.Whole))
music.rest(music.beat(BeatFraction.Half))
music.playTone(392, music.beat(BeatFraction.Double))
```

## Play a melody

Draw eight notes, choose a tune, or write the notes. In a text, the number after the letter is the octave,
the one after ``:`` is the length in quarters of a beat, and ``R`` is a silence.

```blocks
music.playMelody("C5 B A G F E D C ", 120)
music.playTune(Tune.OdeToJoy)
music.playNotes("C4:4 E G R:2 C5:8")
```

The three blocks can wait for the end, play in the background, or start again without end.

```blocks
music.playTune(Tune.FrereJacques, PlayMode.Loop)
buttons.onEvent(BoardButton.B, ButtonEvent.Pressed, function () {
    music.stopAllSounds()
})
```

## Choose the volume

The buzzer has no real volume: ``||music:set volume||`` shortens its pulses. A low volume also changes
the tone of the sound.

```blocks
music.setVolume(20)
music.tone(1000, 500)
```
