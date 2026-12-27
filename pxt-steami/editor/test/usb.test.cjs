// The link between MakeCode and the board, with the real shared connection and a fake board.
// Run by `make test-usb`, which builds what is loaded here.
const { beforeEach, test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const built = file => path.join(__dirname, '..', '..', 'built', 'editor', file);

// --- The fake board ----------------------------------------------------------

/** What the board does: serial bytes not read yet, and the failures asked by a test. */
let boards;
let allowed;
let usbListeners = {};

function newBoard(serialNumber, productId = 0x0204) {
    const device = { vendorId: 0x0d28, productId, serialNumber, async close() {} };
    const board = { device, serial: [], flashed: [], locked: false, flashError: null, overlaps: 0 };
    boards.set(device, board);
    return board;
}

class FakeWebUSB {
    constructor(device) {
        this.board = boards.get(device);
        this.answers = [];
    }
    async open() {
        if (this.board.locked)
            throw Object.assign(new Error('Unable to claim interface.'), { name: 'NetworkError' });
    }
    async write(data) {
        this.answers.push(data[0]);
    }
    async read() {
        return new DataView(new Uint8Array([this.answers.shift(), 0]).buffer);
    }
    async close() {}
}

class FakeDAPLink {
    static EVENT_PROGRESS = 'progress';
    constructor(transport) {
        this.board = transport.board;
        this.busy = false;
    }
    on(_event, listener) {
        this.onProgress = listener;
    }
    async command(run) {
        if (this.busy) this.board.overlaps++;
        this.busy = true;
        await new Promise(resolve => setImmediate(resolve));
        try {
            return run();
        } finally {
            this.busy = false;
        }
    }
    async connect() {}
    async disconnect() {}
    async setSerialBaudrate() {}
    serialRead() {
        return this.command(() => {
            const bytes = this.board.serial.splice(0, 62);
            return bytes.length ? new Uint8Array(bytes).buffer : undefined;
        });
    }
    flash(data) {
        return this.command(() => {
            this.onProgress(0.5);
            if (this.board.flashError) throw new Error(this.board.flashError);
            this.onProgress(1);
            this.board.flashed.push(new Uint8Array(data));
        });
    }
}

// --- What the editor gives ---------------------------------------------------

globalThis.window = globalThis;
globalThis.DAPjs = { DAPLink: FakeDAPLink, WebUSB: FakeWebUSB };
Object.defineProperty(globalThis, 'navigator', {
    configurable: true,
    value: {
        usb: {
            addEventListener: (name, listener) => (usbListeners[name] = listener),
            requestDevice: () => assert.fail('the window of the browser needs a click'),
        },
    },
});
globalThis.pxtc = { BINARY_HEX: 'binary.hex' };
globalThis.pxt = { debug() {}, usb: { tryGetDevicesAsync: async () => [...allowed] } };

vm.runInThisContext(
    fs.readFileSync(path.join(__dirname, '..', 'prepend', 'board-connection.js'), 'utf8'),
);
const { SteamiWrapper } = require(built('usb.js'));
const { flashImage } = require(built('hex.js'));
const { PARTIAL_LINE_MS } = require(built('lines.js'));

// The connection is unique in the page, and so is the wrapper.
const io = { changes: 0, dev: null, onConnectionChanged: () => io.changes++ };
const wrapper = new SteamiWrapper(io);
let received;
const decoder = new TextDecoder();

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const HEX = [
    ':020000040800F2',
    ':0400000001020304F2',
    ':02000800AABB91',
    ':0400000E0102030400', // a piece of the project, out of the flash
    ':00000001FF',
].join('\r\n');
const program = { outfiles: { 'binary.hex': HEX } };

beforeEach(async () => {
    await wrapper.disconnectAsync();
    boards = new Map();
    allowed = [];
    received = [];
    wrapper.onSerial = bytes => received.push(decoder.decode(bytes));
});

function plug(serialNumber, productId) {
    const board = newBoard(serialNumber, productId);
    allowed.push(board.device);
    return board;
}

// --- Tests -------------------------------------------------------------------

test('a program is written as the bytes of the flash, and the end is awaited', async () => {
    const board = plug('A');
    const progress = [];
    await wrapper.reflashAsync(program, value => progress.push(value));
    assert.deepEqual(
        [...board.flashed[0]],
        [1, 2, 3, 4, 0xff, 0xff, 0xff, 0xff, 0xaa, 0xbb],
    );
    assert.deepEqual([...new Set(progress)], [0, 0.5, 1]);
    assert.equal(wrapper.isConnected(), true);
});

test('after several downloads, each line of the serial port is given once', async () => {
    const board = plug('A');
    for (let i = 0; i < 3; i++) await wrapper.reflashAsync(program);
    board.serial.push(...Buffer.from('light:12\r\nlight:13\r\n'));
    await wait(50);
    assert.deepEqual(received, ['light:12\r\n', 'light:13\r\n']);
    assert.equal(board.overlaps, 0, 'one USB command at a time');
});

test('a line cut between two reads is given whole, with its accents', async () => {
    const board = plug('A');
    await wrapper.reconnectAsync();
    const line = Buffer.from(`${'x'.repeat(61)}é : 21.5 °C\n`);
    board.serial.push(...line);
    await wait(50);
    assert.deepEqual(received, [line.toString()]);
});

test('a text without the end of the line is given after a while', async () => {
    const board = plug('A');
    await wrapper.reconnectAsync();
    board.serial.push(...Buffer.from('name?'));
    await wait(PARTIAL_LINE_MS / 2);
    assert.deepEqual(received, []);
    await wait(PARTIAL_LINE_MS);
    assert.deepEqual(received, ['name?']);
});

test('a failed download is told to MakeCode, and the next one works', async () => {
    const board = plug('A');
    board.flashError = 'Bad response for 140 -> 131';
    await assert.rejects(wrapper.reflashAsync(program), error => error.message.length > 0);
    board.flashError = null;
    await wrapper.reflashAsync(program);
    assert.equal(board.flashed.length, 1);
});

test('no board allowed: the type of error that opens the window of MakeCode', async () => {
    await assert.rejects(wrapper.reconnectAsync(), { type: 'devicenotfound' });
    plug('B', 0x9999);
    await assert.rejects(wrapper.reconnectAsync(), { type: 'devicenotfound' });
    assert.equal(wrapper.isConnecting(), false);
});

test('a board held by another tab is skipped, and told when it is the only one', async () => {
    const held = plug('A');
    held.locked = true;
    await assert.rejects(wrapper.reconnectAsync(), { type: 'devicelocked' });
    const free = plug('B');
    await wrapper.reconnectAsync();
    assert.equal(io.dev, free.device);
});

test('the last board is taken again among several', async () => {
    plug('A');
    const last = plug('B');
    allowed.reverse();
    await wrapper.reconnectAsync();
    assert.equal(io.dev, last.device);
    await wrapper.disconnectAsync();
    allowed.reverse();
    await wrapper.reconnectAsync();
    assert.equal(io.dev, last.device);
});

test('a board unplugged then plugged back is connected again', async () => {
    const board = plug('A');
    await wrapper.reconnectAsync();
    const { changes } = io;
    usbListeners.disconnect({ device: board.device });
    assert.equal(wrapper.isConnected(), false);
    assert.equal(io.dev, null, 'MakeCode waits for a board');
    assert.ok(io.changes > changes, 'the button of the editor changes');
    io.onDeviceConnectionChanged(true);
    await wait(50);
    assert.equal(wrapper.isConnected(), true);
});

test('two connections asked together are one', async () => {
    plug('A');
    await Promise.all([wrapper.reconnectAsync(), wrapper.reconnectAsync()]);
    assert.equal(wrapper.isConnected(), true);
});

test('a file out of the flash is not turned into bytes', () => {
    assert.equal(flashImage(':020000042000DA\n:0400000001020304F2\n:00000001FF'), undefined);
    assert.equal(flashImage(':020000040800F2\n:0400100001020304E2\n:00000001FF'), undefined);
});
