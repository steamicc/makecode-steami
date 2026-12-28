// The short links to the shared projects, with the code of the Python editor. As board-connection.mjs, `make`
// turns this file into `prepend/sharing.js`, which the build puts in front of the editor extension.
import { ouvrirCopies } from '@steamicc/partage/copies';
import { creerPartage } from '@steamicc/partage/operations';
import { creerClient } from '@steamicc/partage/service';

export { comprimer as compress, decomprimer as decompress, ErreurFormat as FormatError } from '@steamicc/partage/compression';
export { slugDuFragment as slugOf } from '@steamicc/partage/lien';
export { creerOuverture as followLinks } from '@steamicc/partage/ouverture';

// null: closed, a project is shared by its long link. Else { adresse, responsable, contact, joursJournaux },
// as in apps/editor/epinglage/partage.json of micropython-steami-editor: all filled.
export { default as setting } from './sharing.json';

export const createClient = address => creerClient({ adresse: address });
export const createSharing = (client, format) => creerPartage({ client, format, ouvrir: () => ouvrirCopies() });
