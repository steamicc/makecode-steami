# Pastilles, fichier USB et carte

## Les pastilles

La carte a quatre pastilles pour des pinces crocodile : P24, P25, P28 et P29.
Dans le simulateur, un bouton sous la carte relie chaque pastille à GND.

Accrocher une pince d'un fil crocodile à GND, puis toucher la pastille avec l'autre pince : la carte compte les contacts.

```blocks
let touches = 0
pads.onTouched(BoardPad.P24, function () {
    touches += 1
    screen.clear()
    screen.value(touches, "")
})
```

Une pastille est reliée à GND quand le programme écrit 0, et relâchée quand il écrit 1.
Pour allumer une LED, relier dans cet ordre 3V3, une résistance de 330 Ω, la LED et la pastille.
Une pastille supporte 25 mA au plus : ne jamais la relier directement à 3V3.

```blocks
forever(function () {
    pads.write(BoardPad.P25, 0)
    pause(500)
    pads.write(BoardPad.P25, 1)
    pause(500)
})
```

## Le fichier du lecteur USB

La carte garde un fichier dans sa mémoire. L'ordinateur le montre dans le lecteur STeaMi, et un tableur l'ouvre.
Ce programme mesure la température toutes les minutes, même loin de l'ordinateur.

```blocks
usbFile.setName("TEMP", "CSV")
if (usbFile.isEmpty()) {
    usbFile.writeLine("temperature")
}
forever(function () {
    usbFile.writeLine("" + sensors.temperature())
    pause(60000)
})
```

L'ordinateur lit le fichier au moment où il trouve la carte : la débrancher, puis la rebrancher pour voir les nouvelles lignes.
Le fichier reste après un nouveau programme. ``||usbFile:effacer le contenu du fichier USB||`` le vide.

## La carte

``||steami:la carte a la fonction||`` aide à écrire un programme qui marche sur toutes les versions : une V1c n'a pas de capteur de lumière.

```blocks
if (steami.has(BoardFunction.Light)) {
    screen.value(sensors.light(), "")
} else {
    screen.text(steami.release(), ScreenPlace.Center)
}
```

``||steami:nommer la carte||`` enregistre un nom dans la carte, pour reconnaître les cartes d'une classe.
Il reste après un nouveau programme.
