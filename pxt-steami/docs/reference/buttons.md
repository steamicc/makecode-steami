# Boutons

### @description Utiliser les boutons A, B et MENU, et le D-PAD.

La carte a sept boutons : **A**, **B**, **MENU** et les quatre directions du D-PAD, **haut**,
**bas**, **gauche** et **droite**.

## Réagir à un appui

```blocks
buttons.onEvent(BoardButton.A, ButtonEvent.Pressed, function () {
    leds.setLedRGB(AllColors.Green)
})
buttons.onEvent(BoardButton.A, ButtonEvent.Released, function () {
    leds.setLedRGBOff()
})
```

## Regarder un bouton

**est appuyé** dit ce que fait le bouton maintenant. **a été appuyé** et **a été relâché** disent ce qu'il a fait
depuis la dernière fois que le bloc l'a demandé, même si l'appui a été très court.

```blocks
forever(function () {
    if (buttons.check(BoardButton.Up, ButtonState.WasPressed)) {
        leds.toggleLed(LedColor.Red)
    }
    pause(100)
})
```

## Attendre un bouton

``||buttons:prochain bouton appuyé||`` attend aussi longtemps qu'il le faut, et donne le bouton.

``||buttons:bouton appuyé avant ... ms||`` attend pendant la durée choisie. Il donne le bouton appuyé, ou 0
si personne n'a appuyé. Seuls les appuis faits pendant l'attente comptent : pour n'en manquer aucun dans une boucle
``||loops:répéter indéfiniment||``, utiliser ``||buttons:quand le bouton||`` ou **a été appuyé**.

```blocks
if (buttons.pressedWithin(5000) == buttons.button(BoardButton.B)) {
    leds.setLedRGB(AllColors.Green)
} else {
    leds.setLedRGB(AllColors.Red)
}
```

``||buttons:nom de||`` donne le nom du bouton, pour l'écrire : « A », « MENU » ou « UP » (haut), par exemple.

```blocks
forever(function () {
    console.log(buttons.buttonName(buttons.nextPress()))
})
```
