# Essai des programmes TheDexterLab sur une V1c

Branche temporaire, à ne pas fusionner. Chaque fichier se colle dans l'onglet JavaScript de
makecode.steami.cc. Pour F20, ajouter d'abord l'extension Jacdac et le module Magnet Sensor
(émulateur Jacdac KittenBot sur la seconde carte).

Pour chaque programme : compile-t-il, l'écran est-il lisible sur l'écran rond, que se passe-t-il ?
Un geste impossible à distance se note « non fait », sans être contourné.

| Programme | À faire | Attendu |
| --- | --- | --- |
| F20-01, 02, 03 | faire varier le champ magnétique de l'émulateur toutes les secondes | 01 compte ; 02 et 03 (nouvelles versions du 31/12 après-midi) donnent la période au 21e passage ; 03 : B vide PENDULE.CSV et écrit `essai;dix periodes (ms)`, chaque série ajoute par exemple `1;17430` |
| F13-01, 02 | attendre le signal | LED verte ou son ; relever si la LED s'éteint bien |
| F13-03 | série complète | temps en ms, moyenne, fichier écrit |
| F14-03 | série ; appuyer moins de 100 ms après le signal ; bouton gauche | appui trop rapide refusé ; gauche change le choix ; fichier écrit |
| F10-01, 02, 03 | secouer ou soulever la carte | 01 affiche en continu ; 02 garde le maximum ; 03 enregistre un saut : relever la durée réelle d'écriture du fichier |
| F19-01 | pièce calme, puis bruit blanc du haut-parleur à 30 cm | relever les deux niveaux en dB |
| F19-02 | bruit fixe : A, puis B sans rien changer, puis B après avoir baissé le son | B seul au départ ne fait rien ; environ 0 dB ; puis un écart positif |
| F19-03 | gauche, A, B trois fois, haut, B | ISOLANT.CSV : `couches;ecart_dB`, trois lignes `0;…`, une ligne `1;…` |

Son : volume modéré. LED : essais brefs. Rendre la carte avec `battery_status`.

Écrire les relevés dans `essai-tdl/RESULTATS.md`, sur cette branche (captures ou CSV bienvenus).

## Ajouts du 31/12 après-midi

Par ordre d'utilité. F03 demande le module Light Sensor, F04 et F15-01/02 le Magnet Sensor (F04-02 les
deux) : modules réels ou émulateur. F15-03 n'a besoin d'aucun module.

| Programme | À faire | Attendu |
| --- | --- | --- |
| F15-03 | A, attendre « PRET », approcher puis éloigner un carton du capteur de distance (de moins de 5 cm à plus de 45 cm) ; **recommencer aussitôt une seconde levée** | la seconde levée ne part pas toute seule ; durée et puissance affichées ; une ligne par levée dans LEVAGE.CSV |
| F13-03 | une série complète (seule la moyenne a changé) | moyenne égale à celle des cinq temps |
| F03-02 | lampe éteinte : B ; lampe allumée : A, haut, A | la lumière de la salle est retirée ; une ligne `distance;lumière` par appui sur A |
| F04-01, 02 | un passage d'aimant par seconde | environ 60 tours par minute ; 02 : A ajoute une ligne dans VENT.CSV |
| F15-01, 02 | un passage d'aimant par seconde | 01 compte ; 02 affiche environ 2,3 km/h |
| F03-01 | éclairer puis couvrir le module | le nombre et la jauge suivent |
