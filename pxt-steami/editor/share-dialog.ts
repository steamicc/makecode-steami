import { shortHash } from './share';
import { Copy, Sharing, sharing as sharingPackage } from './share-package';

/** Adds an element, and gives it. */
function add<K extends keyof HTMLElementTagNameMap>(
    parent: HTMLElement,
    tag: K,
    text = '',
    className = '',
): HTMLElementTagNameMap[K] {
    const element = document.createElement(tag);
    element.textContent = text;
    element.className = className;
    parent.appendChild(element);
    return element;
}

export function addButton(parent: HTMLElement, text: string, click: () => void, className = 'neutral') {
    const button = add(parent, 'button', text, `common-button ${className}`);
    button.type = 'button';
    button.onclick = click;
    return button;
}

/** The page of the site that says what becomes of the data (tools/sharing/pages.mjs), in the language of the editor. */
export function informationPage() {
    return /^fr/.test(pxt.Util.userLanguage()) ? 'partage-et-donnees.html' : 'sharing-and-data.html';
}

function addInformation(parent: HTMLElement) {
    const link = add(parent, 'a', lf("Sharing and data"));
    link.href = informationPage();
    link.target = '_blank';
    link.rel = 'noopener';
}

/**
 * What MakeCode does not say in its dialog: what is sent, how long it is kept, and the links already created, to
 * copy them again or to delete their copies. MakeCode draws the dialog: this only adds one element to it.
 */
class ShareDialog {
    private readonly box = document.createElement('div');
    private readonly text = add(this.box, 'div');
    /** Always the same element: a screen reader only says what changes in it. */
    private readonly status = add(this.box, 'p', '', 'steami-sharing-message');
    private readonly links = add(this.box, 'div');
    private message = '';
    private busy = false;
    /** The slug of the link shown, null when it is the long one, undefined before the sharing. */
    private shown: string | null | undefined;
    private deleted = false;

    constructor(
        private readonly info: HTMLElement,
        private readonly sharing: Sharing,
        private readonly projectId: string,
    ) {
        this.box.className = 'steami-sharing';
        this.status.setAttribute('role', 'status');
        this.status.tabIndex = -1;
        const observer: MutationObserver = new MutationObserver(() => {
            if (!this.info.isConnected) return observer.disconnect();
            const shown = this.readLink();
            if (shown === this.shown && this.box.isConnected) return undefined;
            this.shown = shown;
            this.message = '';
            return void this.draw();
        });
        observer.observe(info.parentElement || info, { childList: true, subtree: true });
        this.shown = this.readLink();
        void this.draw();
    }

    private readLink() {
        const field = this.info.querySelector<HTMLInputElement>('.project-share-data input');
        if (!field) return undefined;
        const found = sharingPackage().slugOf(field.value.replace(/^[^#]*/, ''));
        return (found && found.slug) || null;
    }

    private async draw() {
        const copies = await this.sharing.toutes();
        const { box, text, links, shown } = this;
        const focused = links.contains(document.activeElement) && document.activeElement.getAttribute('aria-label');
        text.textContent = '';
        links.textContent = '';
        this.info.classList.toggle('steami-short-link', !!shown && !this.deleted);
        this.info.classList.toggle('steami-deleted-link', this.deleted);
        if (this.deleted) {
            // The message says it.
        } else if (shown === undefined) {
            add(
                text,
                'p',
                lf("The project is encrypted in this browser, then sent: the service cannot read it. Do not put a password in it."),
            );
            const kept = add(text, 'p', `${lf("The copy is kept for one year after the last opening of the link.")} `);
            addInformation(kept);
        } else if (shown === null) {
            add(text, 'p', lf("The short link could not be created. This longer link holds the whole project."));
        } else {
            const fixed = add(
                text,
                'p',
                `${lf("Later changes are not in this copy. Anyone who has the link can open it.")} `,
            );
            addInformation(fixed);
        }
        if (this.status.textContent !== this.message) this.status.textContent = this.message;
        if (copies.length) this.drawCopies(copies);
        const content = this.info.querySelector('.project-share-content');
        if (content && content.lastElementChild !== box) content.appendChild(box);
        // The buttons are new.
        if (focused)
            for (const button of Array.from(links.querySelectorAll('button')))
                if (button.getAttribute('aria-label') === focused) button.focus();
    }

    private drawCopies(copies: Copy[]) {
        const mine = copies.filter(c => c.projet === this.projectId);
        const others = copies.filter(c => c.projet !== this.projectId);
        const date = new Intl.DateTimeFormat(pxt.Util.userLanguage(), { dateStyle: 'long', timeStyle: 'short' } as any);
        add(this.links, 'h3', lf("Links created in this browser"));
        const list = add(this.links, 'ul');
        for (const copy of [...mine, ...others]) {
            const item = add(list, 'li');
            const label = `${copy.nom || lf("Untitled")}, ${date.format(copy.creeLe)}`;
            const text = add(item, 'span', label);
            if (copy.etat === 'attente') text.append(` (${lf("sending not confirmed")})`);
            else {
                const copyButton = addButton(item, lf("Copy"), () => this.copyLink(copy));
                copyButton.setAttribute('aria-label', `${lf("Copy")}, ${label}`);
            }
            const deleteButton = addButton(item, lf("Delete"), () => this.remove(copy));
            deleteButton.setAttribute('aria-label', `${lf("Delete")}, ${label}`);
            deleteButton.disabled = this.busy;
        }
    }

    private async copyLink(copy: Copy) {
        const link = `${pxt.appTarget.appTheme.shareUrl}${shortHash(copy)}`;
        try {
            await navigator.clipboard.writeText(link);
            this.message = lf("Link copied.");
        } catch (e) {
            // Refused by the browser: to copy by hand.
            this.message = link;
        }
        return this.draw();
    }

    private async remove(copy: Copy) {
        if (this.busy) return;
        this.busy = true;
        this.message = lf("Deleting...");
        await this.draw();
        try {
            await this.sharing.supprimer(copy);
            this.message = lf("The copy is deleted. Its link opens nothing any more.");
            if (copy.slug === this.shown) this.deleted = true;
        } catch (e) {
            this.message = lf("The copy could not be deleted. Try again later.");
        }
        this.busy = false;
        await this.draw();
        // The button is gone, and the focus with it.
        this.status.focus();
    }
}

/** Completes the dialog each time that MakeCode shows it. */
export function completeShareDialog(view: any, sharing: Sharing) {
    const show = view.showShareDialog;
    view.showShareDialog = function (...args: any[]) {
        const result = show.apply(this, args);
        const before = document.querySelector('.steami-sharing');
        let tries = 100;
        const wait = (): void => {
            const info = document.querySelector<HTMLElement>('.project-share-info');
            const header = view.state.header;
            if (info && !(before && info.contains(before))) new ShareDialog(info, sharing, header ? header.id : '');
            else if (tries-- > 0) setTimeout(wait, 50);
        };
        wait();
        return result;
    };
}
