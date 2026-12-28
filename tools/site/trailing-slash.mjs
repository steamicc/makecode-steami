#!/usr/bin/env node
// For the addresses of the documentation that end with a slash: GitHub Pages looks for an index.html in a folder, and
// answers 404 when there is none. Writes docs/reference/leds/index.html, which leads to docs/reference/leds.html, and
// the same for each page. Usage: trailing-slash.mjs <static folder>
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const site = process.argv[2];

// The search and the anchor of the address are kept. Without JavaScript, the link and the refresh remain.
const page = address => `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>MakeCode STeaMi</title>
<link rel="canonical" href="https://makecode.steami.cc${address}">
<script>location.replace('${address}' + location.search + location.hash)</script>
<noscript><meta http-equiv="refresh" content="0; url=${address}"></noscript>
</head>
<body><a href="${address}">Ouvrir la page</a></body>
</html>
`;

function lead(folder, address) {
    const file = join(site, folder, 'index.html');
    if (existsSync(file)) return 0;
    mkdirSync(join(site, folder), { recursive: true });
    writeFileSync(file, page(address));
    return 1;
}

const pages = readdirSync(join(site, 'docs'), { recursive: true })
    .map(name => name.replaceAll('\\', '/'))
    .filter(name => /^[\w./-]+\.html$/.test(name) && !/(^|\/)index\.html$/.test(name));
let written = 0;
for (const name of pages) written += lead(`docs/${name.slice(0, -'.html'.length)}`, `/docs/${name}`);
// Not /docs.html: this one draws the blocks for the editor and the wiki, and shows nothing by itself.
written += lead('docs', '/docs/docs.html');
console.log(`${written} addresses with a slash at the end`);
