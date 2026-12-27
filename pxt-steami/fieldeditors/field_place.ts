/// <reference path="../node_modules/pxt-core/localtypings/pxtblockly.d.ts"/>

const pxtblockly = pxt.blocks.requirePxtBlockly();

// The rows of the list, as on the screen.
const PLACES = ['TopLeft', 'Top', 'TopRight', 'Left', 'Center', 'Right', 'BottomLeft', 'Bottom', 'BottomRight'];

const rank = (option: any) => PLACES.indexOf(option[1].split('.').pop());

// The picture list of the nine places. MakeCode puts the default place first in a list: here it
// stays the default, and the list keeps the order of the screen.
export class FieldPlace extends pxtblockly.FieldImageDropdown {
    public isFieldCustom_ = true;

    constructor(text: string, options: any, validator?: Function) {
        const first = options.data[0][1];
        super(text, { ...options, data: [...options.data].sort((a, b) => rank(a) - rank(b)) }, validator);
        this.setValue(first);
    }
}
