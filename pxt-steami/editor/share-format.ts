import { Format, sharing, SharedProject } from './share-package';

/** What MakeCode sends to its server to share a project. */
export interface SharedScript {
    /** The id of the project in this browser. */
    id: string;
    name: string;
    editor: string;
    text: string;
}

/** The examples of the home page weigh 0.1 MB at most. */
const MAX_SIZE = 8 * 1024 * 1024;
const VERSION = 1;
const APP = 'makecode';

const cloudId = () => pxt.CLOUD_ID + pxt.appTarget.id;

/** Without the history of the project, which can be long and tells more than the program. */
export function sharedProject(script: SharedScript): SharedProject {
    const files = JSON.parse(script.text);
    delete files[pxt.HISTORY_FILE];
    return {
        meta: {
            cloudId: cloudId(),
            targetVersions: pxt.appTarget.versions,
            editor: script.editor,
            name: script.name,
        },
        source: JSON.stringify(files),
    };
}

/** MakeCode opens an empty project when it cannot read one, and says nothing: all is checked before. */
function isProject(project: any): project is SharedProject {
    const { meta, source } = project || ({} as any);
    if (!meta || meta.cloudId !== cloudId()) return false;
    if (typeof meta.name !== 'string' || typeof meta.editor !== 'string' || typeof source !== 'string') return false;
    const files = pxt.Util.jsonTryParse(source);
    if (!files || typeof files !== 'object' || Array.isArray(files)) return false;
    if (!Object.keys(files).every(name => typeof files[name] === 'string')) return false;
    const config = pxt.Util.jsonTryParse(files[pxt.CONFIG_NAME]);
    return !!config && Array.isArray(config.files);
}

/** The content of a copy: JSON, compressed. `app` keeps the projects of the Python editor away. */
export const format: Format = {
    async compresser({ meta, source }) {
        const { compress, FormatError } = sharing();
        const bytes = new TextEncoder().encode(
            JSON.stringify({ v: VERSION, app: APP, projet: { meta, source } }),
        );
        if (bytes.length > MAX_SIZE) throw new FormatError('trop-grand');
        return compress(bytes);
    },
    async lire(bytes) {
        const { decompress, FormatError } = sharing();
        const text = new TextDecoder().decode(await decompress(bytes, MAX_SIZE));
        const content = pxt.Util.jsonTryParse(text);
        if (!content || content.app !== APP) throw new FormatError('illisible');
        if (content.v !== VERSION) throw new FormatError('version');
        if (!isProject(content.projet)) throw new FormatError('illisible');
        return content.projet;
    },
};
