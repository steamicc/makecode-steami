/*
 * Added at the end of embed.js by `make package`, for the pages that draw blocks without the editor: the
 * documentation, and docs.html, which draws the programs of the wiki. As loadEditorTexts() of editor/extension.ts, it
 * completes the texts of MakeCode with locales/<language>/target-strings.json, before the first block is drawn. Those
 * of the simulator (sim-strings.json) are for run.html, which the wiki shows in a frame.
 */
(function () {
    var start = window.ksRunnerWhenLoaded;
    if (!start || start.steamiTexts) return;

    window.ksRunnerWhenLoaded = function () {
        var load = pxt.Util.updateLocalizationAsync;
        pxt.Util.updateLocalizationAsync = function (options) {
            return load(options).then(function () {
                // « fr-FR » in most browsers: the folder is locales/fr, as for siteLanguage() of the editor.
                var code = pxt.Util.userLanguage().split('-')[0].toLowerCase();
                if (/^en/.test(code)) return undefined;
                return Promise.all(
                    ['target', 'sim'].map(function (name) {
                        return pxt.Util.httpGetJsonAsync(
                            pxt.webConfig.commitCdnUrl +
                                'locales/' +
                                code +
                                '/' +
                                name +
                                '-strings.json',
                        );
                    }),
                )
                    .then(function (texts) {
                        pxt.Util.setLocalizedStrings(
                            Object.assign(
                                {},
                                texts[1],
                                pxt.Util.getLocalizedStrings(),
                                texts[0],
                            ),
                        );
                    })
                    .catch(function () {
                        pxt.debug('no site texts in ' + code);
                    });
            });
        };
        start();
    };
    window.ksRunnerWhenLoaded.steamiTexts = true;
})();
