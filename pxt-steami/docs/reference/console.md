# Données

### @description Envoyer des textes et des nombres à l'ordinateur, et voir les nombres sous forme de courbes.

Les blocs de **Données** envoient à l'ordinateur ce que le programme mesure. Le simulateur le montre aussi : commencer par un essai sans carte.

## Tracer une courbe

Donner un nom au nombre : chaque nom a sa courbe.

```blocks
forever(function () {
    console.logValue("temperature", sensors.temperature())
    pause(500)
})
```

Lancer le programme, puis cliquer sur **Afficher données**, sous le simulateur. La courbe avance tant que le programme tourne. En haut à droite, un bouton enregistre les nombres dans un fichier, à ouvrir avec un tableur.

Pour comparer deux nombres, leur donner deux noms :

```blocks
forever(function () {
    console.logValue("x", sensors.acceleration(BoardAxis.X))
    console.logValue("y", sensors.acceleration(BoardAxis.Y))
    pause(100)
})
```

## Voir les nombres de la carte

1. [Connecter la carte](/device/usb), puis cliquer sur **Télécharger**.
2. Cliquer sur le second bouton **Afficher données**, celui de la carte.

La boucle a besoin d'une pause : dix nombres par seconde donnent une courbe régulière.

## Envoyer un texte

``||console:envoyer le texte||`` écrit une ligne, pour suivre ce que fait le programme.

```blocks
console.log("start")
```

``||console:envoyer le texte ... sans aller à la ligne||`` reste sur la même ligne : le texte suivant s'écrit à la suite.

```blocks
buttons.onEvent(BoardButton.A, ButtonEvent.Pressed, function () {
    console.write(".")
})
```

## Voir aussi

Pour tracer une courbe sur l'écran de la carte, sans ordinateur : [les widgets](/reference/screen).
