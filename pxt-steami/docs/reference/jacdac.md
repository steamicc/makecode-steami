# Modules Jacdac

### @description Utiliser un module Jacdac, savoir s'il est branché et comprendre la valeur NaN.

Un module Jacdac se branche à la carte avec un câble. Ses blocs viennent d'une extension : ouvrir **Extensions**, puis choisir le module.

## Un module manque #missing

Le programme attend chaque module trois secondes. S'il ne le trouve pas, il continue sans lui et le dit :

* sous la carte du simulateur, une ligne **Module absent** donne le nom du module, comme sur son bloc. Elle disparaît quand le module est branché ;
* dans **Afficher données**, une ligne donne aussi son nom, par exemple `Module Jacdac « capteur de lumière 1 » absent`. Pour la vraie carte, [connectée à l'éditeur](/device/usb), utiliser le bouton **Afficher données** de la carte.

Un module débranché pendant le programme est signalé de la même façon, quelques secondes plus tard.

Vérifier alors le câble. Si le programme utilise ``||modules:capteur de lumière 2||``, il faut deux capteurs de lumière : avec un seul, choisir ``||modules:capteur de lumière 1||`` dans le bloc.

## La valeur NaN #nan

`NaN` veut dire « pas un nombre ». Un capteur absent n'a rien mesuré : son bloc donne `NaN`, et un calcul avec `NaN` donne encore `NaN`.

Un module qui agit, comme une LED ou un servo, ne donne pas de valeur : s'il est absent, il ne se passe rien.

## Savoir si un module est branché #connected

Le bloc ``||modules:le capteur de lumière 1 est connecté||`` donne vrai ou faux. Le programme peut ainsi mesurer seulement quand le capteur est là :

```blocks
forever(function () {
    if (modules.lightLevel1.isConnected()) {
        console.logValue("light", modules.lightLevel1.lightLevel())
    } else {
        console.log("no sensor")
    }
    pause(1000)
})
```

Le bloc ``||modules:quand le capteur de lumière 1 est déconnecté||`` lance des blocs dès que le module est débranché.

```package
jacdac-light-level
```
