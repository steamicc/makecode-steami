#!/usr/bin/env node
// Check the French texts of the bundled libraries against the English ones, which the build writes in
// `_locales`: same parameters in each block, no text left for a block that does not exist any more, and
// every block of the namespaces below translated. The description of each extension must be translated too.
const fs = require('fs');
const path = require('path');

const translated = ['leds', 'buttons', 'screen', 'music', 'sensors', 'pads', 'usbFile', 'steami', 'console', 'edge', 'extras', 'radio', 'loops', 'scd41'];
const libs = path.join(__dirname, '../../pxt-steami/libs');
const parameters = text =>
    (text.match(/[%$]\w+(=\w+)?/g) || []).sort().join(' ');
let errors = 0;
const fail = message => {
    errors++;
    console.error(message);
};

for (const lib of fs.readdirSync(libs)) {
    const french = path.join(libs, lib, '_locales/fr');
    if (!fs.existsSync(french)) continue;
    for (const file of fs.readdirSync(french)) {
        const en = JSON.parse(
            fs.readFileSync(path.join(french, '..', file), 'utf8'),
        );
        const fr = JSON.parse(fs.readFileSync(path.join(french, file), 'utf8'));
        for (const [key, text] of Object.entries(fr)) {
            if (!(key in en)) fail(`${lib}/${file}: ${key} does not exist`);
            else if (
                key.endsWith('|block') &&
                parameters(text) !== parameters(en[key])
            )
                fail(
                    `${lib}/${file}: ${key} does not have the parameters of "${en[key]}"`,
                );
        }
        for (const key of Object.keys(en))
            if (translated.includes(key.split(/[.|]/)[0]) && !(key in fr))
                fail(`${lib}/${file}: ${key} is not translated`);
        console.log(`${lib}/${file}: ${Object.keys(fr).length} texts`);
    }
}

// The editor takes the descriptions of the extensions from the texts of the site (editor/extension.ts).
const target = path.join(libs, '..');
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const texts = read(path.join(target, '_locales/fr/target-strings.json'));
for (const dir of read(path.join(target, 'pxtarget.json')).bundleddirs) {
    const folder = path.join(target, dir);
    const own = read(path.join(folder, 'pxt.json'));
    const base = own.additionalFilePath
        ? read(path.join(folder, own.additionalFilePath, 'pxt.json'))
        : {};
    const { name, description, hidden } = { ...base, ...own };
    if (hidden || name === 'core' || /prj$/.test(dir)) continue;
    if (!(description in texts))
        fail(`${dir}: the description "${description}" is not translated`);
}

// The simulator and the editor name a missing Jacdac module as its block, from its role (editor/missing-module.ts).
const simulator = path.join(target, '_locales/fr/sim-strings.json');
const names = read(simulator);
let modules = 0;
for (const dir of read(path.join(target, 'pxtarget.json')).bundleddirs) {
    const { additionalFilePath } = read(path.join(target, dir, 'pxt.json'));
    if (!/pxt-jacdac\/./.test(additionalFilePath || '')) continue;
    const folder = path.join(target, dir, additionalFilePath);
    const { files } = read(path.join(folder, 'pxt.json'));
    const blocks = Object.assign({}, ...files.filter(file => /_locales\/fr\/.*-strings\.json$/.test(file)).map(file => read(path.join(folder, file))));
    for (const file of files.filter(file => file.endsWith('.ts')))
        for (const [, variable, role] of fs
            .readFileSync(path.join(folder, file), 'utf8')
            .matchAll(/export const (\w+) = new [\w.]+\(\s*"([^"?]+)[^"]*"/g)) {
            const block = blocks[`modules.${variable}|block`];
            modules++;
            if (!block || names[role] !== block)
                fail(`${path.relative(target, simulator)}: "${role}" must be "${block}", as the block of ${dir}`);
        }
}
if (!modules) fail('No Jacdac module found.');
console.log(`${modules} names of Jacdac modules`);
process.exit(errors ? 1 : 0);
