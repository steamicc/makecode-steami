/// <reference path="../node_modules/pxt-core/localtypings/pxtarget.d.ts" />
/// <reference path="../node_modules/pxt-core/built/pxtcompiler.d.ts" />
/// <reference path="../node_modules/pxt-core/built/pxtlib.d.ts" />
/// <reference path="../node_modules/pxt-core/localtypings/pxteditor.d.ts" />

import { completeHomeFooter } from './home-footer';
import { setModuleTexts } from './missing-module';
import { openShortLinks, sharedProjectImporter } from './open-link';
import { alwaysAsk, shareProjects } from './share';
import { completeShareDialog, informationPage } from './share-dialog';
import { format } from './share-format';
import { sharing } from './share-package';
import * as usb from './usb';

/**
 * The simulators of extensions, as Jacdac, only accept the messages of the origin given in their
 * address. pxt gives the origin of the page that embeds the editor, which is empty here, while the
 * messages come from the editor.
 */
function allowMessageSimulators() {
    const simulators = pxt.appTarget.simulator.messageSimulators || {};
    for (const channel of Object.keys(simulators))
        simulators[channel].url = simulators[channel].url.replace(
            '$PARENT_ORIGIN$',
            encodeURIComponent(window.location.origin),
        );
}

/**
 * The language of the texts of the site, without the region: fr for fr-FR.
 */
function siteLanguage() {
    return pxt.Util.userLanguage().split('-')[0].toLowerCase();
}

/**
 * A static site has no translation service: the tour in French is a page of its own.
 */
function chooseTour() {
    if (siteLanguage() === 'fr')
        pxt.appTarget.appTheme.tours = { editor: '/tours/editor-tour-fr' };
}

/**
 * The link « Privacy »: pxtarget.json has one address for all the languages. pxt has already drawn the home page,
 * and does not draw it again: its link is changed here.
 */
function choosePrivacyPage() {
    const theme = pxt.appTarget.appTheme;
    const drawn = document.querySelectorAll<HTMLAnchorElement>(`a[href="${theme.privacyUrl}"]`);
    theme.privacyUrl = informationPage();
    drawn.forEach(link => (link.href = theme.privacyUrl));
}

/**
 * The translation service of MakeCode does not know this editor: it gives no text for the simulator.
 * Add those of the site each time that the simulator starts.
 */
async function loadSimulatorTexts() {
    const code = siteLanguage();
    if (/^en/.test(code)) return;
    try {
        const texts = await pxt.Util.httpGetJsonAsync(
            `${pxt.webConfig.commitCdnUrl}locales/${code}/sim-strings.json`,
        );
        setModuleTexts(texts);
        const driver = (window as any).pxsim.SimulatorDriver.prototype;
        const run = driver.run;
        driver.run = function (js: string, options: any = {}) {
            const localizedStrings = { ...texts, ...options.localizedStrings };
            return run.call(this, js, { ...options, localizedStrings });
        };
    } catch (e) {
        pxt.debug(`no simulator texts in ${code}`);
    }
}

/**
 * Some texts of MakeCode name buttons as in English, or have no translation: those of the site replace them.
 * In English too: some speak of games, while a project on the STeaMi may be anything.
 */
async function loadEditorTexts() {
    const code = siteLanguage();
    try {
        const texts = await pxt.Util.httpGetJsonAsync(
            `${pxt.webConfig.commitCdnUrl}locales/${code}/target-strings.json`,
        );
        pxt.Util.setLocalizedStrings({ ...pxt.Util.getLocalizedStrings(), ...texts });
        translateExtensionDescriptions();
    } catch (e) {
        pxt.debug(`no editor texts in ${code}`);
    }
}

/**
 * MakeCode shows the descriptions of the bundled extensions as they are written in their pxt.json, without looking for
 * a translation: give it those of the site.
 */
function translateExtensionDescriptions() {
    const texts = pxt.Util.getLocalizedStrings();
    for (const files of Object.values(pxt.appTarget.bundledpkgs)) {
        const config = JSON.parse(files[pxt.CONFIG_NAME]);
        const description = texts[config.description];
        if (description) files[pxt.CONFIG_NAME] = JSON.stringify({ ...config, description }, null, 4);
    }
}

/**
 * Projects are shared by a short link when the setting (sharing.json) opens it, else by a link that holds them.
 */
function initSharing(view: any) {
    const { setting, createClient, createSharing } = sharing();
    // Not in the pages that show a project alone.
    if (!setting || pxt.shell.isSandboxMode() || pxt.shell.isReadOnly()) return shareProjects(null);
    const client = createClient(setting.adresse);
    const projects = createSharing(client, format);
    shareProjects(projects);
    alwaysAsk(view);
    completeShareDialog(view, projects);
    return openShortLinks(view, client);
}

/**
 * MakeCode does not translate all the texts of Blockly, as the names that a screen reader gives to the operators.
 */
async function loadBlocklyTexts() {
    const code = siteLanguage();
    if (/^en/.test(code)) return;
    try {
        const texts = await pxt.Util.httpGetJsonAsync(
            `${pxt.webConfig.commitCdnUrl}locales/${code}/blockly-strings.json`,
        );
        Object.assign((pxt.blocks.requireBlockly() as any).Msg, texts);
    } catch (e) {
        pxt.debug(`no Blockly texts in ${code}`);
    }
}

/**
 * MakeCode reads the titles of the category Logic before the texts of the site are loaded: give it those of the site.
 */
function translateLogicTitles(
    toolbox: pxt.editor.ToolboxDefinition,
    before: pxt.Map<string>,
): pxt.editor.ToolboxDefinition {
    const keys = ['Conditionals', 'Comparison', 'Boolean'];
    const after = pxt.Util.getLocalizedStrings();
    const titles = new Map(keys.map(key => [before[key] || key, after[key] || key] as [string, string]));
    const blocks = toolbox.logic.blocks.map(block => ({ ...block, group: titles.get(block.group) || block.group }));
    return { logic: { groups: [...titles.values(), 'other'], blocks } };
}

pxt.editor.initExtensionsAsync = function (
    opts: pxt.editor.ExtensionOptions,
): Promise<pxt.editor.ExtensionResult> {
    pxt.debug('loading the STeaMi extension...');

    const manyAny = Math as any;
    if (!manyAny.imul)
        manyAny.imul = function (a: number, b: number): number {
            const ah = (a >>> 16) & 0xffff;
            const al = a & 0xffff;
            const bh = (b >>> 16) & 0xffff;
            const bl = b & 0xffff;
            // the shift by 0 fixes the sign on the high part
            // the final |0 converts the unsigned value into a signed value
            return (al * bl + (((ah * bl + al * bh) << 16) >>> 0)) | 0;
        };

    chooseTour();
    choosePrivacyPage();
    void completeHomeFooter();
    allowMessageSimulators();
    const textsBefore = pxt.Util.getLocalizedStrings();
    const texts = Promise.all([loadSimulatorTexts(), loadEditorTexts(), loadBlocklyTexts()]).then(() => initSharing(opts.projectView));

    const res: pxt.editor.ExtensionResult = {
        hexFileImporters: [sharedProjectImporter],
    };

    pxt.usb.setFilters([
        {
            vendorId: usb.VENDOR_ID,
            productId: usb.PRODUCT_ID,
            classCode: 0xff,
            subclassCode: 0x03, // the ctrl pipe endpoint
        },
        {
            vendorId: usb.VENDOR_ID,
            productId: usb.PRODUCT_ID,
            classCode: 0xff,
            subclassCode: 0x00, // the custom CMSIS2 endpoint
        },
    ]);

    res.mkPacketIOWrapper = usb.mkSteamiPacketIOWrapper;
    return texts.then(() => {
        if (pxt.Util.getLocalizedStrings() !== textsBefore)
            res.toolboxOptions = { blocklyToolbox: translateLogicTitles(opts.blocklyToolbox, textsBefore) };
        return res;
    });
};
