namespace pxsim {
    // A new row in the panel under the board, or null when the panel already has it.
    export function panelRow(id: string, tag = 'label'): HTMLElement {
        let panel = document.querySelector('.sim-sensors');
        if (!panel) {
            panel = document.createElement('div');
            panel.className = 'sim-sensors';
            document.body.appendChild(panel);
            document.body.classList.add('with-sensors');
        }
        if (panel.querySelector(`[data-id="${id}"]`)) return null;
        const row = document.createElement(tag);
        row.dataset.id = id;
        panel.appendChild(row);
        return row;
    }

    // The panel goes away with its last row.
    export function removePanelRow(row: HTMLElement): void {
        const panel = row.parentElement;
        row.remove();
        if (panel.children.length) return;
        panel.remove();
        document.body.classList.remove('with-sensors');
    }
}
