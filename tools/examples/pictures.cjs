// Runs every example in the simulator of the static site, and makes the pictures of the cards: the drawing of the wiki
// or of this folder that banners.json names, or else a picture of the simulator.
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
const banners = JSON.parse(fs.readFileSync(path.join(__dirname, 'banners.json')));
const WIKI = `https://raw.githubusercontent.com/steamicc/wiki_steami/${banners.wiki}/static/img/software`;
for (const { id, banner } of JSON.parse(fs.readFileSync(path.join(__dirname, 'own.json')))) banners.examples[id] = banner;
const drawn = new Set(Object.keys(banners.examples).map(id => id.replace(/\//g, '-')));
const CARD = { width: 600, height: 300, margin: 14 };
const RUN_MS = 4000;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };

const server = http.createServer((request, answer) => {
    const file = path.join(site, decodeURIComponent(new URL(request.url, 'http://x').pathname));
    if (!file.startsWith(site + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) return answer.writeHead(404).end();
    answer.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(answer);
});

// In the page: compile, convert to blocks, then run. Gives the problems.
async function start({ code, packages }) {
    window.problems = [];
    window.running = false;
    addEventListener('message', event => {
        const message = event.data || {};
        if (message.type === 'debugger' && message.exceptionMessage) window.problems.push(message.exceptionMessage);
        if (message.type === 'status' && message.state === 'running') window.running = true;
    });
    const { compileProgram, compileBlocks } = await pxt.runner.decompileSnippetAsync(code, { package: packages.join() });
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
    await pxt.runner.simulateAsync(document.getElementById('board'), { code, dependencies: packages });
    return [];
}

// In the page: the drawing without its white edges, whole, on a card, whose shape is not the same.
async function fit({ data, width, height, margin }) {
    const image = new Image();
    image.src = `data:image/webp;base64,${data}`;
    await image.decode();
    const whole = Object.assign(document.createElement('canvas'), { width: image.width, height: image.height }).getContext('2d');
    whole.fillStyle = '#fff';
    whole.fillRect(0, 0, image.width, image.height);
    whole.drawImage(image, 0, 0);
    const dots = whole.getImageData(0, 0, image.width, image.height).data;
    let [left, right, top, bottom] = [image.width, 0, image.height, 0];
    for (let y = 0; y < image.height; y++)
        for (let x = 0; x < image.width; x++) {
            const i = 4 * (y * image.width + x);
            if (Math.min(dots[i], dots[i + 1], dots[i + 2]) > 245) continue;
            [left, right, top, bottom] = [Math.min(left, x), Math.max(right, x + 1), Math.min(top, y), Math.max(bottom, y + 1)];
        }
    const canvas = Object.assign(document.createElement('canvas'), { width, height });
    const pen = canvas.getContext('2d');
    pen.fillStyle = '#fff';
    pen.fillRect(0, 0, width, height);
    const scale = Math.min((width - 2 * margin) / (right - left), (height - 2 * margin) / (bottom - top));
    const [w, h] = [(right - left) * scale, (bottom - top) * scale];
    pen.imageSmoothingQuality = 'high';
    pen.drawImage(image, left, top, right - left, bottom - top, (width - w) / 2, (height - h) / 2, w, h);
    return canvas.toDataURL('image/webp', 0.85).split(',')[1];
}

// drawings/x is in this folder; the others are in the wiki.
async function drawing(name) {
    if (name.startsWith('drawings/')) return fs.readFileSync(path.join(__dirname, `${name}.webp`));
    // The server fails now and then: try again, unless it says that the drawing does not exist.
    for (let attempt = 1; ; attempt++) {
        let problem;
        try {
            const answer = await fetch(`${WIKI}/${name}-banniere.webp`);
            if (answer.ok) return Buffer.from(await answer.arrayBuffer());
            problem = answer.status;
        } catch (error) {
            problem = error.message;
        }
        if (problem === 404 || attempt === 5) throw new Error(`${name}: cannot get this drawing of the wiki (${problem})`);
        await new Promise(done => setTimeout(done, 1000 * 2 ** attempt));
    }
}

async function drawings(browser) {
    const page = await browser.newPage();
    const draw = async name => {
        const data = (await drawing(name)).toString('base64');
        const card = await page.evaluate(fit, { data, ...CARD });
        fs.writeFileSync(path.join(pictures, `${name.replace('/', '-')}.webp`), Buffer.from(card, 'base64'));
    };
    const names = [...new Set(Object.values(banners.examples))];
    while (names.length) await Promise.all(names.splice(0, 12).map(draw));
    await page.close();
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
    await drawings(browser);
    const work = async () => {
        for (let file; (file = todo.shift()); ) {
            const name = file.slice(0, -3);
            const text = fs.readFileSync(path.join(pages, file), 'utf8');
            const code = text.match(/```blocks\n([\s\S]*?)```/)[1];
            const packages = (text.match(/```package\n([\s\S]*?)```/)?.[1] || '').split('\n').filter(Boolean);
            const page = await browser.newPage({ viewport: { width: 420, height: 560 }, locale: 'fr-FR' });
            // The panel of the Jacdac modules is another site, with its own errors.
            await page.route(url => url.host === 'jacdac.github.io', route => route.abort());
            const thrown = [];
            page.on('pageerror', error => thrown.push(error.message));
            try {
                await page.goto(`${base}/docs.html`);
                await page.waitForFunction(() => window.ksRunnerReady);
                await page.evaluate(() => new Promise(ready => ksRunnerReady(ready)));
                let problems = await page.evaluate(start, { code, packages });
                if (!problems.length) {
                    await page.waitForFunction(() => window.running, null, { timeout: 20000 });
                    await page.waitForTimeout(RUN_MS);
                    problems = await page.evaluate(() => window.problems);
                }
                if (!problems.length && !drawn.has(name)) {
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
