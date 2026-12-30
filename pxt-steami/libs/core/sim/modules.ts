namespace pxsim {
    // As in jdsim.ts of pxt-jacdac.
    const CHANNEL = 'jacdac-missing-modules';

    // The name of a module as on its blocks: the texts of the site have those of the other languages.
    function moduleName(role: string): string {
        const name = localization.lf(role);
        return name === role ? role.toLowerCase() : name;
    }

    /**
     * The line that pxt-jacdac writes in the console for a missing module, in the language of the site. As
     * translateMissingModule() of editor/missing-module.ts, for the lines of the board.
     */
    export function translateMissingModule(text: string): string {
        return text.replace(/Jacdac module "([^"]+)" is (missing|unplugged)/, (_line, role, state) =>
            localization.lf(`Jacdac module "{0}" is ${state}`, moduleName(role)),
        );
    }

    // The Jacdac modules that the program uses and that are not there, in a line under the board.
    function showMissingModules(roles: string[]): void {
        const id = 'missing-modules';
        let row = document.querySelector(`.sim-sensors [data-id="${id}"]`) as HTMLElement;
        if (!roles.length) {
            if (row) removePanelRow(row);
            return;
        }
        row = row || panelRow(id, 'div');
        row.setAttribute('role', 'status');
        row.textContent = '⚠️ ' + localization.lf('missing module: {0}', roles.map(moduleName).join(', '));
    }

    // This message is for the board alone: the page around it has nothing to do with it.
    const sendMessage = pxtcore.sendMessage;
    (pxtcore as any).sendMessage = (channel: string, message: RefBuffer, parentOnly?: boolean) => {
        if (channel !== CHANNEL) return sendMessage(channel, message, parentOnly);
        const text = new TextDecoder().decode(message.data);
        showMissingModules(text.split('\n').filter(role => !!role));
    };
}
