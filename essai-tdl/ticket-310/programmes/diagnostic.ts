let n = 0
usbFile.setName("ESSAI", "CSV")
modules.magneticFieldLevel1.onEvent(jacdac.MagneticFieldLevelEvent.Active, function () {
    n += 1
    console.log("passage " + n)
})
buttons.onEvent(BoardButton.B, ButtonEvent.Pressed, function () {
    console.log("B debut")
    usbFile.clear()
    usbFile.writeLine("essai;dix periodes (ms)")
    console.log("B fini")
})
buttons.onEvent(BoardButton.A, ButtonEvent.Pressed, function () {
    console.log("A relance la lecture")
    control.raiseEvent(jacdac.__physId(), 1)
})
forever(function () {
    const d = jacdac.__physGetDiagnostics()
    if (d) {
        const recues = d.getNumber(NumberFormat.UInt32LE, 20)
        const perdues = d.getNumber(NumberFormat.UInt32LE, 24)
        const present = modules.magneticFieldLevel1.isConnected() ? "present" : "absent"
        console.log("recues " + recues + " perdues " + perdues + " " + present)
    }
    pause(1000)
})
