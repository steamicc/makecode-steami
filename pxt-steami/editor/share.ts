import { sharedProject, SharedScript } from './share-format';
import { Copy, SharedProject, Sharing } from './share-package';

/** A copy goes away a year after its last opening: an older link may be dead, a new copy is made. */
const SAFE_AGE = 300 * 24 * 60 * 60 * 1000;

/** Where this browser keeps what each copy holds: { id of the project: { copy, digest } }. */
const SHARED = 'steami-shared';

/** The address of the site and this text make the link. */
export const shortHash = (copy: Copy) => `#p=${copy.slug}`;

/**
 * The link that holds the project: MakeCode opens a project that its address holds (#project:...). It needs
 * no server.
 */
export async function projectHash(project: SharedProject): Promise<string> {
    const bytes = await pxt.lzmaCompressAsync(JSON.stringify(project));
    let text = '';
    // one by one: too many arguments for fromCharCode in a big project. LZMA gives signed bytes.
    for (let i = 0; i < bytes.length; i++) text += String.fromCharCode(bytes[i] & 0xff);
    return `#project:${btoa(text)}`;
}

/** A QR code cannot hold a long link. */
function answer(id: string, hash: string, short: boolean) {
    pxt.appTarget.appTheme.qrCode = short;
    return { id, shortid: hash, meta: {} };
}

async function digestOf(project: SharedProject): Promise<string> {
    const bytes = new TextEncoder().encode(JSON.stringify(project));
    const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
    return pxt.U.toHex(digest);
}

type Shared = Record<string, { copy: string; digest: string }>;

const readShared = (): Shared => pxt.Util.jsonTryParse(pxt.storage.getLocal(SHARED)) || {};

/** The copy that already holds this project: without it, each click would leave one more on the service. */
async function sameCopy(sharing: Sharing, id: string, digest: string): Promise<Copy | undefined> {
    const last = readShared()[id];
    if (!last || last.digest !== digest) return undefined;
    return (await sharing.toutes()).find(
        c => c.id === last.copy && c.etat === 'en-ligne' && Date.now() - c.creeLe < SAFE_AGE,
    );
}

async function rememberCopy(sharing: Sharing, id: string, copy: Copy, digest: string) {
    const known = new Set((await sharing.toutes()).map(c => c.id));
    const shared = readShared();
    for (const project of Object.keys(shared)) if (!known.has(shared[project].copy)) delete shared[project];
    shared[id] = { copy: copy.id, digest };
    pxt.storage.setLocal(SHARED, JSON.stringify(shared));
}

/** Without storage, a project that did not change only gets another copy. */
async function orNothing<T>(what: Promise<T>): Promise<T | undefined> {
    try {
        return await what;
    } catch (e) {
        pxt.debug(`sharing: ${e}`);
        return undefined;
    }
}

/** Gives a short link, or undefined when the service does not answer. */
function shortLinks(sharing: Sharing) {
    const sendings = new Map<string, Promise<unknown>>();
    const failed = new Map<string, { digest: string; again: unknown }>();

    async function send(script: SharedScript, project: SharedProject) {
        const digest = await orNothing(digestOf(project));
        const same = digest && (await orNothing(sameCopy(sharing, script.id, digest)));
        if (same) return same;
        // The answer alone may be lost: the same copy is sent again, not another one.
        const last = failed.get(script.id);
        const { copie, code, reprise } = await sharing.creer(
            { id: script.id, etiquette: script.name, ...project },
            last && digest && last.digest === digest ? last.again : undefined,
        );
        failed.delete(script.id);
        if (!copie && digest && reprise) failed.set(script.id, { digest, again: reprise });
        // MakeCode then says that the project is too big.
        if (code === 'trop-grand') throw Object.assign(new Error(code), { statusCode: 413 });
        if (copie && digest) await orNothing(rememberCopy(sharing, script.id, copie, digest));
        return copie;
    }

    return (script: SharedScript, project: SharedProject): Promise<Copy | undefined> => {
        // One at a time for a project: the package gives the copy on its way, which may hold an older version.
        const before = sendings.get(script.id) || Promise.resolve();
        const sending = before.catch(() => undefined).then(() => send(script, project));
        sendings.set(script.id, sending);
        return sending;
    };
}

/**
 * This site has no server of MakeCode: a project is shared by a short link to an encrypted copy, or, without
 * the sharing service, by the link that holds it.
 */
export function shareProjects(sharing: Sharing | null) {
    const post = pxt.Cloud.privatePostAsync;
    const shortLink = sharing && shortLinks(sharing);
    (pxt.Cloud as any).privatePostAsync = async (path: string, data: any, live?: boolean) => {
        if (path !== 'scripts') return post(path, data, live);
        const script: SharedScript = data;
        const project = sharedProject(script);
        const copy = shortLink && (await shortLink(script, project));
        // MakeCode writes `id` in the history of the project, which goes with the saved file: not the link.
        if (copy) return answer(copy.id, shortHash(copy), true);
        const hash = await projectHash(project);
        return answer(hash, hash, false);
    };
}

/**
 * MakeCode gives the last link again when it believes that the project did not change, even if its copy is
 * deleted: it always asks here instead.
 */
export function alwaysAsk(view: any) {
    const publish = view.publishCurrentHeaderAsync;
    view.publishCurrentHeaderAsync = function (...args: any[]) {
        const header = this.state.header;
        if (header) header.pubCurrent = false;
        return publish.apply(this, args);
    };
}
