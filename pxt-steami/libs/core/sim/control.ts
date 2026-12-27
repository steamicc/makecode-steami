/// <reference path="../../../node_modules/pxt-core/built/pxtsim.d.ts"/>
/// <reference path="../../../built/common-sim.d.ts"/>

namespace pxsim {
    /**
     * Give the answer of a block that sleeps on the board, a little later. At once, a loop without a
     * pause that calls such a block goes deeper at each turn, until the stack of the browser is full.
     */
    export function answerSoon(): (value?: any) => void {
        const resume = getResume();
        return value => runtime.schedule(() => resume(value), 0);
    }
}

// Functions of ../control.cpp that the simulator of pxt-common-packages does not have:
// there, `control.onEvent` is written in TypeScript and `control.runInParallel` is the native one.
namespace pxsim.control {
    export function onEvent(id: number, evid: number, handler: RefAction, flags?: number) {
        internalOnEvent(id, evid, handler);
    }

    export const inBackground = thread.runInBackground;

    export function eventValue(): number {
        return board().bus.getLastEventValue() as number;
    }

    export function eventTimestamp(): number {
        return board().bus.getLastEventTime();
    }
}
