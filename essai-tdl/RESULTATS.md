# Relevés sur une V1c (2026-12-31, 11 h 50 à 12 h 30)

V1c sans batterie, éditeur makecode.steami.cc v1.53.8, à distance. Les treize programmes n'ont pas
tous été joués : F20 reste à faire (session Émulateur Jacdac).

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
