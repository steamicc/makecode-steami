# Capteur de CO₂ SCD41

### @description Mesurer le CO₂, la température et l'humidité de l'air avec le capteur SCD41.

Le SCD41 mesure le CO₂ de l'air. Il se branche avec un câble Qwiic sur l'un des deux connecteurs Qwiic de la carte. Ses blocs viennent d'une extension : ouvrir **Extensions**, puis choisir **scd41**.

## Mesurer l'air d'une pièce

L'air extérieur contient environ 420 ppm (parties par million) de CO₂. Dans une pièce fermée où des personnes respirent, cette valeur monte.

```blocks
forever(function () {
    screen.clear()
    screen.title("CO2")
    screen.value(scd41.co2(), "ppm")
    if (scd41.co2() > 1000) {
        leds.setLedRGB(AllColors.Red)
    } else {
        leds.setLedRGB(AllColors.Green)
    }
    pause(1000)
})
```

La première mesure demande environ 5 secondes : le programme l'attend. Ensuite, le capteur mesure toutes les 5 secondes, et les blocs donnent la dernière mesure sans attendre.

Dans le simulateur, trois curseurs apparaissent sous la carte. La valeur choisie arrive aussi avec la mesure suivante, au bout de 5 secondes au plus.

## Noter chaque mesure une seule fois

``||scd41:nouvelle mesure du SCD41||`` est vrai quand le capteur a une mesure que le programme n'a pas encore lue.

```blocks
forever(function () {
    if (scd41.isNew()) {
        console.logValue("co2", scd41.co2())
        console.logValue("temperature", scd41.temperature())
        console.logValue("humidity", scd41.humidity())
    }
    pause(100)
})
```

## Le capteur ne répond pas

Les mesures donnent alors `NaN`, « pas un nombre », et ``||scd41:SCD41 prêt||`` donne faux. Vérifier le câble : les blocs cherchent de nouveau le capteur à chaque mesure, et le retrouvent quand il est rebranché.

```package
scd41
```
