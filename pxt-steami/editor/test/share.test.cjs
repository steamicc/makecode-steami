// The link that holds a shared project. Run by `make test-usb`, which builds what is loaded here.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

const posted = [];
global.pxt = {
    HISTORY_FILE: '_history',
    CLOUD_ID: 'pxt/',
    appTarget: { id: 'steami', versions: { target: '1.0.0' } },
    // the real one gives signed bytes
    lzmaCompressAsync: async text => Int8Array.from(Buffer.from(text)),
    Cloud: { privatePostAsync: async (...args) => (posted.push(args), 'server') },
};
const { shareWithoutServer } = require(path.join(__dirname, '..', '..', 'built', 'editor', 'share.js'));
shareWithoutServer();

test('the link of a shared project holds its files, without their history', async () => {
    const files = { 'main.ts': 'console.log("été")', _history: 'long' };
    const { id, shortid } = await pxt.Cloud.privatePostAsync('scripts', {
        name: 'Été',
        editor: 'blocksprj',
        text: JSON.stringify(files),
    });
    assert.equal(id, shortid);
    assert.match(id, /^#project:[\w+/=]+$/); // what MakeCode reads in an address
    const project = JSON.parse(Buffer.from(id.split(':')[1], 'base64').toString());
    assert.equal(project.meta.name, 'Été');
    assert.equal(project.meta.cloudId, 'pxt/steami');
    assert.deepEqual(JSON.parse(project.source), { 'main.ts': files['main.ts'] });
    assert.equal(posted.length, 0);
});

test('the other requests go to the server', async () => {
    assert.equal(await pxt.Cloud.privatePostAsync('other', { a: 1 }), 'server');
    assert.deepEqual(posted, [['other', { a: 1 }, undefined]]);
});
