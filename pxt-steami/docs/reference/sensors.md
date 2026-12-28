# Capteurs

Les capteurs de la carte. Un bloc démarre lui-même son capteur, la première fois que le programme l'utilise.
Dans le simulateur, un curseur apparaît sous la carte pour chaque capteur du programme.

## Mesurer l'air

```blocks
forever(function () {
    screen.clear()
    screen.title("AIR")
    screen.value(sensors.temperature(), "°C")
    pause(1000)
})
```

La carte chauffe son propre capteur : il indique quelques degrés de plus que l'air de la pièce.

## Mesurer une distance

``||sensors:distance||`` donne -1 quand le capteur ne voit rien.

```blocks
forever(function () {
    if (sensors.isNear(100)) {
        music.tone(1000, 100)
    }
    pause(200)
})
```

## Réagir à un seuil

Les blocs s'exécutent quand la mesure dépasse le seuil, et aussi au démarrage si elle le dépasse déjà.
Ils s'exécutent une seule fois : la mesure doit revenir un peu en deçà du seuil avant qu'ils recommencent.

```blocks
sensors.onCrossing(Measure.Temperature, Crossing.Above, 30, function () {
    leds.setLedRGB(AllColors.Red)
})
sensors.onCrossing(Measure.Temperature, Crossing.Below, 28, function () {
    leds.setLedRGBOff()
})
```

Quand le capteur de distance ne voit rien, la distance dépasse tous les seuils.

## Réagir à un mouvement

```blocks
sensors.onMove(BoardMove.Shaken, function () {
    leds.setLedRGB(AllColors.Red)
})
sensors.onMove(BoardMove.ScreenDown, function () {
    leds.setLedRGBOff()
})
```

## Connaître la position

``||sensors:position de la carte||`` dit comment la carte est posée. La comparer à une position, ou afficher son nom :

```blocks
forever(function () {
    if (sensors.position() == sensors.positionValue(BoardPosition.ScreenDown)) {
        music.tone(1000, 100)
    }
    console.log(sensors.positionName(sensors.position()))
    pause(500)
})
```

## Trouver le nord

Étalonner d'abord la boussole : tourner la carte dans tous les sens jusqu'à la fin. La tenir ensuite à plat, loin des
aimants et du fer.

```blocks
sensors.calibrateCompass(12)
forever(function () {
    screen.clear()
    screen.compass(sensors.heading())
    pause(100)
})
```

## Écouter le son

Le niveau est une estimation en décibels : le microphone n'est pas étalonné. Une pièce calme fait environ 40 dB, et
une personne qui parle 60 dB.

```blocks
sensors.onLoudSound(70, function () {
    leds.setLedRGB(AllColors.Red)
    pause(200)
    leds.setLedRGBOff()
})
```

``||sensors:fréquence du son||`` trouve la note la plus forte, celle d'une flûte ou d'un sifflet par exemple.

```blocks
forever(function () {
    screen.clear()
    screen.value(sensors.soundFrequency(), "Hz")
    pause(200)
})
```

## Lire la batterie

```blocks
screen.gauge(sensors.battery(BatteryValue.Charge), 0, 100)
```

## Lumière, couleur et geste

Ces capteurs sont sur les cartes V1a et V1b. Une carte V1c ne les a pas : leurs blocs donnent 0, et
``||sensors:prêt||`` est faux.

```blocks
if (sensors.isReady(BoardSensor.Light)) {
    screen.value(sensors.light())
}
```
