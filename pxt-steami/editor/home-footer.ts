/**
 * MakeCode ends its home page with one line of links. Above it, the footer of the pages of documentation
 * (docfiles/footer.html), as on the other STeaMi sites, without the links that this line already has.
 */
export async function completeHomeFooter() {
    let footer: HTMLElement;
    try {
        const html = await pxt.Util.httpGetTextAsync(`${pxt.webConfig.commitCdnUrl}docfiles/footer.html`);
        footer = new DOMParser().parseFromString(html, 'text/html').querySelector('footer');
    } catch (e) {
        return pxt.debug('no footer for the home page');
    }
    if (!footer) return undefined;
    footer.querySelectorAll('.docs-only').forEach(link => link.remove());
    // The line of MakeCode is already the footer of the page for a screen reader.
    footer.setAttribute('role', 'group');
    const show = () => {
        const line = document.querySelector('.homefooter');
        if (line && line.previousElementSibling !== footer) line.parentElement.insertBefore(footer, line);
    };
    show();
    // MakeCode draws the home page again each time that a project is closed.
    const root = document.getElementById('root');
    if (root) new MutationObserver(show).observe(root, { childList: true });
    return undefined;
}
