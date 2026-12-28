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

/** MakeCode mixes two projects that it loads at the same time: waits for the page, then for the loading shown. */
async function editorReady(signal: AbortSignal) {
    const busy = () => document.getElementById('loading') || document.querySelector('.ui.loader.main.msg');
    const limit = Date.now() + 30000;
    while (busy() && !signal.aborted && Date.now() < limit) await pxt.U.delay(100);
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

/**
 * Opens the short link of the address (#p=...), now and each time that it changes.
 *
 * MakeCode writes #editor in the address at the end of the loading of a project, at any moment for this code. So a link
 * is taken once: it leaves the address at once, and is kept here. The Back button does not find it either, unless
 * MakeCode wrote in the address before this code saw the link.
 */
export function openShortLinks(view: any, client: Client) {
    const kept = { hash: '', pathname: '', search: '' };
    const opening = sharing().followLinks({
        client,
        lire: async bytes => ({ projet: await format.lire(bytes) }),
        location: kept,
        // The package only takes the link out of the address.
        history: { state: null, replaceState: () => (kept.hash = '') },
    });
    const dialog = new OpeningDialog(opening);
    const take = (hash: string) => {
        if (isLink(location.hash)) pxt.BrowserUtils.changeHash(view.state.home ? '#' : '#editor');
        kept.hash = hash;
        opening.suivre();
    };
    opening.abonner(() => {
        dialog.draw();
        const state = opening.getEtat();
        if (!state) return;
        // Another try may open it: the link is given back, to try after a reload.
        if (state.phase === 'erreur' && !state.definitive && state.erreur !== 'annule')
            pxt.BrowserUtils.changeHash(kept.hash);
        if (state.phase !== 'lue') return;
        opening.ouvrir(async (project, { signal, reussi, echoue }) => {
            await editorReady(signal);
            if (signal.aborted) return;
            const done = (): void => {
                if (reussi()) pxt.BrowserUtils.changeHash('#editor');
            };
            current = { project, done, failed: echoue };
            view.importHex({ meta: { ...project.meta, cloudId: IMPORT_ID }, source: project.source });
        });
    });
    window.addEventListener('hashchange', event => {
        // Not location.hash: MakeCode may have written it since.
        const hash = hashOf(event.newURL);
        if (isLink(hash)) take(hash);
        // Another project is asked for: the link is given up.
        else if (hash && hash !== '#editor') take('');
    });
    if (isLink(location.hash)) take(location.hash);
}
