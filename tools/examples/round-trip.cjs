// Opens every example in the editor of the static site, which turns it into blocks and back into JavaScript, and checks
// that the program is still the same: the student runs what comes back, not the text of the page.
// Usage: round-trip.cjs <static folder> [name of an example...]. Fails when a number, a colour, a text or a call is lost,
// or when a variable of the program becomes a variable of one function.
const fs = require('fs');
const http = require('http');
const os = require('os');
const path = require('path');
const { chromium } = require('playwright');

const site = path.resolve(process.argv[2]);
const pages = path.join(site, 'docs/examples');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };

const server = http.createServer((request, answer) => {
    let file = path.join(site, decodeURIComponent(new URL(request.url, 'http://x').pathname));
    if (file.endsWith(path.sep)) file += 'index.html';
    if (!file.startsWith(site + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) return answer.writeHead(404).end();
    answer.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(answer);
});

const TEXT = /"(?:\\.|[^"\\])*"/g;
// What the blocks write in another way: the empty texts, 0 and 1 (`x -= 1` becomes `x += 0 - 1`), and screen.color(),
// which becomes the number of the colour. A variable may get another name: only the name of the call counts.
function parts(code) {
    const bare = code.replace(TEXT, '""');
    return [
        ...(code.match(TEXT) || []).filter(t => t !== '""'),
        ...(bare.match(/(?<![\w.])(?:0x[0-9a-f]+|\d+(?:\.\d+)?)\b/gi) || []).map(Number).filter(n => n > 1 || n % 1),
        ...(bare.match(/\.\w+(?=\()/g) || []).filter(c => c !== '.color'),
    ];
}

function missing(from, to) {
    const left = [...to];
    return from.filter(part => {
        const i = left.indexOf(part);
        if (i >= 0) left.splice(i, 1);
        return i < 0;
    });
}

const names = (code, start) => new Set([...code.matchAll(new RegExp(`^${start}let (\\w+)`, 'gm'))].map(m => m[1]));

function problems(before, after) {
    const [a, b] = [parts(before), parts(after)];
    const found = [];
    if (missing(a, b).length) found.push(`lost: ${missing(a, b).join(', ')}`);
    if (missing(b, a).length) found.push(`new: ${missing(b, a).join(', ')}`);
    const [global, inside] = [names(after, ''), names(after, '[ \\t]+')];
    const local = [...names(before, '')].filter(n => inside.has(n) && !global.has(n));
    if (local.length) found.push(`no longer global: ${local.join(', ')}`);
    return found;
}

(async () => {
    await new Promise(ready => server.listen(0, '127.0.0.1', ready));
    const base = `http://127.0.0.1:${server.address().port}`;
    const asked = process.argv.slice(3);
    const todo = fs.readdirSync(pages).filter(f => f.endsWith('.md') && (!asked.length || asked.includes(f.slice(0, -3))));
    const total = todo.length;
    const failed = [];
    const browser = await chromium.launch({ args: ['--mute-audio'] });
    const comesBack = async name => {
        // A context for each example: the editor keeps the projects in the browser.
        const context = await browser.newContext({ viewport: { width: 1280, height: 760 }, locale: 'fr-FR' });
        try {
            const page = await context.newPage();
            await page.route(url => url.host === 'jacdac.github.io', route => route.abort());
            await page.goto(`${base}/index.html#example:/examples/${name}`);
            await page.waitForSelector('.blocklyBlockCanvas .blocklyText', { timeout: 60000 });
            await page.locator('.javascript-menuitem').first().click();
            const read = () => window.monaco?.editor.getModels().find(m => /main\.ts$/.test(m.uri.path))?.getValue();
            const code = await (await page.waitForFunction(read, null, { timeout: 30000 })).jsonValue();
            return code;
        } finally {
            await context.close();
        }
    };
    const work = async () => {
        for (let file; (file = todo.shift()); ) {
            const name = file.slice(0, -3);
            const code = fs.readFileSync(path.join(pages, file), 'utf8').match(/```blocks\n([\s\S]*?)```/)[1];
            let found;
            // A second time before failing: a slow page is not a program that changes.
            for (let attempt = 0; attempt < 2 && (!found || found.length); attempt++) {
                try {
                    found = problems(code, await comesBack(name));
                } catch (error) {
                    found = [error.message.split('\n')[0]];
                }
            }
            if (found.length) failed.push(`${name}: ${found.join(' ; ').slice(0, 300)}`);
        }
    };
    await Promise.all(Array.from({ length: Math.min(10, 1.5 * os.availableParallelism()) }, work));
    await browser.close();
    server.close();
    failed.forEach(line => console.log(`::error::${line}`));
    console.log(`${total - failed.length} examples out of ${total} stay the same through the blocks.`);
    process.exit(failed.length ? 1 : 0);
})();
