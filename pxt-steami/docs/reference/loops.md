# Boucles et temps

### @description Répéter à un rythme régulier, attendre une condition, mesurer une durée.

## Répéter à un rythme régulier

``||loops:toutes les ... ms||`` relance ses blocs à chaque intervalle, même quand ils prennent eux-mêmes du temps.
Le reste du programme continue.
Comme ``||loops:répéter indéfiniment||``, il commence quand ``||loops:au démarrage||`` est terminé.

```blocks
let seconds = 0
loops.everyInterval(1000, function () {
    screen.clear()
    screen.value(seconds, "s")
    seconds += 1
})
```

## Attendre une condition

Le programme s'arrête sur ``||loops:pause jusqu'à||`` tant que la condition est fausse.

```blocks
pauseUntil(() => sensors.isNear(100))
music.tone(1000, 100)
```

### ~ hint

#### Une attente sans fin

``||loops:toutes les ... ms||`` et ``||loops:répéter indéfiniment||`` commencent quand ``||loops:au démarrage||`` est terminé. Dans
``||loops:au démarrage||``, ne pas attendre une valeur que l'un d'eux doit changer : le programme attendrait sans fin.

### ~

Placer plutôt l'attente dans ``||loops:répéter indéfiniment||``. Ici, le compteur avance, et la carte joue une note chaque fois
qu'il arrive à 5 :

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

## Mesurer une durée

Le chronomètre compte en secondes. Il se redémarre aussi souvent qu'il le faut.

```blocks
loops.startStopwatch()
pauseUntil(() => sensors.isShaken())
screen.value(loops.stopwatch(), "s")
```

``||loops:temps depuis le démarrage||`` ne revient jamais à 0 : c'est le temps écoulé depuis le démarrage de la carte, en
millisecondes.
