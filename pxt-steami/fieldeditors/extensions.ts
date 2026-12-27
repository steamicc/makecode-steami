/// <reference path="../node_modules/pxt-core/localtypings/pxteditor.d.ts"/>
/// <reference path="../node_modules/pxt-core/built/pxtsim.d.ts"/>

import { FieldPlace } from './field_place';

pxt.editor.initFieldExtensionsAsync = function (opts: pxt.editor.FieldExtensionOptions): Promise<pxt.editor.FieldExtensionResult> {
    pxt.debug('loading the STeaMi field editors...')
    const res: pxt.editor.FieldExtensionResult = {
        fieldEditors: [{ selector: 'screenplace', editor: FieldPlace }]
    };
    return Promise.resolve<pxt.editor.FieldExtensionResult>(res);
}
