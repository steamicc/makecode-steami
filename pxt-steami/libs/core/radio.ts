/**
 * Messages between boards, without a cable: a STeaMi in MakeCode, MicroPython or Arduino understands them.
 */
//% weight=93 color=#c2187a icon="\uf012" block="Radio"
//% groups='["Messages", "Received", "Announce", "Boards nearby", "Settings"]'
namespace radio {
    let onText: (receivedText: string) => void;
    let onNumber: (receivedNumber: number) => void;
    let onValue: (name: string, value: number) => void;
    let onNamedText: (name: string, text: string) => void;
    let receiving = false;
    let lastSender = "";

    // One fiber gives the messages in their order. The next one waits for the end of the code of the previous.
    function receive() {
        if (receiving) return;
        receiving = true;
        control.runInParallel(() => {
            while (true) {
                while (_receive()) {
                    const kind = _kind();
                    const name = _part(0);
                    const value = _part(1);
                    const sender = _part(2);
                    lastSender = sender ? "STeaMi-" + sender : "";
                    if (kind === 3 && name) {
                        if (onNamedText) onNamedText(name, value);
                    } else if (kind === 0 || kind === 3) {
                        if (onText) onText(value);
                    } else if (name) {
                        if (onValue) onValue(name, parseFloat(value));
                    } else if (onNumber) onNumber(parseFloat(value));
                }
                pause(10);
            }
        });
    }

    /**
     * Send a text to all the boards of the group. It takes about half a second.
     * @param text up to 128 letters
     */
    //% blockId=radio_send_text block="radio send text $text"
    //% text.shadow=text text.defl="Hello"
    //% help=radio group="Messages" weight=100 blockGap=8
    export function sendText(text: string): void {
        _send(0, "", 0, text);
    }

    /**
     * Send a number to all the boards of the group. It takes about half a second.
     * @param value the number
     */
    //% blockId=radio_send_number block="radio send number $value"
    //% help=radio group="Messages" weight=95 blockGap=8
    export function sendNumber(value: number): void {
        _send(1, "", value, "");
    }

    /**
     * Send a number with its name to all the boards of the group. It takes about half a second.
     * @param name the name, eg: "x"
     * @param value the number
     */
    //% blockId=radio_send_value block="radio send value $name = $value"
    //% name.shadow=text name.defl="x"
    //% help=radio group="Messages" weight=90 blockGap=8
    export function sendValue(name: string, value: number): void {
        _send(1, name, value, "");
    }

    /**
     * Send a text with its name to all the boards of the group. It takes about half a second.
     * @param name the name, eg: "answer"
     * @param text the text
     */
    //% blockId=radio_send_named_text block="radio send text $name = $text"
    //% name.shadow=text name.defl="answer" text.shadow=text text.defl="Hello"
    //% help=radio group="Messages" weight=85
    export function sendNamedText(name: string, text: string): void {
        _send(2, name, 0, text);
    }

    /**
     * Choose the group. A board only receives the messages of its group: give each team its own number.
     * @param group from 0 to 255, eg: 1
     */
    //% blockId=radio_set_group block="radio set group $group"
    //% group.min=0 group.max=255 group.defl=1
    //% help=radio group="Messages" weight=110 blockGap=8
    export function setGroup(group: number): void {
        _set(0, group);
    }

    /**
     * Run code when a text arrives.
     */
    //% blockId=radio_on_text block="on radio received"
    //% draggableParameters=reporter
    //% help=radio group="Received" weight=100
    export function onReceivedText(handler: (receivedText: string) => void): void {
        onText = handler;
        receive();
    }

    /**
     * Run code when a number arrives.
     */
    //% blockId=radio_on_number block="on radio received"
    //% draggableParameters=reporter
    //% help=radio group="Received" weight=95
    export function onReceivedNumber(handler: (receivedNumber: number) => void): void {
        onNumber = handler;
        receive();
    }

    /**
     * Run code when a number with a name arrives.
     */
    //% blockId=radio_on_value block="on radio received"
    //% draggableParameters=reporter
    //% help=radio group="Received" weight=90
    export function onReceivedValue(handler: (name: string, value: number) => void): void {
        onValue = handler;
        receive();
    }

    /**
     * Run code when a text with a name arrives.
     */
    //% blockId=radio_on_named_text block="on radio received"
    //% draggableParameters=reporter
    //% help=radio group="Received" weight=88
    export function onReceivedNamedText(handler: (name: string, namedText: string) => void): void {
        onNamedText = handler;
        receive();
    }

    /**
     * The name of the board that sent the last message.
     */
    //% blockId=radio_sender block="sender of the last message"
    //% help=radio group="Received" weight=85
    export function sender(): string {
        return lastSender;
    }

    /**
     * Announce a whole number all the time, until another announcement. The boards nearby read the last one: nothing waits.
     * @param value from -32768 to 32767
     */
    //% blockId=radio_advertise_number block="announce number $value"
    //% help=radio group="Announce" weight=100 blockGap=8
    export function announceNumber(value: number): void {
        _advertise(1, "", value, "");
    }

    /**
     * Announce a short text all the time, until another announcement.
     * @param text up to 15 letters
     */
    //% blockId=radio_advertise_text block="announce text $text"
    //% text.shadow=text text.defl="Hello"
    //% help=radio group="Announce" weight=95 blockGap=8
    export function announceText(text: string): void {
        _advertise(2, "", 0, text);
    }

    /**
     * Announce a whole number under a name that you choose, instead of the name of the board.
     * @param name the name, eg: "Door"
     * @param value from -32768 to 32767
     */
    //% blockId=radio_advertise_named block="announce $name = $value"
    //% name.shadow=text name.defl="Door"
    //% help=radio group="Announce" weight=92 blockGap=8
    export function announceNamed(name: string, value: number): void {
        _advertise(1, name, value, "");
    }

    /**
     * Announce the name of the board only, so that others measure its signal.
     */
    //% blockId=radio_advertise_name block="announce the name of the board"
    //% help=radio group="Announce" weight=90 blockGap=8
    export function announceName(): void {
        _advertise(0, "", 0, "");
    }

    /**
     * Stop announcing.
     */
    //% blockId=radio_stop_advertising block="stop announcing"
    //% help=radio group="Announce" weight=85
    export function stopAnnouncing(): void {
        _set(2, 0);
    }

    /**
     * The strength of the signal of a board, in dBm: about -40 very near, -90 far away. 0 when the board is silent.
     * @param name the name of the board, eg: "STeaMi-51A0"
     */
    //% blockId=radio_rssi block="signal of $name (dBm)"
    //% name.shadow=text name.defl="STeaMi-51A0"
    //% help=radio group="Boards nearby" weight=100 blockGap=8
    export function signal(name: string): number {
        hear();
        return _about(1, name);
    }

    /**
     * The last number that a board announced, or 0.
     * @param name the name of the board, eg: "STeaMi-51A0"
     */
    //% blockId=radio_number_of block="number announced by $name"
    //% name.shadow=text name.defl="STeaMi-51A0"
    //% help=radio group="Boards nearby" weight=95 blockGap=8
    export function numberOf(name: string): number {
        hear();
        return _about(2, name);
    }

    /**
     * The last text that a board announced, or an empty text.
     * @param name the name of the board, eg: "STeaMi-51A0"
     */
    //% blockId=radio_text_of block="text announced by $name"
    //% name.shadow=text name.defl="STeaMi-51A0"
    //% help=radio group="Boards nearby" weight=90 blockGap=8
    export function textOf(name: string): string {
        hear();
        return _text(1, name);
    }

    /**
     * True when a board announced something in the last 3 seconds.
     * @param name the name of the board, eg: "STeaMi-51A0"
     */
    //% blockId=radio_is_near block="$name is heard"
    //% name.shadow=text name.defl="STeaMi-51A0"
    //% help=radio group="Boards nearby" weight=85 blockGap=8
    export function isHeard(name: string): boolean {
        hear();
        return _about(0, name) !== 0;
    }

    /**
     * True when a board announced something since the last time this block looked.
     * @param name the name of the board, eg: "STeaMi-51A0"
     */
    //% blockId=radio_is_new block="new announcement from $name"
    //% name.shadow=text name.defl="STeaMi-51A0"
    //% help=radio group="Boards nearby" weight=82 blockGap=8
    export function hasNews(name: string): boolean {
        hear();
        return _about(3, name) !== 0;
    }

    /**
     * The names of the STeaMi boards heard in the last 3 seconds, the strongest signal first.
     */
    //% blockId=radio_boards block="boards nearby"
    //% help=radio group="Boards nearby" weight=80
    export function boardsNearby(): string[] {
        hear();
        const names = _devices("STeaMi-");
        return names ? names.split("\n") : [];
    }

    /**
     * The name of this board on the radio, the same at each start.
     */
    //% blockId=radio_name block="name of this board on the radio"
    //% help=radio group="Settings" weight=100 blockGap=8
    export function name(): string {
        return _text(0, "");
    }

    /**
     * True when the radio of the board works.
     */
    //% blockId=radio_is_ready block="radio is ready"
    //% help=radio group="Settings" weight=95 blockGap=8
    export function isReady(): boolean {
        return _begin();
    }

    /**
     * Show at the top of the screen when a message leaves or arrives.
     * @param on true to show it
     */
    //% blockId=radio_show_activity block="show the activity of the radio $on"
    //% on.shadow=toggleOnOff on.defl=true
    //% help=radio group="Settings" weight=90 blockGap=8
    export function showActivity(on: boolean): void {
        _set(4, on ? 1 : 0);
    }

    /**
     * Choose the time between two announcements. A longer time saves the battery.
     * @param ms from 20 to 10240, eg: 100
     */
    //% blockId=radio_set_interval block="announce every $ms ms"
    //% ms.min=20 ms.max=10240 ms.defl=100
    //% help=radio group="Settings" weight=85 blockGap=8
    export function setInterval(ms: number): void {
        _set(1, ms);
    }

    let listening = false;
    // After `listen(false)`, the blocks that receive do not start again by themselves, as in MicroPython.
    let refused = false;

    function hear(): void {
        if (!refused) listen(true);
    }

    /**
     * Listen to the other boards, or stop to save the battery. The blocks that receive listen by themselves, until you stop it here.
     * @param on true to listen
     */
    //% blockId=radio_listen block="listen to the radio $on"
    //% on.shadow=toggleOnOff on.defl=true
    //% help=radio group="Settings" weight=80
    export function listen(on: boolean): void {
        refused = !on;
        if (listening === on && on) return;
        listening = on;
        _set(3, on ? 1 : 0);
    }
}
