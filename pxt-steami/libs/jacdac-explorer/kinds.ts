namespace jacdac.explorer {
    /** How to read, show and drive the modules of one service. The texts are for the pupils: in French. */
    export class Kind {
        /** Two texts for a value that is only yes or no. */
        no: string;
        yes: string;
        decimals = 0;
        /** For the small screen of the first boards, where the dial covers a title of 8 letters. */
        shortName: string;
        /** What the buttons A and B do. */
        actionA: string;
        actionB: string;

        constructor(
            public service: number,
            public name: string,
            /** Format of the register of the reading, none for a module that measures nothing. */
            public format?: string,
            public factor?: number,
            public unit?: string,
            public min?: number,
            public max?: number,
        ) {}

        get isSensor() {
            return !!this.format;
        }
    }

    export const BUTTON = 0x1473a263;
    export const ROTARY_ENCODER = 0x10fa29c9;
    export const ACCELEROMETER = 0x1f140409;
    export const LED_STRIP = 0x126f00e0;
    export const LED = 0x1609d4f0;
    export const SERVO = 0x12fc9103;
    export const RELAY = 0x183fe656;
    export const VIBRATION_MOTOR = 0x183fc4a2;
    export const BUZZER = 0x1b57b1d7;

    const RATIO = 'u0.16';
    const DECIMAL = 'u22.10';

    function sensor(
        service: number,
        name: string,
        format: string,
        factor: number,
        unit: string,
        min: number,
        max: number,
        decimals = 0,
    ): Kind {
        const kind = new Kind(service, name, format, factor, unit, min, max);
        kind.decimals = decimals;
        return kind;
    }

    function yesNo(
        service: number,
        name: string,
        format: string,
        no: string,
        yes: string,
    ): Kind {
        const kind = new Kind(service, name, format, 1, '', 0, 1);
        kind.no = no;
        kind.yes = yes;
        return kind;
    }

    function actuator(
        service: number,
        name: string,
        actionA: string,
        actionB: string,
    ): Kind {
        const kind = new Kind(service, name);
        kind.actionA = actionA;
        kind.actionB = actionB;
        return kind;
    }

    const kinds = [
        yesNo(BUTTON, 'Bouton', RATIO, 'relâché', 'appuyé'),
        sensor(0x17dc9a1c, 'Lumière', RATIO, 100, '%', 0, 100),
        sensor(0x1f274746, 'Potentiomètre', RATIO, 100, '%', 0, 100),
        sensor(ROTARY_ENCODER, 'Molette', 'i32', 1, 'crans', 0, 20),
        sensor(0x1421bac7, 'Température', 'i22.10', 1, '°C', 0, 50, 1),
        sensor(0x16c810b8, 'Humidité', DECIMAL, 1, '%', 0, 100),
        sensor(0x1e117cea, 'Pression', DECIMAL, 1, 'hPa', 950, 1050),
        sensor(0x169c9dc6, 'CO2 estimé', DECIMAL, 1, 'ppm', 400, 2000),
        sensor(0x12a5b597, 'Polluants', DECIMAL, 1, 'ppb', 0, 1000),
        sensor(
            ACCELEROMETER,
            'Accélération',
            'i12.20 i12.20 i12.20',
            1,
            'g',
            0,
            3,
            1,
        ),
        sensor(0x141a6b8a, 'Distance', 'u16.16', 100, 'cm', 0, 200),
        sensor(0x12fe180f, 'Aimant', 'i1.15', 100, '%', -100, 100),
        sensor(0x126c4cb2, 'Réflexion', RATIO, 100, '%', 0, 100),
        sensor(0x1d4aa3b3, 'Eau du sol', RATIO, 100, '%', 0, 100),
        sensor(0x147b62ed, "Niveau d'eau", RATIO, 100, '%', 0, 100),
        sensor(0x1e6ecaf2, 'Éclairement', DECIMAL, 1, 'lux', 0, 1000),
        sensor(0x1f6e0d90, 'Indice UV', 'u16.16', 1, 'UV', 0, 12, 1),
        sensor(0x14ad1a5d, 'Bruit', RATIO, 100, '%', 0, 100),
        sensor(0x1e9778c5, 'Acidité', 'u4.12', 1, 'pH', 0, 14, 1),
        sensor(0x1f47c6c6, 'Flexion', 'i1.15', 100, '%', -100, 100),
        yesNo(0x1ad29402, 'Interrupteur', 'u8', 'ouvert', 'fermé'),
        yesNo(0x1179a749, 'Mouvement', 'u8', 'rien', 'détecté'),
        actuator(LED, 'LED', 'couleur', 'éteindre'),
        actuator(LED_STRIP, 'Ruban de LED', 'couleur', 'éteindre'),
        actuator(SERVO, 'Servomoteur', 'tourner', 'relâcher'),
        actuator(RELAY, 'Relais', 'fermer', 'ouvrir'),
        actuator(VIBRATION_MOTOR, 'Vibreur', 'vibrer', ''),
        actuator(BUZZER, 'Buzzer', 'note', ''),
    ];

    /** Seven letters at most. */
    function short(service: number, name: string) {
        kindOf(service).shortName = name;
    }

    short(0x1421bac7, 'Temp.');
    short(ACCELEROMETER, 'Accél.');
    short(0x1f274746, 'Potent.');
    short(0x16c810b8, 'Humid.');
    short(0x1e117cea, 'Press.');
    short(0x169c9dc6, 'CO2');
    short(0x12a5b597, 'Pollu.');
    short(0x141a6b8a, 'Dist.');
    short(0x126c4cb2, 'Réflex.');
    short(0x1d4aa3b3, 'Sol');
    short(0x147b62ed, 'Niveau');
    short(0x1e6ecaf2, 'Éclair.');
    short(0x1f6e0d90, 'UV');

    /** The place of the pages of this kind: the same at each start. */
    export function orderOf(kind: Kind): number {
        return kinds.indexOf(kind);
    }

    export function kindOf(service: number): Kind {
        return kinds.find(kind => kind.service === service);
    }
}
