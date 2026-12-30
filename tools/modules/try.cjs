// Runs a program that reads a Jacdac module in the editor of the site, without the module, with it, then without it
// again, and checks what the pupil reads under the board and in the console.
// Usage: try.cjs <static folder, or address of a site> [folder for the pictures]
const assert = require('assert/strict');
const fs = require('fs');
const http = require('http');
const path = require('path');
const { chromium } = require('../examples/node_modules/playwright');

const [target, pictures] = process.argv.slice(2);
const site = path.resolve(target);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };
const TIMEOUT = 40000;

const server = http.createServer((request, answer) => {
    let file = path.join(site, decodeURIComponent(new URL(request.url, 'http://x').pathname));
    if (file.endsWith(path.sep)) file += 'index.html';
    if (!file.startsWith(site + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) return answer.writeHead(404).end();
    answer.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(answer);
});

// The LED has no value to read: its absence must be told too.
const CODE = `forever(function () {
    console.logValue("light", modules.lightLevel1.lightLevel())
    modules.led1.setAll(0xff0000)
    pause(500)
})
`;
const LANGUAGES = {
    fr: {
        both: '⚠️ Module absent : capteur de lumière 1, module LED 1',
        led: '⚠️ Module absent : module LED 1',
        missing: 'Module Jacdac « capteur de lumière 1 » absent',
        missingLed: 'Module Jacdac « module LED 1 » absent',
        unplugged: 'Module Jacdac « capteur de lumière 1 » débranché',
    },
    en: {
        both: '⚠️ missing module: light level1, led 1',
        led: '⚠️ missing module: led 1',
        missing: 'Jacdac module "light level1" is missing',
        missingLed: 'Jacdac module "led 1" is missing',
        unplugged: 'Jacdac module "light level1" is unplugged',
    },
};

// In the page: a light sensor plugged in to the board, as the panel of the modules gives it.
function plug() {
    const SENSOR = 0x17dc9a1c;
    const frame = (service, command, data) => {
        const size = 4 + data.length;
        const bytes = new Uint8Array(12 + ((size + 3) & ~3));
        bytes[2] = bytes.length - 12;
        bytes.set([1, 2, 3, 4, 5, 6, 7, 8], 4);
        bytes.set([data.length, service, command & 0xff, command >> 8, ...data], 12);
        let crc = 0xffff;
        for (const byte of bytes.slice(2)) {
            let x = (crc >> 8) ^ byte;
            x ^= x >> 4;
            crc = ((crc << 8) ^ (x << 12) ^ (x << 5) ^ x) & 0xffff;
        }
        bytes.set([crc & 0xff, crc >> 8]);
        return bytes;
    };
    const send = data => {
        const board = document.querySelector('.simframe:not(.simmsg) iframe');
        board.contentWindow.postMessage({ type: 'messagepacket', channel: 'jacdac', data }, '*');
    };
    const word = value => [0, 8, 16, 24].map(shift => (value >>> shift) & 0xff);
    let restarts = 1;
    window.sensor = setInterval(() => {
        restarts = Math.min(restarts + 1, 15);
        send(frame(0, 0, [...word(restarts), ...word(SENSOR)]));
        send(frame(1, 0x1101, [0x00, 0x80])); // reading: one half
    }, 400);
}

(async () => {
    const isAddress = /^https?:/.test(target);
    if (!isAddress) await new Promise(ready => server.listen(0, '127.0.0.1', ready));
    const base = isAddress ? target.replace(/\/$/, '') : `http://localhost:${server.address().port}`;
    const browser = await chromium.launch({ args: ['--mute-audio'] });

    async function check(language, texts) {
        const context = await browser.newContext({ locale: language === 'fr' ? 'fr-FR' : 'en-US', viewport: { width: 1400, height: 900 } });
        // No panel of simulated modules, which may add some.
        await context.route('https://jacdac.github.io/**', route => route.abort());
        const maker = await context.newPage();
        await maker.goto(`${base}/`);
        await maker.waitForFunction(() => window.pxt && pxt.appTarget && pxt.lzmaCompressAsync, null, { timeout: TIMEOUT });
        const link = await maker.evaluate(async code => {
            const dependencies = { core: '*', 'jacdac-light-level': '*', 'jacdac-led': '*' };
            const config = { name: 'modules', description: '', dependencies, files: ['main.blocks', 'main.ts', 'README.md'], preferredEditor: 'tsprj' };
            const source = JSON.stringify({ 'main.ts': code, 'main.blocks': '', 'README.md': ' ', 'pxt.json': JSON.stringify(config) });
            const meta = { cloudId: pxt.CLOUD_ID + pxt.appTarget.id, targetVersions: pxt.appTarget.versions, editor: 'tsprj', name: 'modules' };
            const bytes = await pxt.lzmaCompressAsync(JSON.stringify({ meta, source }));
            return `project:${btoa(Array.from(bytes, byte => String.fromCharCode(byte & 0xff)).join(''))}`;
        }, CODE);
        await maker.close();
        const page = await context.newPage();
        page.setDefaultTimeout(TIMEOUT);
        await page.addInitScript(() => {
            window.lines = [];
            addEventListener('message', ({ data }) => data && data.type === 'bulkserial' && window.lines.push(...data.data.flatMap(part => part.data.split('\n')).filter(Boolean)));
        });
        await page.goto(`${base}/#${link}`);
        const row = page.frameLocator('.simframe:not(.simmsg) iframe').first().locator('[data-id="missing-modules"]');
        const shows = async text => {
            const end = Date.now() + TIMEOUT;
            let last;
            while (Date.now() < end) {
                last = await row.textContent({ timeout: 500 }).catch(() => null);
                if (last === text) return;
                await page.waitForTimeout(100);
            }
            assert.equal(last, text);
        };
        const about = () => page.evaluate(() => window.lines.filter(line => /jacdac/i.test(line)));
        const values = () => page.evaluate(() => window.lines.filter(line => /^light: /.test(line)));
        const picture = async name => pictures && (await page.screenshot({ path: path.join(pictures, `${language}-${name}.png`) }));

        await shows(texts.both);
        // Not said again at each reading.
        await page.waitForTimeout(5000);
        assert.deepEqual((await about()).sort(), [texts.missing, texts.missingLed].sort());
        assert.equal((await values()).pop(), 'light: NaN');
        await picture('missing');

        await page.evaluate(plug);
        await shows(texts.led);
        await page.waitForTimeout(1500);
        assert.match((await values()).pop(), /^light: 5\d/);

        await page.evaluate(() => clearInterval(window.sensor));
        await shows(texts.both);
        await page.waitForTimeout(3000);
        assert.deepEqual((await about()).slice(2), [texts.unplugged]);
        assert.equal((await values()).pop(), 'light: NaN');
        if (pictures) await page.getByText(language === 'fr' ? /Afficher.* données/ : /Show data/).first().click();
        await page.waitForTimeout(1500);
        await picture('unplugged');
        console.log(`${language}: ok`);
        await context.close();
    }

    try {
        const results = await Promise.allSettled(Object.entries(LANGUAGES).map(([language, texts]) => check(language, texts)));
        for (const { reason } of results) if (reason) throw reason;
    } finally {
        await browser.close();
        server.close();
    }
})().catch(error => {
    console.error(error);
    process.exit(1);
});
