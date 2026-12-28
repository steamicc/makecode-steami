// Runs every example in the simulator of the static site and takes its picture for the cards.
// Usage: pictures.cjs <static folder> [name of an example...]. Fails when a program does not compile, does not become
// blocks (or only partly) or stops.
const fs = require('fs');
const http = require('http');
const os = require('os');
const path = require('path');
const { chromium } = require('playwright');

const site = path.resolve(process.argv[2]);
const pages = path.join(__dirname, '../../pxt-steami/docs/examples');
const pictures = path.join(site, 'docs/static/examples');
const RUN_MS = 4000;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };

const server = http.createServer((request, answer) => {
    const file = path.join(site, decodeURIComponent(new URL(request.url, 'http://x').pathname));
    if (!file.startsWith(site + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) return answer.writeHead(404).end();
    answer.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(answer);
});

// In the page: compile, convert to blocks, then run. Gives the problems.
async function start(code) {
    window.problems = [];
    window.running = false;
    addEventListener('message', event => {
        const message = event.data || {};
        if (message.type === 'debugger' && message.exceptionMessage) window.problems.push(message.exceptionMessage);
        if (message.type === 'status' && message.state === 'running') window.running = true;
    });
    const { compileProgram, compileBlocks } = await pxt.runner.decompileSnippetAsync(code, {});
    const errors = ts.pxtc
        .getProgramDiagnostics(compileProgram)
        .filter(d => d.category === 1 && d.file && /main\.ts/.test(d.file.fileName))
        .map(d => d.messageText.messageText || d.messageText);
    if (errors.length) return errors;
    const blocks = ((compileBlocks || {}).outfiles || {})['main.blocks'] || '';
    if (!/<block/.test(blocks)) return ['no blocks'];
    const doc = new DOMParser().parseFromString(blocks, 'text/xml');
    const grey = [...doc.querySelectorAll('block[type^="typescript_"], shadow[type^="typescript_"]')];
    if (grey.length) return grey.map(b => `no block for ${[...b.children].filter(c => c.tagName === 'field').map(c => c.textContent).join(' ')} ${b.querySelector('mutation')?.outerHTML || ''}`);
    document.body.innerHTML = '<div id="board" style="width:400px"></div>';
    await pxt.runner.simulateAsync(document.getElementById('board'), { code });
    return [];
}

(async () => {
    await new Promise(ready => server.listen(0, '127.0.0.1', ready));
    const base = `http://127.0.0.1:${server.address().port}`;
    fs.mkdirSync(pictures, { recursive: true });
    const asked = process.argv.slice(3);
    const todo = fs.readdirSync(pages).filter(f => f.endsWith('.md') && (!asked.length || asked.includes(f.slice(0, -3))));
    const total = todo.length;
    const failed = [];
    const browser = await chromium.launch({ args: ['--mute-audio'] });
    const work = async () => {
        for (let file; (file = todo.shift()); ) {
            const name = file.slice(0, -3);
            const code = fs.readFileSync(path.join(pages, file), 'utf8').match(/```blocks\n([\s\S]*?)```/)[1];
            const page = await browser.newPage({ viewport: { width: 420, height: 560 }, locale: 'fr-FR' });
            const thrown = [];
            page.on('pageerror', error => thrown.push(error.message));
            try {
                await page.goto(`${base}/docs.html`);
                await page.waitForFunction(() => window.ksRunnerReady);
                await page.evaluate(() => new Promise(ready => ksRunnerReady(ready)));
                let problems = await page.evaluate(start, code);
                if (!problems.length) {
                    await page.waitForFunction(() => window.running, null, { timeout: 20000 });
                    await page.waitForTimeout(RUN_MS);
                    problems = await page.evaluate(() => window.problems);
                    const board = page.frames().find(frame => /simulator\.html/.test(frame.url()));
                    const box = await board.locator('svg').first().boundingBox();
                    // The screen and the LED, in the shape of a card.
                    const height = box.height * 0.68;
                    const width = height * 2;
                    const x = box.x + (box.width - width) / 2;
                    await page.screenshot({ path: path.join(pictures, `${name}.png`), clip: { x, y: box.y + box.height * 0.1, width, height } });
                }
                if (problems.concat(thrown).length) failed.push(`${name}: ${problems.concat(thrown).join(' ; ').slice(0, 300)}`);
            } catch (error) {
                failed.push(`${name}: ${error.message.split('\n')[0]}`);
            }
            await page.close();
        }
    };
    await Promise.all(Array.from({ length: Math.min(12, 1.5 * os.availableParallelism()) }, work));
    await browser.close();
    server.close();
    failed.forEach(line => console.log(`::error::${line}`));
    console.log(`${total - failed.length} examples out of ${total} run.`);
    process.exit(failed.length ? 1 : 0);
})();
