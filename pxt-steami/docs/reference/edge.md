# Broches

### @description Utiliser les broches du connecteur de la carte.

Le connecteur de la carte a des broches pour les capteurs, les LED, les servos et les buzzers à brancher.
Dans le simulateur, chaque broche du programme a une ligne sous la carte : déplacer son curseur change ce que lit la broche.

Une broche donne et accepte 3,3 V au plus : ne jamais la relier à 5 V.
P5 et P11 sont aussi les boutons A et B, et P19 et P20 le connecteur des modules I2C.

## Lire 0 ou 1

Un bouton-poussoir relie P0 à GND.
La résistance de tirage, dans la carte, garde la broche à 1 tant que personne n'appuie.

```blocks
edge.setPull(EdgePin.P0, EdgePull.Up)
let presses = 0
edge.onLevel(EdgePin.P0, EdgeLevel.Low, function () {
    presses += 1
    screen.clear()
    screen.value(presses, "")
})
```

## Écrire 0 ou 1

Relier dans cet ordre P0, une résistance de 330 Ω, une LED et GND : la LED clignote.

```blocks
forever(function () {
    edge.write(EdgePin.P0, 1)
    pause(500)
    edge.write(EdgePin.P0, 0)
    pause(500)
})
```

## Mesurer une tension

P0, P1, P2, P3, P4 et P10 mesurent une tension, de 0 (0 V) à 1023 (3,3 V).
Relier un potentiomètre à 3V3, P0 et GND.

```blocks
forever(function () {
    screen.gauge(edge.readAnalog(EdgeAnalogPin.P0), 0, 1023)
    pause(100)
})
```

## Faire varier la lumière d'une LED

P7, P10 et P11 donnent des impulsions rapides : plus elles durent, plus la LED éclaire.

```blocks
forever(function () {
    for (let i = 0; i <= 20; i++) {
        edge.writeAnalog(EdgePwmPin.P10, i * 50)
        pause(50)
    }
})
```

## Tourner un servo

Relier le fil orange ou blanc à P10, et le fil marron ou noir à GND.
Un petit servo marche avec son fil rouge sur 3V3. Un plus gros a besoin de sa propre alimentation, dont le GND est relié à celui de la carte.

```blocks
buttons.onEvent(BoardButton.A, ButtonEvent.Pressed, function () {
    edge.servo(EdgePwmPin.P10, 0)
})
buttons.onEvent(BoardButton.B, ButtonEvent.Pressed, function () {
    edge.servo(EdgePwmPin.P10, 180)
})
```

P7 et P11 partagent une horloge avec le buzzer de la carte : un son dérange leur servo. Choisir d'abord P10.

## Jouer une note sur un buzzer

```blocks
edge.playTone(EdgePwmPin.P10, 440, 500)
```
