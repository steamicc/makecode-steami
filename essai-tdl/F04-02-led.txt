let passages = 0
let debut = 0
let fin = 0
let vitesse = 0
let somme = 0
let lumiere = 0
let essai = 0
modules.magneticFieldLevel1.onEvent(jacdac.MagneticFieldLevelEvent.Active, function () {
    fin = control.millis()
    if (passages == 0) {
        debut = fin
    }
    passages += 1
})
buttons.onEvent(BoardButton.A, ButtonEvent.Pressed, function () {
    essai += 1
    usbFile.writeLine("" + essai + ";" + vitesse + ";" + lumiere)
    screen.clear()
    screen.title("LIGNE " + essai)
})
buttons.onEvent(BoardButton.B, ButtonEvent.Pressed, function () {
    essai = 0
    usbFile.clear()
    usbFile.writeLine("essai;tours_min;lumiere")
    screen.clear()
    screen.title("FICHIER VIDE")
})
usbFile.setName("VENT", "CSV")
screen.setDecimals(0)
screen.title("TURBINE")
screen.subtitle("Mesure...")
forever(function () {
    passages = 0
    somme = 0
    for (let index = 0; index < 50; index++) {
        somme += modules.lightLevel1.lightLevel()
        pause(100)
    }
    vitesse = 0
    if (passages > 1) {
        vitesse = Math.round(60000 * (passages - 1) / (fin - debut))
    }
    lumiere = Math.roundDecimals(somme / 50, 1)
    screen.clear()
    screen.title("TURBINE")
    screen.value(vitesse, "tours/min")
    screen.subtitle("LED : " + lumiere + " %")
})
