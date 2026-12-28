#!/usr/bin/env node
// Writes the pages « Partage et données » and « Sharing and data » of the site, when the sharing service is open
// (pxt-steami/editor/sharing.json). Usage: pages.mjs <static folder>
// A change of these texts, or of the setting, is to be shown to the DPO first.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const pxt = new URL('../../pxt-steami/', import.meta.url);
const setting = JSON.parse(readFileSync(new URL('editor/sharing.json', pxt), 'utf8'));

const PAGES = {
    fr: {
        file: 'partage-et-donnees.html',
        titre: 'MakeCode pour la STeaMi',
        envoye: 'Le programme (le nom du projet et ses fichiers : blocs, code, liste des extensions utilisées)',
        suppression:
            'La liste montre les copies de tous les projets, avec leur nom. Quand un projet est supprimé, ses copies restent en ligne et dans cette liste, où elles peuvent encore être supprimées.',
    },
    en: {
        file: 'sharing-and-data.html',
        titre: 'MakeCode for STeaMi',
        envoye: 'The program (the name of the project and its files: blocks, code, list of the extensions used)',
        suppression:
            'The list shows the copies of all the projects, with their names. When a project is deleted, its copies stay online and in this list, where they can still be deleted.',
    },
};

if (setting) {
    for (const field of ['adresse', 'responsable', 'contact', 'joursJournaux'])
        if (!setting[field]) throw new Error(`sharing.json: ${field} is missing`);
    const { pagePartage } = await import(new URL('node_modules/@steamicc/partage/src/page.mjs', pxt));
    for (const [language, { file, ...editor }] of Object.entries(PAGES))
        writeFileSync(join(process.argv[2], file), pagePartage(setting, editor, language));
}
