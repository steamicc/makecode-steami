let passages = 0
let depart = 0
let instant = 0
let mesure = false
let essai = 0
usbFile.setName("PENDULE", "CSV")
buttons.onEvent(BoardButton.A, ButtonEvent.Pressed, function () {
    passages = 0
    mesure = true
    screen.clear()
    screen.title("PENDULE")
    screen.setDecimals(0)
    screen.value(0, "passages")
})
buttons.onEvent(BoardButton.B, ButtonEvent.Pressed, function () {
    usbFile.clear()
    usbFile.writeLine("essai;dix periodes (ms)")
    essai = 0
    screen.clear()
    screen.title("PENDULE")
    screen.subtitle("fichier vide")
})
modules.magneticFieldLevel1.onEvent(jacdac.MagneticFieldLevelEvent.Active, function () {
    instant = control.millis()
    if (mesure) {
        passages += 1
        if (passages == 1) {
            depart = instant
        }
        screen.clear()
        if (passages == 21) {
            mesure = false
            screen.title("PERIODE")
            screen.setDecimals(2)
            screen.value((instant - depart) / 10000, "s")
            essai += 1
            usbFile.writeLine("" + essai + ";" + (instant - depart))
        } else {
            screen.title("PENDULE")
            screen.setDecimals(0)
            screen.value(passages, "passages")
        }
    }
})
screen.title("PENDULE")
screen.subtitle("A : mesurer")
