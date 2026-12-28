// The links to a shared project, without a browser: see tools/sharing/try.cjs for the rest. Run by `make test-usb`,
// which builds what is loaded here.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const posted = [];
const stored = {};
global.pxt = {
    debug: () => {},
    HISTORY_FILE: '_history',
    CONFIG_NAME: 'pxt.json',
    CLOUD_ID: 'pxt/',
    appTarget: { id: 'steami', versions: { target: '1.0.0' }, appTheme: {} },
    // the real one gives signed bytes
    lzmaCompressAsync: async text => Int8Array.from(Buffer.from(text)),
    Cloud: { privatePostAsync: async (...args) => (posted.push(args), 'server') },
    storage: { getLocal: key => stored[key], setLocal: (key, value) => (stored[key] = value) },
    U: { toHex: bytes => Buffer.from(bytes).toString('hex') },
    Util: {
        jsonTryParse(text) {
            try {
                return JSON.parse(text);
            } catch (e) {
                return undefined;
            }
        },
    },
};
const editor = path.join(__dirname, '..');
(0, eval)(fs.readFileSync(path.join(editor, 'prepend/sharing.js'), 'utf8').replace('var SteamiSharing =', 'globalThis.SteamiSharing ='));
const built = path.join(editor, '../built/editor');
const { shareProjects, alwaysAsk } = require(path.join(built, 'share.js'));
const { format, sharedProject } = require(path.join(built, 'share-format.js'));

const files = { 'main.ts': 'console.log("été")', 'pxt.json': '{"files":["main.ts"]}', _history: 'long' };
const script = { id: 'p1', name: 'Été', editor: 'blocksprj', text: JSON.stringify(files) };
const server = pxt.Cloud.privatePostAsync;
const share = sharing => {
    pxt.Cloud.privatePostAsync = server;
    shareProjects(sharing);
    return pxt.Cloud.privatePostAsync('scripts', script);
};

test('without the service, the link holds the files of the project, without their history', async () => {
    for (const sharing of [null, { creer: async () => ({ code: 'reseau' }), toutes: async () => [] }]) {
        const { id, shortid } = await share(sharing);
        assert.equal(id, shortid);
        assert.match(id, /^#project:[\w+/=]+$/); // what MakeCode reads in an address
        const project = JSON.parse(Buffer.from(id.split(':')[1], 'base64').toString());
        assert.equal(project.meta.name, 'Été');
        assert.equal(project.meta.cloudId, 'pxt/steami');
        assert.deepEqual(JSON.parse(project.source), { 'main.ts': files['main.ts'], 'pxt.json': files['pxt.json'] });
        assert.equal(pxt.appTarget.appTheme.qrCode, false);
    }
    assert.equal(posted.length, 0);
});

test('with the service, the link is short, and MakeCode only keeps the number of the copy', async () => {
    const answer = await share({ creer: async () => ({ copie: { id: 'number', slug: 'secret' } }), toutes: async () => [] });
    assert.deepEqual(answer, { id: 'number', shortid: '#p=secret', meta: {} });
    assert.equal(pxt.appTarget.appTheme.qrCode, true);
});

test('a project that is too big: MakeCode says so', async () => {
    await assert.rejects(share({ creer: async () => ({ code: 'trop-grand' }), toutes: async () => [] }), { statusCode: 413 });
});

test('the other requests go to the server', async () => {
    await share(null);
    assert.equal(await pxt.Cloud.privatePostAsync('other', { a: 1 }), 'server');
    assert.deepEqual(posted, [['other', { a: 1 }, undefined]]);
});

test('the same link again, only for the same content, while its copy is online and recent', async () => {
    let copies = [];
    const sharing = {
        async creer({ id }) {
            const copie = { id: `n${copies.length}`, slug: `s${copies.length}`, projet: id, etat: 'en-ligne', creeLe: Date.now() };
            copies = [copie, ...copies];
            return { copie };
        },
        toutes: async () => copies,
    };
    const link = async (change = {}) => {
        pxt.Cloud.privatePostAsync = server;
        shareProjects(sharing);
        return (await pxt.Cloud.privatePostAsync('scripts', { ...script, ...change })).shortid;
    };
    const first = await link();
    assert.equal(await link(), first);
    // The history grows with each sharing: it is not in the copy.
    assert.equal(await link({ text: JSON.stringify({ ...files, _history: 'longer' }) }), first);
    assert.notEqual(await link({ id: 'p2' }), first);
    assert.equal(await link(), first, 'another project was shared meanwhile');
    const renamed = await link({ name: 'Hiver' });
    assert.notEqual(renamed, first);
    const changed = await link({ text: JSON.stringify({ ...files, 'main.ts': '' }) });
    assert.notEqual(changed, renamed);
    for (const change of [{ etat: 'attente' }, { creeLe: Date.now() - 366 * 24 * 3600 * 1000 }]) {
        const last = await link();
        copies = copies.map(c => ({ ...c, ...change }));
        assert.notEqual(await link(), last);
    }
    const last = await link();
    copies = copies.map(c => ({ ...c, id: `other-${c.id}` })); // deleted
    assert.notEqual(await link(), last);
    assert.ok(!stored['steami-shared'].includes('"s'), 'no secret of a link there');
});

test('changed during a slow sending: the next link holds the new version', async () => {
    const copies = [];
    const waiting = [];
    let sending;
    // As the package does: the copy on its way for this project, whatever is asked.
    const creer = ({ id, source }) =>
        (sending ??= new Promise(done => waiting.push(done)).then(() => {
            sending = undefined;
            const copie = { id: `c${copies.length}`, slug: source, projet: id, etat: 'en-ligne', creeLe: Date.now() };
            copies.push(copie);
            return { copie };
        }));
    pxt.Cloud.privatePostAsync = server;
    shareProjects({ creer, toutes: async () => copies });
    const post = main => pxt.Cloud.privatePostAsync('scripts', { ...script, id: 'slow', text: JSON.stringify({ 'main.ts': main }) });
    const links = [post('old'), post('new'), post('new')];
    const timer = setInterval(() => waiting.splice(0).forEach(done => done()), 5);
    const [old, ...news] = (await Promise.all(links)).map(l => l.shortid);
    clearInterval(timer);
    assert.match(old, /old/);
    for (const link of news) assert.match(link, /new/);
    assert.equal(copies.length, 2);
});

test('a storage that refuses does not prevent the sharing; a failed copy is sent again, not another one', async () => {
    const { storage } = pxt;
    const refuse = () => {
        throw new Error('quota');
    };
    pxt.storage = { getLocal: refuse, setLocal: refuse };
    const copie = { id: 'number', slug: 'secret' };
    assert.equal((await share({ creer: async () => ({ copie }), toutes: async () => [] })).shortid, '#p=secret');
    pxt.storage = storage;
    const asked = [];
    const creer = async (_, again) => (asked.push(again), again ? { copie } : { code: 'reseau', reprise: 'prepared' });
    assert.match((await share({ creer, toutes: async () => [] })).shortid, /^#project:/);
    assert.equal((await pxt.Cloud.privatePostAsync('scripts', script)).shortid, '#p=secret');
    assert.deepEqual(asked, [undefined, 'prepared']);
});

test('MakeCode never answers by itself with the last link', async () => {
    const view = {
        state: { header: { pubId: '#p=dead', pubCurrent: true } },
        async publishCurrentHeaderAsync() {
            return this.state.header.pubCurrent;
        },
    };
    alwaysAsk(view);
    assert.equal(await view.publishCurrentHeaderAsync(), false);
});

test('what a copy holds comes back; what is not a project of this editor is refused', async () => {
    const project = sharedProject(script);
    assert.deepEqual(await format.lire(await format.compresser(project)), project);
    const read = content => SteamiSharing.compress(new TextEncoder().encode(JSON.stringify(content))).then(format.lire);
    const good = { v: 1, app: 'makecode', projet: project };
    await read(good);
    await assert.rejects(read({ ...good, v: 2 }), { code: 'version' });
    for (const bad of [
        null,
        { v: 1, nom: 'Python', fichiers: [['main.py', '']] },
        { ...good, projet: null },
        { ...good, projet: { ...project, meta: { ...project.meta, cloudId: 'pxt/microbit' } } },
        { ...good, projet: { ...project, source: '{"main.ts":""}' } },
        { ...good, projet: { ...project, source: '{"main.ts":1,"pxt.json":"{\\"files\\":[]}"}' } },
    ])
        await assert.rejects(read(bad), { code: 'illisible' });
    await assert.rejects(format.compresser({ ...project, source: 'x'.repeat(9e6) }), { code: 'trop-grand' });
});
