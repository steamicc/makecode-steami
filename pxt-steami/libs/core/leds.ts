namespace leds {
    /**
     * A light of the LED, to keep in a variable or to give to a function.
     * @param color the colour
     */
    //% blockId=leds_color block="light $color"
    //% help=leds weight=60 blockGap=8 advanced=true
    export function light(color: LedColor): number {
        return color;
    }

    /**
     * Turn on or off a light of the LED that a variable holds.
     * @param light the light
     * @param on true to turn it on
     */
    //% blockId=leds_set_light block="turn the LED on $light to $on"
    //% light.shadow=leds_color on.shadow=toggleOnOff on.defl=true
    //% help=leds weight=55 advanced=true
    export function setLight(light: number, on: boolean): void {
        setLed(light as LedColor, on);
    }
}
