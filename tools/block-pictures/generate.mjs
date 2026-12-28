#!/usr/bin/env node
// Draw the pictures of the blocks of the screen. See README.md.
import { readFileSync, writeFileSync } from 'node:fs';
import { crc32, deflateSync } from 'node:zlib';

const core = new URL('../../pxt-steami/libs/core/', import.meta.url);
const SCREEN = 240;
const SIZE = 80; // twice the size in the blocks, for the fine screens
// The disc, as parts of the picture: smaller, and lower than the middle, to stay clear of the notch at the top of a block.
const DISC = 0.84;
const DOWN = 0.04;
const [WHITE, YELLOW, GREEN, BLUE, ORANGE] = [0xffffff, 0xffff00, 0x33dd55, 0x66bbff, 0xffaa33];

// --- The screen of the simulator ---------------------------------------------

const source = readFileSync(new URL('sim/screenwasm.ts', core), 'utf8');
const wasm = Buffer.from(source.match(/SCREEN_WASM = '([^']+)'/)[1], 'base64');
const none = () => 0;
const { instance } = await WebAssembly.instantiate(wasm, {
    wasi_snapshot_preview1: { fd_write: none, fd_close: none, fd_seek: none },
});
const screen = instance.exports;
screen._initialize();
screen.start();

function run(op, numbers = [], s = '', t = '') {
    const data = [new Uint8Array(new Float32Array(numbers.length ? numbers : [0]).buffer)];
    for (const text of [s, t]) data.push(new TextEncoder().encode(text + '\0'));
    const at = data.map(bytes => screen.reserve(bytes.length));
    data.forEach((bytes, i) => new Uint8Array(screen.memory.buffer).set(bytes, at[i]));
    screen.run(op, at[0], numbers.length, at[1], at[2]);
    at.forEach(address => screen.release(address));
}

// The numbers of ScreenOp, in screenops.h.
const [CLEAR, VALUE, GAUGE, BAR, GRAPH, MENU, COMPASS, WATCH] = [0, 5, 7, 8, 9, 10, 11, 12];
const CENTER = 0;
const wave = Array.from({ length: 40 }, (_, i) => 50 + 38 * Math.sin(i / 5));

// The part of the screen to show, in pixels, how much its center is higher, and what to draw. The fine drawings are
// shown closer: a block is small.
const WIDGETS = {
    value: [76, 27, () => run(VALUE, [WHITE, 21, CENTER], '°C')],
    gauge: [240, 0, () => run(GAUGE, [YELLOW, 70, 0, 100, 22])],
    bar: [190, 0, () => run(BAR, [GREEN, 65, 100, -22])],
    graph: [150, 0, () => run(GRAPH, [BLUE, 0, 100, ...wave])],
    menu: [110, 21, () => run(MENU, [WHITE, 1], 'LED\nSON\nJEU')],
    compass: [200, 0, () => run(COMPASS, [ORANGE, 45])],
    watch: [220, 0, () => run(WATCH, [YELLOW, 10, 10, 35])],
};

// --- PNG -----------------------------------------------------------------------

function chunk(type, data) {
    const body = Buffer.concat([Buffer.from(type, 'latin1'), data]);
    const length = Buffer.alloc(4);
    length.writeUInt32BE(data.length);
    const sum = Buffer.alloc(4);
    sum.writeUInt32BE(crc32(body));
    return Buffer.concat([length, body, sum]);
}

/** A part of the screen, smaller, round as the real one. */
function picture(part, up) {
    const pixels = new Uint16Array(screen.memory.buffer, screen.pixels(), SCREEN * SCREEN);
    const samples = 6; // in each direction, for each point
    const rows = [];
    for (let y = 0; y < SIZE; y++) {
        const row = Buffer.alloc(1 + 4 * SIZE);
        for (let x = 0; x < SIZE; x++) {
            const sum = [0, 0, 0];
            let count = 0;
            for (let i = 0; i < samples * samples; i++) {
                const dx = ((x + ((i % samples) + 0.5) / samples) / SIZE - 0.5) / DISC;
                const dy = ((y + (Math.floor(i / samples) + 0.5) / samples) / SIZE - 0.5 - DOWN) / DISC;
                if (Math.hypot(dx, dy) > 0.5) continue;
                const px = Math.floor(SCREEN / 2 + dx * part);
                const py = Math.floor(SCREEN / 2 - up + dy * part);
                const c = pixels[py * SCREEN + px];
                sum[0] += ((c >> 11) * 255) / 31;
                sum[1] += (((c >> 5) & 63) * 255) / 63;
                sum[2] += ((c & 31) * 255) / 31;
                count++;
            }
            // Lighter than the average: a thin line would fade.
            const light = v => Math.round(255 * (v / count / 255) ** 0.45);
            sum.forEach((v, k) => (row[1 + 4 * x + k] = count ? light(v) : 0));
            row[4 + 4 * x] = Math.round((255 * count) / samples ** 2);
        }
        rows.push(row);
    }
    const header = Buffer.alloc(13);
    header.writeUInt32BE(SIZE, 0);
    header.writeUInt32BE(SIZE, 4);
    header.set([8, 6, 0, 0, 0], 8); // 8 bits, RGBA
    return Buffer.concat([
        Buffer.from('\x89PNG\r\n\x1a\n', 'latin1'),
        chunk('IHDR', header),
        chunk('IDAT', deflateSync(Buffer.concat(rows), { level: 9 })),
        chunk('IEND', Buffer.alloc(0)),
    ]);
}

const pictures = {
    '*': { mimeType: 'image/png', dataEncoding: 'base64', namespace: 'pictures' },
};
for (const [name, [part, up, draw]] of Object.entries(WIDGETS)) {
    run(CLEAR);
    draw();
    pictures[name] = { data: picture(part, up).toString('base64') };
}
writeFileSync(new URL('pictures.jres', core), JSON.stringify(pictures, null, 4) + '\n');

// --- The places ------------------------------------------------------------------

const PLACES = {
    Center: [0, 0], Top: [0, -1], TopRight: [0.8, -0.8], Right: [1, 0], BottomRight: [0.8, 0.8],
    Bottom: [0, 1], BottomLeft: [-0.8, 0.8], Left: [-1, 0], TopLeft: [-0.8, -0.8],
};

function place([x, y]) {
    // A size: Firefox does not draw in a block a picture that has none.
    const svg =
        '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 24 24">' +
        '<circle cx="12" cy="12" r="12"/>' +
        `<path d="M${(9 + 6.5 * x).toFixed(1)} ${(12 + 7.5 * y).toFixed(1)}h6" stroke="#ff0" stroke-width="3" stroke-linecap="round"/></svg>`;
    return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
}

const file = new URL('screen.ts', core);
const text = readFileSync(file, 'utf8');
const list = text.slice(0, text.indexOf('}'));
let done = 0;
const drawn = list.replace(
    /(\/\/% block="[^"]*").*\n(\s*)(\w+)/g,
    (_, comment, space, name) => (done++, `${comment} iconURL="${place(PLACES[name])}"\n${space}${name}`),
);
if (done !== Object.keys(PLACES).length) throw new Error('PLACES must have the members of ScreenPlace');
writeFileSync(file, drawn + text.slice(list.length));
