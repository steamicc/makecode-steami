# Ticket 310 : essai de la correction

Correction : https://github.com/steamicc/pxt-jacdac/pull/16 (brouillon, commit fe603a3).
Montage du ticket : V1c et émulateur Jacdac, console à 115200. Magnet Sensor pour `diagnostic` et
F20-03, Light Sensor pour F03-02, les deux pour F04-02.

1. `sans-correction/diagnostic.hex` : attendre « present », appuyer sur B, noter la console pendant
   20 s. Recommencer jusqu'à une perte (10 appuis au plus). Attendu à la perte : « absent », `recues`
   monte toujours, puis `perdues` monte aussi. Appuyer alors sur A, qui renvoie seulement
   l'événement. Si le module redevient « present » en 1 à 2 s, la cause est confirmée ; sinon, la
   lecture est bloquée autrement et la correction ne suffit pas.
2. `avec-correction/diagnostic.hex` : 10 appuis sur B, espacés de 10 s. Attendu : jamais
   « unplugged » ni « absent », passages de l'aimant comptés après chaque appui.
3. `avec-correction/F20-03.hex`, `F04-02.hex`, `F03-02.hex` : 5 appuis sur B chacun, espacés de 10 s.
   Attendu : aucun « unplugged », mesures toujours vivantes, en-tête présent dans le fichier.
