namespace pxsim {
    // The numbers of BoardButton in ../buttons.cpp.
    export enum BoardButton {
        A = 1,
        B = 2,
        Menu = 3,
        Up = 4,
        Down = 5,
        Left = 6,
        Right = 7,
    }

    export class BoardButtonState {
        pressed = false;
        wasPressed = false;
        wasReleased = false;
        presses = 0;

        constructor(public readonly eventId: number) {}

        setPressed(on: boolean): void {
            if (this.pressed === on) return;
            this.pressed = on;
            if (on) {
                this.wasPressed = true;
                this.presses++;
            } else {
                this.wasReleased = true;
            }
            board().bus.queue(
                this.eventId,
                on ? DAL.DEVICE_BUTTON_EVT_DOWN : DAL.DEVICE_BUTTON_EVT_UP,
            );
        }
    }

    export class BoardButtonsState {
        // In the order of BoardButton.
        private states = [
            DAL.DEVICE_ID_BUTTON_A,
            DAL.DEVICE_ID_BUTTON_B,
            53, // STEAMI_ID_BUTTON_MENU
            DAL.DEVICE_ID_BUTTON_UP,
            DAL.DEVICE_ID_BUTTON_DOWN,
            DAL.DEVICE_ID_BUTTON_LEFT,
            DAL.DEVICE_ID_BUTTON_RIGHT,
        ].map(id => new BoardButtonState(id));

        get(button: number): BoardButtonState {
            return this.states[button - 1];
        }

        // For the blocks that wait: the presses on all the buttons, and the last button pressed.
        allPresses = 0;
        lastPressed = 0;

        setPressed(button: number, on: boolean): void {
            const state = this.get(button);
            if (on && !state.pressed) {
                this.allPresses++;
                this.lastPressed = button;
            }
            state.setPressed(on);
        }
    }

    export interface ButtonsBoard extends CommonBoard {
        buttonsState: BoardButtonsState;
    }

    export function buttonsState(): BoardButtonsState {
        return (board() as ButtonsBoard).buttonsState;
    }
}

namespace pxsim.buttons {
    export function onEvent(
        button: number,
        event: number,
        body: RefAction,
    ): void {
        const state = buttonsState().get(button);
        if (state) pxsim.control.internalOnEvent(state.eventId, event, body);
    }

    export function check(button: number, what: number): boolean {
        const state = buttonsState().get(button);
        if (!state) return false;
        let result = state.pressed;
        if (what === 1) {
            result = state.wasPressed;
            state.wasPressed = false;
        } else if (what === 2) {
            result = state.wasReleased;
            state.wasReleased = false;
        }
        return result;
    }

    export function presses(button: number): number {
        const state = buttonsState().get(button);
        if (!state) return 0;
        const n = state.presses;
        state.presses = 0;
        return n;
    }

    // Look every 10 ms, as the board does, until a button is pressed or the time is over.
    function wait(ms: number, done: (button: number) => void): void {
        const state = buttonsState();
        const mine = runtime;
        const end = runtime.runningTime() + ms;
        const before = state.allPresses;
        const look = () => {
            if (mine.dead) return;
            if (state.allPresses !== before) done(state.lastPressed);
            else if (mine.runningTime() >= end) done(0);
            else setTimeout(look, 10);
        };
        look();
    }

    export function waitForPress(): void {
        const resume = getResume();
        wait(Infinity, () => resume());
    }

    export function nextPress(): void {
        const resume = getResume();
        wait(Infinity, button => resume(button));
    }
    export function pressedWithin(ms: number): void {
        const resume = getResume();
        wait(Math.max(0, ms), button => resume(button));
    }

    export function button(button: number): number {
        return button;
    }
}
