namespace buttons {
    /**
     * The name of a button, to show it: "A" or "UP", for example. The same names as in MicroPython.
     * @param button the button
     */
    //% blockId=buttons_name block="name of $button"
    //% button.shadow=buttons_button
    //% help=buttons weight=74
    export function buttonName(button: number): string {
        const names = ["A", "B", "MENU", "UP", "DOWN", "LEFT", "RIGHT"];
        return names[button - 1] || "";
    }
}
