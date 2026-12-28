# Écran

### @description Écrire, afficher des valeurs et dessiner sur l'écran de la carte.

Les dessins apparaissent d'eux-mêmes quand le programme fait une pause : tout dessiner, et l'écran change en une seule fois.
Les mêmes blocs marchent sur l'écran rond en couleur et sur l'ancien écran gris.

## Afficher une mesure

```blocks
screen.clear()
screen.title("OVEN")
screen.value(180, "°C")
screen.gauge(180, 0, 250)
```

## Afficher un visage

```blocks
screen.face(ScreenFace.Happy)
pause(2000)
screen.clear()
screen.face(ScreenFace.Heart, ScreenSize.Small, 0xff0000)
screen.title("STeaMi")
```

Un petit visage laisse de la place pour des textes. Effacer l'écran entre deux visages : le nouveau se dessine par-dessus l'ancien.

Pour garder un visage dans une variable, ou le donner à une fonction :

```blocks
let mood = screen.faceValue(ScreenFace.Sad)
if (sensors.temperature() > 20) {
    mood = screen.faceValue(ScreenFace.Happy)
}
screen.showFace(mood)
```

## Utiliser les widgets

Un widget est un dessin tout prêt pour l'écran rond. Plusieurs widgets vont ensemble : une valeur se place bien dans une jauge.

* **valeur** : un nombre, avec son unité et son nom
* **jauge** : un cadran autour de l'écran
* **barre** : un niveau sous le centre
* **graphique** : une courbe
* **menu** : une liste avec une ligne sélectionnée
* **boussole** et **horloge** : un cadran avec ses aiguilles

Ce programme trace la courbe des dernières mesures :

```blocks
forever(function () {
    screen.clear()
    screen.addToGraph(Math.randomRange(20, 80), 0, 100)
    pause(500)
})
```

## Choisir dans un menu

```blocks
let choice = 0
buttons.onEvent(BoardButton.Down, ButtonEvent.Pressed, function () {
    choice += 1
    screen.clear()
    screen.menu(["Red", "Green", "Blue"], choice)
})
```

## Dessiner des formes

Les points se placent sur une grille de 128 sur 128, la même sur toutes les cartes : 0, 0 est le coin en haut à gauche et
64, 64 le centre. Les coins sont en dehors d'un écran rond. Appuyer sur **+** au bout d'un bloc pour compter en pixels.

```blocks
screen.circle(ScreenShape.Outline, 64, 64, 50, 0x00ffff)
screen.rectangle(ScreenShape.Filled, 44, 54, 40, 20, 0xff0000)
```
