import { addButton } from './share-dialog';
import { format } from './share-format';
import { Client, Opening, SharedProject, sharing } from './share-package';

const hashOf = (url: string) => url.replace(/^[^#]*/, '');
const isLink = (hash: string) => !!sharing().slugOf(hash);

/** In a project that is not for the importers of MakeCode: see sharedProjectImporter. */
const IMPORT_ID = 'steami-shared/';

interface Import {
    project: SharedProject;
    done(): void;
    failed(): void;
}
let current: Import | null = null;

/**
 * MakeCode imports a project without saying when it is done, nor if it failed. This importer does what the usual one
 * does, and says it.
 */
export const sharedProjectImporter: pxt.editor.IHexFileImporter = {
    id: 'steami-shared',
    canImport: data => !!current && data.meta.cloudId === IMPORT_ID,
    importAsync: async (view: any) => {
        const { project, done, failed } = current;
        current = null;
        try {
            const usual = view.hexFileImporters.find((i: pxt.editor.IHexFileImporter) => i.id === 'default');
            await usual.importAsync(view, project);
            done();
        } catch (e) {
            pxt.reportException(e);
            failed();
        }
    },
};

function errorText(code: string) {
    switch (code) {
        case 'incomplet':
            return lf("This link is not complete. Copy it again, whole.");
        case 'supprimee':
            return lf("This copy was deleted by the person who shared it.");
        case 'introuvable':
            return lf("No project at this link: it may have a mistake, or nobody opened it for more than a year.");
        case 'version':
            return lf("This link was made by a newer version of the editor. Reload the page, then open it again.");
        case 'illisible':
        case 'trop-grand':
            return lf("This link does not hold a project of this editor.");
        case 'reseau':
            return lf("No network. The link stays in the address.");
        default:
            return lf("The project could not be opened. The link stays in the address.");
    }
}

/**
 * MakeCode mixes two projects that it loads at the same time: waits for the page, then for the loading shown. Then for
 * the link, when MakeCode has just replaced it: it comes back in the address, and is read again.
 */
async function editorReady(signal: AbortSignal) {
    const busy = () => document.getElementById('loading') || document.querySelector('.ui.loader.main.msg');
    const limit = Date.now() + 30000;
    while ((busy() || !isLink(location.hash)) && !signal.aborted && Date.now() < limit) await pxt.U.delay(100);
}

/** Shows what happens to the link. Nothing else is possible meanwhile. */
class OpeningDialog {
    private readonly dialog = document.createElement('dialog') as any;
    private close: () => void;

    constructor(private readonly opening: Opening) {
        this.dialog.className = 'steami-opening';
        // MakeCode takes the Escape key of the whole page.
        this.dialog.addEventListener('keydown', (event: KeyboardEvent) => {
            event.stopPropagation();
            if (event.key !== 'Escape') return;
            event.preventDefault();
            this.close();
        });
        this.dialog.addEventListener('cancel', (event: Event) => {
            event.preventDefault();
            this.close();
        });
        document.body.appendChild(this.dialog);
    }

    draw() {
        const { dialog, opening } = this;
        const state = opening.getEtat();
        // The person asked for it: nothing to say.
        if (state && state.phase === 'erreur' && state.erreur === 'annule') return opening.fermer();
        if (!state || state.phase === 'ouverture') {
            if (dialog.open) dialog.close();
            return undefined;
        }
        const failed = state.phase === 'erreur';
        dialog.textContent = '';
        const text = document.createElement('p');
        text.textContent = failed ? errorText(state.erreur) : lf("Opening the shared project...");
        text.setAttribute('role', failed ? 'alert' : 'status');
        const buttons = document.createElement('div');
        dialog.append(text, buttons);
        this.close = failed ? opening.fermer : opening.annuler;
        const closeButton = addButton(buttons, failed ? lf("Close") : lf("Cancel"), this.close);
        if (failed && !state.definitive) addButton(buttons, lf("Try again"), opening.reessayer, 'primary');
        if (!dialog.open) dialog.showModal();
        closeButton.focus();
        return undefined;
    }
}

/** Opens the short link of the address (#p=...), now and each time that it changes. */
export function openShortLinks(view: any, client: Client) {
    const opening = sharing().followLinks({ client, lire: async bytes => ({ projet: await format.lire(bytes) }) });
    const dialog = new OpeningDialog(opening);
    opening.abonner(() => {
        dialog.draw();
        const state = opening.getEtat();
        if (!state || state.phase !== 'lue') return;
        opening.ouvrir(async (project, { signal, reussi, echoue }) => {
            await editorReady(signal);
            if (signal.aborted) return;
            // The address of an open project, as MakeCode writes it. Now: written by MakeCode, it would leave the
            // link in the history of the browser, and the Back button would open the project again.
            const link = location.hash;
            pxt.BrowserUtils.changeHash('#editor');
            const failed = () => {
                if (!signal.aborted) pxt.BrowserUtils.changeHash(link);
                echoue();
            };
            current = { project, done: reussi, failed };
            view.importHex({ meta: { ...project.meta, cloudId: IMPORT_ID }, source: project.source });
        });
    });
    window.addEventListener('hashchange', event => {
        const before = hashOf(event.oldURL);
        const after = hashOf(event.newURL);
        // MakeCode writes #editor at the end of the loading of a project. The person did not leave the link: it is
        // put back, when it came just before, or while it opens.
        if (isLink(after) && !isLink(location.hash)) location.hash = after;
        else if (after === '#editor' && location.hash === after && isLink(before) && opening.getEtat())
            history.back(); // not a second entry with the link: the Back button would open the project again
        else opening.suivre();
    });
    opening.suivre();
}
