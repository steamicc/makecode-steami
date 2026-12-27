// The connection to the board that the wiki and the Python editor use too. It is an ES module, which
// the build of MakeCode cannot read: `make` turns this file into `prepend/board-connection.js`, which
// the build puts in front of the editor extension.
import * as DAPjs from 'dapjs';

if (!window.DAPjs) window.DAPjs = DAPjs;

export { carte as board } from '@steamicc/board-connection/carte';
