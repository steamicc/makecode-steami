namespace loops {
    let started = control.millis();

    /**
     * Run code again and again, at a regular pace. The time that the code takes is part of the interval.
     * @param interval the time from one start to the next, in milliseconds, eg: 1000
     */
    //% blockId=loops_every_interval block="every $interval ms"
    //% interval.shadow=longTimePicker interval.defl=1000
    //% help=loops weight=45 blockAllowMultiple=1 afterOnStart=true
    export function everyInterval(interval: number, handler: () => void): void {
        control.runInParallel(() => {
            let next = control.millis();
            while (true) {
                handler();
                next += interval;
                const now = control.millis();
                // The code took longer than the interval: start again from now, without catching up.
                if (next < now) next = now;
                pause(Math.max(1, next - now));
            }
        });
    }

    /**
     * Start the stopwatch from 0.
     */
    //% blockId=loops_start_stopwatch block="start the stopwatch"
    //% help=loops weight=20 blockGap=8
    export function startStopwatch(): void {
        started = control.millis();
    }

    /**
     * The time since the start of the stopwatch, in seconds. The stopwatch starts with the program.
     */
    //% blockId=loops_stopwatch block="stopwatch (s)"
    //% help=loops weight=19 blockGap=8
    export function stopwatch(): number {
        return (control.millis() - started) / 1000;
    }

    /**
     * Choose a time.
     * @param ms the time in milliseconds, eg: 1000
     */
    //% blockId=longTimePicker block="%ms"
    //% blockHidden=true shim=TD_ID
    //% colorSecondary="#FFFFFF"
    //% ms.fieldEditor="numberdropdown" ms.fieldOptions.decompileLiterals=true
    //% ms.fieldOptions.data='[["100 ms", 100], ["200 ms", 200], ["500 ms", 500], ["1 s", 1000], ["10 s", 10000], ["1 min", 60000], ["1 h", 3600000]]'
    export function __longTimePicker(ms: number): number {
        return ms;
    }
}
