# Simulateur

### @description Essayer un programme sur la carte simulée, dans le navigateur.

La carte dessinée dans l'éditeur exécute le programme dans le navigateur, sans carte ni câble. Elle le relance à chaque modification.

Les boutons de la carte se cliquent. Dès qu'un programme utilise un capteur, son curseur apparaît sous la carte : le déplacer change la mesure.

```sim
forever(function () {
    screen.clear()
    screen.title("AIR")
    screen.value(sensors.temperature(), "°C")
    pause(1000)
})
```

Le wiki présente [le simulateur](https://wiki.steami.cc/docs/software/blocs/outils/makecode/simulateur/) en détail. Pour passer à la vraie carte : [envoyer un programme](/device/usb).
