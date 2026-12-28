/**
 * This site has no server to keep the shared projects. MakeCode opens a project that its address holds
 * (#project:...): the link of a project is the project. Nothing leaves the browser.
 */

/** What MakeCode sends to its server to share a project. */
interface SharedScript {
    name: string;
    editor: string;
    text: string;
}

export async function projectHash(script: SharedScript): Promise<string> {
    const files = JSON.parse(script.text);
    delete files[pxt.HISTORY_FILE];
    const project = {
        meta: {
            cloudId: pxt.CLOUD_ID + pxt.appTarget.id,
            targetVersions: pxt.appTarget.versions,
            editor: script.editor,
            name: script.name,
        },
        source: JSON.stringify(files),
    };
    const bytes = await pxt.lzmaCompressAsync(JSON.stringify(project));
    let text = '';
    // one by one: too many arguments for fromCharCode in a big project. LZMA gives signed bytes.
    for (let i = 0; i < bytes.length; i++) text += String.fromCharCode(bytes[i] & 0xff);
    return `#project:${btoa(text)}`;
}

export function shareWithoutServer() {
    const post = pxt.Cloud.privatePostAsync;
    (pxt.Cloud as any).privatePostAsync = async (path: string, data: any, live?: boolean) => {
        if (path !== 'scripts') return post(path, data, live);
        // The address of the site and this "id" make the link.
        const id = await projectHash(data);
        return { id, shortid: id, meta: {} };
    };
}
