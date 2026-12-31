/// <reference path="../node_modules/pxt-core/built/pxtsim.d.ts"/>
/// <reference path="../node_modules/pxt-core/localtypings/pxtarget.d.ts"/>
/// <reference path="../built/common-sim.d.ts"/>
/// <reference path="../libs/core/dal.d.ts"/>

namespace pxsim {
    export class DalBoard extends CoreBoard implements LedBoard, ButtonsBoard, BoardScreenBoard, BoardSensorsBoard, BoardPartsBoard, BoardEdgeBoard, BoardRadioBoard, BoardQwiicBoard, ControlMessageBoard {
        ledState: LedState;
        buttonsState: BoardButtonsState;
        boardScreen: BoardScreenState;
        boardSensors = new BoardSensorsState();
        boardPads = new BoardPadsState();
        boardUsbFile = new BoardUsbFileState();
        boardEdge = new BoardEdgeState();
        boardRadio = new BoardRadioState();
        scd41 = new SimulatedSCD41();
        boardName = 'STeaMi';
        buttonState: CommonButtonState;
        edgeConnectorState: EdgeConnectorState;
        controlMessageState: ControlMessageState;

        viewHost: visuals.BoardHost;
        view: SVGSVGElement;

        constructor() {
            super();

            this.bus.setNotify(DAL.DEVICE_ID_NOTIFY, DAL.DEVICE_ID_NOTIFY_ONE);

            // messages of the simulators of extensions, as Jacdac
            this.controlMessageState = new ControlMessageState(this);

            //LEDs
            this.builtinParts['leds'] = this.ledState = new LedState();
            this.builtinParts['buttons'] = this.buttonsState = new BoardButtonsState();
            this.builtinParts['screen'] = this.boardScreen = new BoardScreenState();
        }

        receiveMessage(msg: SimulatorMessage) {
            if (!runtime || runtime.dead) return;

            super.receiveMessage(msg);

            switch (msg.type || '') {
                case 'eventbus': {
                    let ev = <SimulatorEventBusMessage>msg;
                    this.bus.queue(ev.id, ev.eventid, ev.value);
                    break;
                }
                case 'radiopacket': {
                    this.boardRadio.receivePacket(msg as any);
                    break;
                }
                case 'serial': {
                    let data = (<SimulatorSerialMessage>msg).data || '';
                    // TODO
                    break;
                }
            }
        }

        writeSerial(text: string) {
            super.writeSerial(translateMissingModule(text));
        }

        initAsync(msg: SimulatorRunMessage): Promise<void> {
            super.initAsync(msg);

            this.boardRadio.setProgram(msg.code);

            const options = (msg.options || {}) as pxt.RuntimeOptions;

            const boardDef = msg.boardDefinition;
            const cmpsList = msg.parts;
            const cmpDefs = msg.partDefinitions || {};
            const fnArgs = msg.fnArgs;

            const opts: visuals.BoardHostOpts = {
                state: this,
                boardDef: boardDef,
                partsList: cmpsList,
                partDefs: cmpDefs,
                fnArgs: fnArgs,
                maxWidth: '100%',
                maxHeight: '100%',
            };
            this.viewHost = new visuals.BoardHost(
                pxsim.visuals.mkBoardView({
                    visual: boardDef.visual,
                    boardDef,
                }),
                opts,
            );

            document.body.innerHTML = ''; // clear children
            document.body.appendChild(
                (this.view = this.viewHost.getView() as SVGSVGElement),
            );

            return Promise.resolve();
        }

        screenshotAsync(width?: number): Promise<ImageData> {
            return this.viewHost.screenshotAsync(width);
        }
    }

    export function initRuntimeWithDalBoard() {
        U.assert(!runtime.board);
        let b = new DalBoard();
        runtime.board = b;
        runtime.postError = e => {
            // TODO
            runtime.updateDisplay();
        };
    }

    if (!pxsim.initCurrentRuntime) {
        pxsim.initCurrentRuntime = initRuntimeWithDalBoard;
    }
}
