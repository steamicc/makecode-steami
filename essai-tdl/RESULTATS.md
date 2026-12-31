# Relevés sur une V1c (2026-12-31, 11 h 50 à 12 h 30)

V1c sans batterie, éditeur makecode.steami.cc v1.53.8, à distance. Les treize programmes n'ont pas
tous été joués ici : F20 est relevé à la fin de ce fichier.

**Les dix programmes F10, F13, F14 et F19 compilent, démarrent et font ce qui est attendu.** Les
textes tiennent sur l'écran rond. Écrans lus dans la mémoire de la carte : `releves/ecrans.png`.

## Conditions à connaître

- Pas de buzzer (carte sans batterie) : F10-02, F10-03, F13-02, F13-03 et F14-03 ont été joués avec
  `music.setVolume(0)` ajouté en première ligne. **Les bips n'ont pas été entendus.**
- Boutons A et B simulés sur leur broche ; croix simulée dans la mémoire du programme (le bouton
  lui-même n'est donc pas essayé).
- Non fait : secouer, soulever, sauter ; vrais temps de réaction ; lisibilité jugée à l'œil.

## Résultats

| Programme | Résultat |
| --- | --- |
| F10-01 | Bon : 0,99 g, carte posée |
| F10-02 | Bon : maximum 0,99 g, carte immobile. Mouvement non fait |
| F10-03 | Bon : 100 mesures, environ 23 ms entre deux. **Écriture du fichier : 51 s** |
| F13-01 | Bon : appui à environ 600 ms, 633 ms affichés. La LED s'éteint à l'appui, ou après 3 s sans appui |
| F13-02 | Bon : temps affiché. Bip non entendu |
| F13-03 | Bon : séries LUMIERE et SON, moyennes 330 et 511 ms, fichier exact |
| F14-03 | Bon : gauche et droite changent le choix, appui trop rapide refusé, fichier exact |
| F19-01 | Bon : 54 à 55 dB au calme, 71,6 dB avec le bruit blanc |
| F19-02 | Bon : B seul au départ ne fait rien ; 0,0 dB sans rien changer ; 15,7 dB après avoir baissé le son |
| F19-03 | Bon : trois lignes `0;…`, une ligne `1;14` |

## À savoir pour les fiches

1. **F10-03 : « Copie... » reste 51 s à l'écran pour 100 lignes**, environ une demi-seconde par
   ligne (mesuré deux fois, dont une sans toucher à la carte). Un élève peut croire à une panne :
   l'annoncer dans la fiche, ou mesurer moins de points. Piste non essayée : la bibliothèque envoie
   au plus 29 caractères par commande ; réunir deux ou trois mesures courtes, séparées par un retour
   à la ligne, dans un seul `usbFile.writeLine` devrait réduire l'attente.
2. **F10-03 : 143 ms entre la première et la deuxième mesure**, puis environ 22 ms. Faire une lecture
   de l'accéléromètre avant la boucle devrait l'éviter (non essayé).
3. **F19-03 : le fichier contient `-0.03` et `-0.01`** alors que le programme arrondit à une
   décimale. Quand l'arrondi donne zéro, `Math.roundDecimals` ajoute des décimales jusqu'à trouver
   un chiffre. Cela vient de `roundWithPrecision`, dans PXT. L'écran affiche bien 0,0.
   Contournement : `Math.round(x * 10) / 10`.
4. F19 : la distance entre le haut-parleur et la carte n'était pas de 30 cm ; les niveaux, sans
   étalonnage, valent pour cette pièce seulement. Avec un son baissé de moitié (réglage du PC), le
   niveau retombe à 55,7 dB, presque le calme de la pièce : l'écart mesuré est donc limité par le
   bruit de fond.

## Fichiers

`releves/F10-03-ACCEL.CSV`, `F13-03-REACTION.CSV`, `F14-03-REACTION.CSV`, `F19-03-ISOLANT.CSV`.
Dans les séries SON, les appuis étaient envoyés chaque seconde, sans lien avec le signal : ces temps
ne veulent rien dire. Dans les séries LUMIERE, l'appui suivait la LED de 200 à 500 ms.

# Relevés avec l'émulateur Jacdac (2026-12-31, 14 h 20 à 15 h)

Autre V1c sans batterie (DAPLink 2026-12-30.8), éditeur v1.55.1, programmes du commit 63c54d8.
Magnet Sensor et Light Sensor **émulés** sur une seconde carte : aucun vrai module, aucun vrai
aimant. Écrans lus dans la mémoire de la carte : `releves/ecrans-f20.png`.

**Les neuf programmes compilent. Sept donnent le résultat attendu ; F20-03 et F04-02 perdent leurs
modules après l'appui sur B.** Ce défaut vient de MakeCode pour la STeaMi, pas des fiches :
https://github.com/steamicc/makecode-steami/issues/310.

| Programme | Résultat |
| --- | --- |
| F20-01 | Bon : 5 puis 21 passages comptés sur 21 |
| F20-02 | Bon : 21 passages espacés de 1 s, période affichée 2,00 s |
| F20-03 | **Échec** : après B, le compteur reste à 0. PENDULE.CSV ne contient que son en-tête |
| F04-01 | Bon : 60 tours/min pour un passage par seconde |
| F04-02 | **Échec** : après B, 0 tour/min et `LED : NaN %`. La ligne ajoutée par A n'a pas été retrouvée dans VENT.CSV |
| F15-01 | Bon : 5 tours comptés sur 5 |
| F15-02 | Bon : 2,3 km/h, 60 tours/min |
| F03-01 | Bon à 30 % et 80 % (nombre et jauge). À 0 %, l'écran a été lu pendant qu'il était effacé : non vérifié |
| F03-02 | Bon : salle à 12 %, lampe à 60 %, 48 % affichés et écrits (`releves/F03-02-LAMPE.CSV`). Bouton haut non fait |
| F15-03 | Démarre et affiche « A : essai ». Les deux levées demandent quelqu'un au banc : non fait |

## Le défaut de F20-03 et F04-02

`usbFile.clear()` suivi de `usbFile.writeLine()` fait perdre les modules Jacdac environ 5 s plus
tard, jusqu'au redémarrage. Ni une pause de 500 ms entre les deux, ni l'usage de `forever` avec
`buttons.nextPress()` ne l'évitent. Chaque appel seul ne pose pas de problème.

Piste non essayée pour les fiches : ne garder qu'un des deux appels par appui, par exemple vider le
fichier avec B, et écrire l'en-tête plus tard ou s'en passer. F03-02 fait les deux appels et a
gardé son module ; la raison n'est pas connue, il peut donc échouer aussi.
