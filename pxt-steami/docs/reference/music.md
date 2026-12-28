# Son

Les blocs du buzzer de la carte. Il joue un seul son à la fois : un nouveau son coupe le précédent.

## Jouer un son

``||music:jouer ... Hz pendant ... ms||`` lance un son et le programme continue. Avec 0 ms, le son dure jusqu'au
suivant, ou jusqu'à ``||music:arrêter le son||``.

```blocks
buttons.onEvent(BoardButton.A, ButtonEvent.Pressed, function () {
    music.tone(440, 200)
})
```

## Jouer des notes

``||music:jouer la note||`` attend la fin de la note. Le tempo fixe la durée d'un temps.

```blocks
music.setTempo(100)
music.playTone(262, music.beat(BeatFraction.Whole))
music.playTone(330, music.beat(BeatFraction.Whole))
music.rest(music.beat(BeatFraction.Half))
music.playTone(392, music.beat(BeatFraction.Double))
```

## Jouer une mélodie

Dessiner huit notes, choisir un air, ou écrire les notes. Dans un texte, les lettres C, D, E, F, G, A et B
sont les notes do, ré, mi, fa, sol, la et si. Le nombre après la lettre est l'octave, celui après ``:`` est la durée
en quarts de temps, et ``R`` est un silence.

```blocks
music.playMelody("C5 B A G F E D C ", 120)
music.playTune(Tune.OdeToJoy)
music.playNotes("C4:4 E G R:2 C5:8")
```

Les trois blocs peuvent attendre la fin, jouer en arrière-plan, ou recommencer sans fin.

```blocks
music.playTune(Tune.FrereJacques, PlayMode.Loop)
buttons.onEvent(BoardButton.B, ButtonEvent.Pressed, function () {
    music.stopAllSounds()
})
```

## Choisir le volume

Le buzzer n'a pas de vrai volume : ``||music:régler le volume||`` raccourcit ses impulsions. Un volume faible change aussi
le timbre du son.

```blocks
music.setVolume(20)
music.tone(1000, 500)
```
