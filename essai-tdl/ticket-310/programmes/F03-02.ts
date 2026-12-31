let somme = 0
let lumiere = 0
let fond = 0
let distance = 20
let bouton = 0
function mesurer () {
    screen.clear()
    screen.title("MESURE...")
    pause(1000)
    somme = 0
    for (let index = 0; index < 20; index++) {
        somme += modules.lightLevel1.lightLevel()
        pause(100)
    }
    lumiere = somme / 20
}
function afficher () {
    screen.clear()
    screen.title("LAMPE")
    screen.value(distance, "cm")
    screen.subtitle("A : mesurer")
}
function enregistrer () {
    lumiere = Math.roundDecimals(lumiere - fond, 1)
    usbFile.writeLine("" + distance + ";" + lumiere)
    screen.clear()
    screen.title("A " + distance + " cm")
    screen.value(lumiere, "%")
}
usbFile.setName("LAMPE", "CSV")
screen.setDecimals(1)
lumiere = modules.lightLevel1.lightLevel()
afficher()
forever(function () {
    bouton = buttons.nextPress()
    if (bouton == buttons.button(BoardButton.A)) {
        mesurer()
        enregistrer()
    } else if (bouton == buttons.button(BoardButton.B)) {
        mesurer()
        fond = lumiere
        usbFile.clear()
        usbFile.writeLine("distance_cm;lumiere_pct")
        screen.clear()
        screen.title("SALLE")
        screen.value(fond, "%")
        screen.subtitle("A : " + distance + " cm")
    } else if (bouton == buttons.button(BoardButton.Up)) {
        distance += 10
        afficher()
    } else if (bouton == buttons.button(BoardButton.Down)) {
        distance = Math.max(distance - 10, 20)
        afficher()
    }
})
