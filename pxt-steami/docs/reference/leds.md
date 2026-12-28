# LED

### @description Allumer la LED de la carte et choisir sa couleur.

La carte a une LED qui réunit trois lumières : rouge, verte et bleue. Les mélanger donne d'autres couleurs.

## Choisir une couleur

```blocks
leds.setLedRGB(AllColors.Yellow)
pause(1000)
leds.setLedRGBOff()
```

## Utiliser une lumière à la fois

``||leds:mettre la LED||`` change une lumière et laisse les deux autres comme elles sont. Ici, le rouge puis le vert
donnent du jaune.

```blocks
leds.setLed(LedColor.Red, true)
pause(1000)
leds.setLed(LedColor.Green, true)
```

## Donner une lumière à une fonction

``||leds:lumière||`` désigne une lumière, à garder dans une variable ou à donner à une fonction :

```blocks
function blink (light: number) {
    leds.setLight(light, true)
    pause(200)
    leds.setLight(light, false)
    pause(200)
}
blink(leds.light(LedColor.Red))
blink(leds.light(LedColor.Green))
```

## Clignoter

``||leds:inverser l'état de la LED||`` allume la lumière si elle est éteinte, et l'éteint si elle est allumée.

```blocks
forever(function () {
    leds.toggleLed(LedColor.Blue)
    pause(500)
})
```
