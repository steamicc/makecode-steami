// Runs programs that use the radio in the editor of the site, and checks that two simulated boards hear each other.
// Usage: try.cjs <static folder, or address of a site>
const assert = require('assert/strict');
const fs = require('fs');
const http = require('http');
const path = require('path');
const { chromium } = require('../examples/node_modules/playwright');

const target = process.argv[2];
const site = path.resolve(target);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };
const TIMEOUT = 40000;
const QUIET = 4000; // long enough for a board that should not open, or a message that should not arrive

const server = http.createServer((request, answer) => {
    let file = path.join(site, decodeURIComponent(new URL(request.url, 'http://x').pathname));
    if (file.endsWith(path.sep)) file += 'index.html';
    if (!file.startsWith(site + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) return answer.writeHead(404).end();
    answer.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(answer);
});

const sender = group => `radio.setGroup(${group})
forever(function () {
    radio.sendValue("temp", 21.5)
    pause(500)
})
`;
const PROGRAMS = {
    hello: `radio.setGroup(1)
buttons.onEvent(BoardButton.A, ButtonEvent.Pressed, function () {
    radio.sendText("Hello")
})
radio.onReceivedText(function (receivedText) {
    screen.title(receivedText)
})
`,
    sender: sender(1),
    stranger: sender(2),
    collector: `radio.setGroup(1)
radio.onReceivedValue(function (name, value) {
    screen.value(value)
})
`,
    // One program, a role on each board.
    door: `buttons.onEvent(BoardButton.A, ButtonEvent.Pressed, function () {
    radio.announceNamed("Door", 1)
})
buttons.onEvent(BoardButton.B, ButtonEvent.Pressed, function () {
    while (true) {
        screen.value(radio.numberOf("Door"))
        pause(200)
    }
})
`,
    announcer: `radio.announceNumber(42)
forever(function () {
    screen.value(radio.numberOf("STeaMi-51A0"))
    pause(200)
})
`,
};

(async () => {
    const isAddress = /^https?:/.test(target);
    if (!isAddress) await new Promise(ready => server.listen(0, '127.0.0.1', ready));
    const base = isAddress ? target.replace(/\/$/, '') : `http://localhost:${server.address().port}`;
    const browser = await chromium.launch({ args: ['--mute-audio'] });

    async function open(url) {
        const context = await browser.newContext({ locale: 'fr-FR', viewport: { width: 1920, height: 1000 } });
        const page = await context.newPage();
        page.setDefaultTimeout(TIMEOUT);
        page.problems = [];
        page.on('pageerror', error => page.problems.push(error.message));
        await page.goto(url);
        return page;
    }

    // The links that hold the programs, made by the editor itself.
    const maker = await open(`${base}/`);
    await maker.waitForFunction(() => window.pxt && pxt.appTarget && pxt.lzmaCompressAsync);
    const links = await maker.evaluate(async programs => {
        const made = {};
        for (const [name, code] of Object.entries(programs)) {
            const config = { name, description: '', dependencies: { core: '*' }, files: ['main.blocks', 'main.ts', 'README.md'], preferredEditor: 'tsprj' };
            const source = JSON.stringify({ 'main.ts': code, 'main.blocks': '', 'README.md': ' ', 'pxt.json': JSON.stringify(config) });
            const meta = { cloudId: pxt.CLOUD_ID + pxt.appTarget.id, targetVersions: pxt.appTarget.versions, editor: 'tsprj', name };
            const bytes = await pxt.lzmaCompressAsync(JSON.stringify({ meta, source }));
            made[name] = `project:${btoa(Array.from(bytes, byte => String.fromCharCode(byte & 0xff)).join(''))}`;
        }
        return made;
    }, PROGRAMS);
    await maker.context().close();

    const isBoard = frame => /\/simulator\.html/.test(frame.url());
    /** Waits for this number of boards that run. */
    async function boards(page, count) {
        for (const end = Date.now() + TIMEOUT; Date.now() < end; await page.waitForTimeout(200)) {
            const frames = page.frames().filter(isBoard);
            const running = await Promise.all(frames.map(f => f.evaluate(() => !!(window.pxsim && pxsim.runtime && pxsim.runtime.running)).catch(() => false)));
            if (frames.length === count && running.every(Boolean)) return frames;
        }
        throw new Error(`${count} boards expected, ${page.frames().filter(isBoard).length} found`);
    }
    const last = value => pxsim.boardRadio().last.value === value;
    const heard = (frame, value) => frame.waitForFunction(last, value, { timeout: TIMEOUT });
    const panel = frame => frame.evaluate(() => document.querySelector('.sim-sensors').innerText);
    const played = frame => frame.locator('[data-id="radio"]').count();
    const pressA = frame => frame.locator('[aria-label="A"]').first().click();

    const checks = {
        async 'a second board opens at the first message, and answers'() {
            const page = await open(`${base}/#${links.hello}`);
            const [alone] = await boards(page, 1);
            await alone.locator('[data-id="radio"]').waitFor();
            await pressA(alone);
            const [first, second] = await boards(page, 2);
            await heard(second, 'Hello');
            assert.equal(await played(second), 0);
            assert.equal(await played(first), 1);
            assert.match(await panel(first), /STeaMi-0000 · groupe 1/);
            assert.match(await panel(second), /STeaMi-51A0 · groupe 1/);
            await pressA(second);
            await heard(first, 'Hello');
            assert.equal(await played(first), 0);
            assert.equal(await first.evaluate(() => pxsim.boardRadio().last.sender), '51A0');
            return page;
        },
        async 'the line under the board still plays another board'() {
            const page = await open(`${base}/#${links.collector}`);
            const [board] = await boards(page, 1);
            await board.locator('[data-id="radio"] input').fill('temp=12');
            await board.locator('[data-id="radio"] button').click();
            await heard(board, '12');
            await boards(page, 1);
            return page;
        },
        async 'a program that only sends stays alone'() {
            const page = await open(`${base}/#${links.sender}`);
            const [board] = await boards(page, 1);
            await board.locator('[data-id="radio-sent"]').waitFor();
            await page.waitForTimeout(QUIET);
            await boards(page, 1);
            return page;
        },
        async 'two announcing boards read each other'() {
            const page = await open(`${base}/#${links.announcer}`);
            const [first] = await boards(page, 2);
            await first.waitForFunction(() => pxsim.boardRadio().about('STeaMi-51A0')?.value === 42);
            return page;
        },
        async 'a program with two roles opens a second board'() {
            const page = await open(`${base}/#${links.door}`);
            const [alone] = await boards(page, 1);
            await pressA(alone);
            const [, second] = await boards(page, 2);
            await second.waitForFunction(() => pxsim.boardRadio().about('Door')?.value === 1);
            return page;
        },
        async 'the two editors of /multi hear each other'() {
            const page = await open(`${base}/multi.html#${links.sender}:|:${links.collector}`);
            const frames = await boards(page, 2);
            const names = await Promise.all(frames.map(f => f.evaluate(() => pxsim.boardRadio().name)));
            assert.deepEqual([...names].sort(), ['STeaMi-0000', 'STeaMi-51A0']);
            await heard(frames[names.indexOf('STeaMi-51A0')], '21.5');
            return page;
        },
        async 'a board does not hear another group'() {
            const page = await open(`${base}/multi.html#${links.stranger}:|:${links.collector}`);
            const frames = await boards(page, 2);
            await page.waitForTimeout(QUIET);
            for (const frame of frames) assert.equal(await frame.evaluate(() => pxsim.boardRadio().last.value), '');
            return page;
        },
    };

    let failed = 0;
    await Promise.all(
        Object.entries(checks).map(async ([name, check]) => {
            try {
                const page = await check();
                assert.deepEqual(page.problems, []);
                console.log(`ok: ${name}`);
            } catch (error) {
                failed++;
                console.log(`::error::${name}: ${error.message.split('\n').slice(0, 6).join(' ')}`);
            }
        }),
    );
    await browser.close();
    server.close();
    process.exit(failed ? 1 : 0);
})();
