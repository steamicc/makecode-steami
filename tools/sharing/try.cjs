// Shares projects in the editor of the static site, opens their links in a new browser, and deletes their copies, with
// the real sharing service, in Docker, that keeps everything in memory.
// Usage: try.cjs <static folder> [chromium|firefox|webkit]
// The site may be closed (editor/sharing.json): its setting is replaced here by the one of the test.
const assert = require('assert/strict');
const { execFileSync } = require('child_process');
const fs = require('fs');
const http = require('http');
const path = require('path');
const playwright = require('../examples/node_modules/playwright');

const site = path.resolve(process.argv[2]);
const engine = process.argv[3] || 'chromium';
// The version in production (https://github.com/steamicc/micropython-steami-editor, apps/partage).
const SERVICE = 'ghcr.io/steamicc/steami-partage:2026.12.1';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };
const TIMEOUT = 40000;

let setting = null;
const server = http.createServer((request, answer) => {
    let file = path.join(site, decodeURIComponent(new URL(request.url, 'http://x').pathname));
    if (file.endsWith(path.sep)) file += 'index.html';
    if (!file.startsWith(site + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) return answer.writeHead(404).end();
    answer.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
    if (path.basename(file) !== 'editor.js') return fs.createReadStream(file).pipe(answer);
    const code = fs.readFileSync(file, 'utf8');
    const changed = code.replace(/var sharing_default = (null|\{[^}]*\});/, () => `var sharing_default = ${JSON.stringify(setting)};`);
    assert.notEqual(changed, code.replace('var sharing_default =', ''), 'no setting in editor.js');
    assert.match(changed, /var sharing_default = /, 'no setting in editor.js');
    return answer.end(changed);
});

// Accents, emoji, and a file of its own.
const FILES = {
    'main.ts': '// Été : 21,5 °C 🌡\nlet compteur = 0\nbasic()\nfunction basic() {\n    compteur += 1\n}\n',
    'main.blocks': '',
    'notes.md': '# Notes d’élève 🎒\n',
    'README.md': '',
};

(async () => {
    await new Promise(ready => server.listen(0, '127.0.0.1', ready));
    const base = `http://localhost:${server.address().port}`;
    const docker = (...args) => execFileSync('docker', args, { encoding: 'utf8' }).trim();
    // Before the container: nothing would stop it if this fails.
    const browser = await playwright[engine].launch();
    const service = docker('run', '-d', '--rm', '-p', '127.0.0.1::8080', '-e', 'STOCKAGE=memoire', '-e', `ORIGINES=${base}`, SERVICE);
    const address = `http://${docker('port', service, '8080').split('\n')[0]}`;
    const local = link => link.replace('https://makecode.steami.cc', base);

    /** A new browser: nothing is kept from the others. */
    async function open(url, locale = 'fr-FR') {
        const context = await browser.newContext({ locale });
        context.setDefaultTimeout(TIMEOUT);
        const page = await context.newPage();
        page.problems = [];
        // Not an error: the browser says that it draws later. WebKit gives it as one.
        page.on('pageerror', e => /ResizeObserver loop/.test(e.message) || page.problems.push(e.message));
        await page.goto(url);
        await page.waitForFunction(() => !document.getElementById('loading'), null, { timeout: TIMEOUT });
        return page;
    }

    /** Opens a project by the way of MakeCode, its long link. */
    async function newProject(page, name, files = FILES) {
        const config = { name, dependencies: { core: '*' }, files: Object.keys(files), preferredEditor: 'tsprj' };
        await page.evaluate(
            async ([name, files]) => {
                const project = {
                    meta: { cloudId: `${pxt.CLOUD_ID}${pxt.appTarget.id}`, editor: 'tsprj', name, targetVersions: pxt.appTarget.versions },
                    source: JSON.stringify(files),
                };
                const bytes = await pxt.lzmaCompressAsync(JSON.stringify(project));
                location.hash = `#project:${btoa(Array.from(bytes, b => String.fromCharCode(b & 255)).join(''))}`;
            },
            [name, { ...files, 'pxt.json': JSON.stringify(config, null, 4) }],
        );
        await shown(page, name);
    }
    const nameField = page => page.locator('#fileNameInput2');
    const shown = (page, name) =>
        page.waitForFunction(name => (document.querySelector('#fileNameInput2') || {}).value === name, name, { timeout: TIMEOUT });

    /** The projects of this browser, by name, as MakeCode keeps them. */
    const projects = page =>
        page.evaluate(async () => {
            // Not the marks of the projects that MakeCode copied from the last major version.
            const names = (await indexedDB.databases()).map(b => b.name).filter(name => !name.startsWith('__pxt_idb_migration'));
            const found = [];
            for (const name of names) {
                const db = await new Promise((ok, no) => Object.assign(indexedDB.open(name), { onsuccess: e => ok(e.target.result), onerror: no }));
                const all = async store => new Promise(ok => (db.transaction(store).objectStore(store).getAll().onsuccess = e => ok(e.target.result)));
                const stores = [...db.objectStoreNames];
                const [headers, texts] = [stores.find(s => /header/i.test(s)), stores.find(s => /text/i.test(s))];
                if (headers && texts) {
                    const contents = await all(texts);
                    for (const h of await all(headers)) found.push({ name: h.name, header: h, files: (contents.find(t => t.id === h.id) || {}).files });
                }
                db.close();
            }
            return found;
        });

    const dialog = page => page.locator('.project-share-info');
    // In English until the translations of MakeCode are there: they come from its server.
    const shareButton = page => page.locator('.share-button, [aria-label="Partager le projet"], [aria-label="Share Project"]').first();
    async function startSharing(page) {
        await shareButton(page).click();
        await dialog(page).locator('.steami-sharing').waitFor();
    }
    async function share(page) {
        await startSharing(page);
        await page.locator('.share-publish-button').click();
        return dialog(page).locator('.project-share-data input').inputValue();
    }
    const closeDialog = async page => {
        await page.locator('.common-modal-close button').click();
        await dialog(page).waitFor({ state: 'detached' });
    };
    const copies = page => dialog(page).locator('.steami-sharing li');
    const message = page => page.locator('dialog.steami-opening p');

    const tests = {
        async 'closed: the link holds the project, and nothing else shows'() {
            const page = await open(base);
            await newProject(page, 'Fermé');
            await shareButton(page).click();
            await page.locator('.share-publish-button').click();
            assert.match(await dialog(page).locator('.project-share-data input').inputValue(), /#project:/);
            assert.equal(await page.locator('.steami-sharing').count(), 0);
            return page;
        },
        async 'shared, then opened as it was in a new browser, over another project'() {
            const page = await open(base);
            await newProject(page, 'Été 🌡');
            await startSharing(page);
            await dialog(page).getByText('le service ne peut pas le lire').waitFor();
            await closeDialog(page);
            const link = await share(page);
            assert.match(link, /^https:\/\/makecode\.steami\.cc\/#p=[A-Za-z0-9]{22}$/);
            await dialog(page).locator('.project-qrcode').waitFor();
            assert.equal(await copies(page).count(), 1);
            const again = copies(page).getByRole('button', { name: /^Copier/ });
            await again.focus();
            await page.keyboard.press('Enter');
            await page.locator('.steami-sharing-message:not(:empty)').waitFor();
            assert.ok(await again.evaluate(button => button === document.activeElement), 'the focus stays');
            await closeDialog(page);
            assert.equal(await share(page), link, 'the same link while nothing changes');
            const [before] = await projects(page);
            // The history goes with a saved file: no secret of a link there.
            assert.ok(!JSON.stringify(before.files).includes(link.split('#p=')[1]));

            const other = await open(base);
            await newProject(other, 'Autre');
            await other.evaluate(hash => (location.hash = hash), link.slice(link.indexOf('#')));
            await shown(other, 'Été 🌡');
            const after = await projects(other);
            assert.deepEqual(after.map(p => p.name).sort(), ['Autre', 'Été 🌡'].sort());
            const opened = after.find(p => p.name === 'Été 🌡');
            assert.equal(opened.header.editor, before.header.editor);
            for (const name of Object.keys(FILES)) assert.equal(opened.files[name], before.files[name], name);
            // MakeCode writes its version in each project that it publishes.
            const config = project => ({ ...JSON.parse(project.files['pxt.json']), targetVersions: null });
            assert.deepEqual(config(opened), config(before));
            assert.ok(!other.url().includes('#p='));
            // Again, once MakeCode is idle: the Back button does not open it once more.
            await other.waitForTimeout(2000);
            await other.evaluate(hash => (location.hash = hash), link.slice(link.indexOf('#')));
            const three = async () => (await projects(other)).length === 3;
            for (let tries = 100; !(await three()); tries--) {
                assert.ok(tries, 'not opened again');
                await other.waitForTimeout(200);
            }
            await other.waitForTimeout(2000);
            await other.goBack().catch(() => {});
            await other.waitForTimeout(3000);
            assert.ok(await three());

            const fresh = await open(local(link));
            await shown(fresh, 'Été 🌡');
            assert.deepEqual((await projects(fresh)).map(p => p.name), ['Été 🌡']);
            return page;
        },
        async 'deleted: the link opens nothing, and the next one is new'() {
            const page = await open(base);
            await newProject(page, 'Supprimé');
            const link = await share(page);
            await copies(page).getByRole('button', { name: /^Supprimer/ }).click();
            await dialog(page).getByText('La copie est supprimée').waitFor();
            assert.ok(!(await dialog(page).locator('.project-share-data').isVisible()));
            assert.equal(await copies(page).count(), 0);
            const other = await open(local(link));
            await message(other).getByText('Cette copie a été supprimée').waitFor();
            assert.deepEqual(await projects(other), []);
            assert.ok(!other.url().includes('#p='));
            await page.reload();
            await page.waitForFunction(() => !document.getElementById('loading'));
            await shown(page, 'Supprimé');
            assert.notEqual(await share(page), link);
            return page;
        },
        async 'the service does not answer: a long link, then a short one'() {
            const page = await open(base);
            await newProject(page, 'Panne');
            await page.route(`${address}/**`, route => route.abort());
            const link = await share(page);
            assert.match(link, /#project:/);
            await dialog(page).getByText('Ce lien, plus long').waitFor();
            assert.ok(!(await dialog(page).locator('.project-qrcode').isVisible()));
            await closeDialog(page);
            await page.unroute(`${address}/**`);
            assert.match(await share(page), /#p=/);
            const other = await open(local(link));
            await shown(other, 'Panne');
            return page;
        },
        async 'links that open nothing: a message, and no project'() {
            const page = await open(`${base}/#p=trop-court`);
            await message(page).getByText('incomplet').waitFor();
            await page.keyboard.press('Escape');
            await message(page).waitFor({ state: 'hidden' });
            await page.evaluate(() => (location.hash = `#p=${'A'.repeat(22)}`));
            await message(page).getByText('Aucun projet à ce lien').waitFor();
            await page.getByRole('button', { name: 'Fermer' }).last().click();
            await page.route(`${address}/**`, route => route.abort());
            await page.evaluate(() => (location.hash = `#p=${'B'.repeat(22)}`));
            await message(page).getByText('Le lien reste dans l’adresse').waitFor();
            assert.match(page.url(), /#p=B{22}$/);
            await page.unroute(`${address}/**`);
            await page.getByRole('button', { name: 'Réessayer' }).click();
            await message(page).getByText('Aucun projet à ce lien').waitFor();
            assert.deepEqual(await projects(page), []);
            return page;
        },
        async 'a link given while MakeCode writes its own address is not lost'() {
            const page = await open(base);
            // Two ways, before and during the reading of the copy.
            for (const write of ["history.replaceState(null, '', '#editor')", "location.hash = '#editor'", "setTimeout(() => (location.hash = '#editor'))"]) {
                await page.evaluate(`location.hash = '#p=${'A'.repeat(22)}'; ${write}`);
                await message(page).getByText('Aucun projet à ce lien').waitFor();
                await page.keyboard.press('Escape');
                await message(page).waitFor({ state: 'hidden' });
            }
            return page;
        },
        async 'in English'() {
            const page = await open(base, 'en-US');
            await newProject(page, 'English');
            await startSharing(page);
            await dialog(page).getByText('the service cannot read it').waitFor();
            assert.equal(await dialog(page).getByText('Sharing and data').getAttribute('href'), 'sharing-and-data.html');
            return page;
        },
    };

    let failed = 0;
    try {
        for (let tries = 50; ; tries--) {
            if (await fetch(`${address}/sante`).then(r => r.ok, () => false)) break;
            assert.ok(tries, 'the service does not start');
            await new Promise(r => setTimeout(r, 200));
        }
        const run = async ([name, test]) => {
            try {
                const page = await test();
                assert.deepEqual(page.problems, []);
                console.log(`ok   ${name}`);
            } catch (e) {
                failed++;
                console.log(`FAIL ${name}\n${e.stack}`);
                if (process.env.SCREENSHOTS) for (const [i, p] of browser.contexts().flatMap(c => c.pages()).entries()) await p.screenshot({ path: path.join(process.env.SCREENSHOTS, `${engine}-${failed}-${i}.png`) });
            }
        };
        const [closed, ...others] = Object.entries(tests);
        await run(closed);
        setting = { adresse: address, responsable: 'Test', contact: 'test@example.org', joursJournaux: 1 };
        // Two at a time: the editor is heavy.
        for (let i = 0; i < others.length; i += 2) await Promise.all(others.slice(i, i + 2).map(run));
    } finally {
        await browser.close();
        docker('stop', '-t', '1', service);
        server.close();
    }
    process.exitCode = failed ? 1 : 0;
})();
