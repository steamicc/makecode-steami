/// <reference no-default-lib="true"/>

// As in pxt-common-packages, with blocks and a drawer for beginners.

enum ConsolePriority {
    Debug = 0,
    Log = 1,
    Warning = 2,
    Error = 3,
    Silent = 4
}

/**
 * Send texts and numbers to the computer, and see the numbers as graphs.
 */
//% weight=92 color=#3a5a8c icon="\uf201" block="Data"
namespace console {
    type Listener = (priority: ConsolePriority, text: string) => void;

    /**
     * Minimum priority to send messages to listeners
     */
    export let minPriority = ConsolePriority.Log;

    //% whenUsed
    const listeners: Listener[] = [
        function (priority: ConsolePriority, text: string) { control.__log(priority, text); }
    ];

    export function add(priority: ConsolePriority, message: any) {
        if (priority < minPriority) return;
        const text = inspect(message);
        // add new line
        send(priority, text + "\n");
    }

    function send(priority: ConsolePriority, text: string) {
        for (let i = 0; i < listeners.length; ++i)
            listeners[i](priority, text);
    }

    export function debug(text: any) {
        add(ConsolePriority.Debug, text);
    }

    export function warn(text: any) {
        add(ConsolePriority.Warning, text);
    }

    export function error(text: any) {
        add(ConsolePriority.Error, text);
    }

    /**
     * Send a line of text to the computer. "Show data" shows it.
     * @param value the text, or a number
     */
    //% weight=88
    //% help=console blockGap=8
    //% blockId=console_log block="send text $value"
    //% value.label="value"
    //% value.shadow=text
    export function log(value: any): void {
        add(ConsolePriority.Log, value);
    }

    /**
     * Send a text to the computer and stay on the same line: the next text follows it.
     * @param value the text, or a number
     */
    //% weight=80
    //% help=console
    //% blockId=console_write block="send text $value without a new line"
    //% value.shadow=text
    export function write(value: any): void {
        if (ConsolePriority.Log >= minPriority) send(ConsolePriority.Log, inspect(value));
    }

    /**
     * Send a number to the computer, with a name. "Show data" draws a graph for each name.
     * @param name the name of the graph, eg: "x"
     * @param value the number
     */
    //% weight=90 blockGap=8
    //% help=console inlineInputMode=inline
    //% blockId=console_log_value block="send to the graph $name = $value"
    //% name.label="name" value.label="value"
    //% name.shadow=text
    //% value.shadow=math_number
    export function logValue(name: any, value: any): void {
        log(name ? `${inspect(name)}: ${inspect(value)}` : `${inspect(value)}`)
    }

    /**
     * Convert any object or value to a string representation
     * @param obj value to be converted to a string
     * @param maxElements [optional] max number values in an object to include in output
     */
    export function inspect(obj: any, maxElements = 20): string {
        if (typeof obj == "string") {
            return obj;
        } else if (typeof obj == "number") {
            return "" + obj;
        } else if (Array.isArray(obj)) {
            const asArr = (obj as Array<string>);
            if (asArr.length <= maxElements) {
                return asArr.join(",");
            } else {
                return `${asArr.slice(0, maxElements).join(",")}...`;
            }
        } else {
            const asString = obj + "";
            if (asString != "[object Object]"
                && asString != "[Object]") { // on arcade at least, default toString is [Object] on hardware instead of standard
                return asString;
            }

            let keys = Object.keys(obj);
            const snipped = keys.length > maxElements;
            if (snipped) {
                keys = keys.slice(0, maxElements);
            }

            return `{${
                keys.reduce(
                    (prev, currKey) => prev + `\n    ${currKey}: ${obj[currKey]}`,
                    ""
                ) + (snipped ? "\n    ..." : "")
            }
}`;
        }
    }

    /**
     * Adds a listener for the log messages
     * @param listener
     */
    //%
    export function addListener(listener: (priority: ConsolePriority, text: string) => void) {
        if (!listener || listeners.indexOf(listener) > -1) return;
        listeners.push(listener);
    }

    /**
     * Removes a listener
     * @param listener
     */
    //%
    export function removeListener(listener: (priority: ConsolePriority, text: string) => void) {
        if (!listener) return;
        const i = listeners.indexOf(listener);
        if (i > -1)
            listeners.splice(i, 1);
    }
}
