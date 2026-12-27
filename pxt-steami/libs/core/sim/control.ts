/// <reference path="../../../node_modules/pxt-core/built/pxtsim.d.ts"/>
/// <reference path="../../../built/common-sim.d.ts"/>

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
