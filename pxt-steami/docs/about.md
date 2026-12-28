# À propos

### @description Programmer la carte STeaMi avec des blocs, en JavaScript ou en Python, dans le navigateur.

**MakeCode pour la STeaMi** sert à programmer la [carte STeaMi](https://steami.cc/) dans le navigateur, sans rien installer. Un programme s'assemble avec des blocs, ou s'écrit en JavaScript ou en Python : l'éditeur passe de l'un à l'autre.

Celui-ci fait clignoter la LED bleue :

```blocks
forever(function () {
    leds.toggleLed(LedColor.Blue)
    pause(500)
})
```

## Commencer

1. Ouvrir l'[éditeur](https://makecode.steami.cc/) et créer un projet, ou choisir un des [exemples](/projects).
2. Essayer le programme sur la carte simulée, à gauche. Aucune carte n'est nécessaire pour cela.
3. Brancher la carte avec un câble USB et cliquer sur **Télécharger**.

Avec Chrome ou Edge, l'éditeur écrit le programme directement sur la carte. Avec un autre navigateur, il donne un fichier, à copier sur le lecteur **STeaMi**.

Le programme remplace celui qui est sur la carte, et MicroPython s'il y est installé. Le wiki explique comment [y revenir](https://wiki.steami.cc/docs/software/blocs/demarrer/makecode/).

## La carte

La carte STeaMi réunit sur un même support :

* un écran rond en couleur, de 240 × 240 points ;
* des boutons, une LED de couleur, un buzzer et un microphone ;
* des capteurs : température, humidité, pression, distance, mouvement et champ magnétique ;
* une liaison radio, pour échanger des messages entre cartes ;
* des connecteurs pour ajouter d'autres modules, dont les modules Jacdac.

Cette description est celle de la version V1c. Le wiki décrit [le matériel](https://wiki.steami.cc/docs/hardware/) de toutes les versions.

## Aller plus loin

* **Mesurer** : l'éditeur trace la [courbe](https://wiki.steami.cc/docs/software/blocs/outils/makecode/donnees/) des valeurs que le programme envoie.
* **Brancher des modules Jacdac** : une [extension](https://wiki.steami.cc/docs/software/blocs/outils/makecode/extensions/) ajoute les blocs de chaque module. Les modules branchés sur la carte apparaissent dans l'éditeur.
* **Partager** : le bouton **Partager** donne un lien court vers une copie chiffrée du projet. La page [Partage et données](https://makecode.steami.cc/partage-et-donnees.html) dit ce qui est envoyé et combien de temps la copie est gardée.

## Trouver de l'aide

* Le [guide de MakeCode](https://wiki.steami.cc/docs/software/blocs/outils/makecode/) sur le wiki, et sa page de [dépannage](https://wiki.steami.cc/docs/software/blocs/outils/makecode/depannage/).
* L'[aide des blocs](/reference) : par exemple la [LED](/reference/leds), l'[écran](/reference/screen) ou les [capteurs](/reference/sensors).
* Pour une question : [contact@steami.cc](mailto:contact@steami.cc).

## Un éditeur libre

Le code de cet éditeur est [libre](https://github.com/steamicc/makecode-steami) : les erreurs s'y signalent et les contributions sont bienvenues. Il est construit avec [Microsoft MakeCode](https://makecode.com/), et ses programmes s'appuient sur [CODAL](https://github.com/letssteam/codal-stm32).
