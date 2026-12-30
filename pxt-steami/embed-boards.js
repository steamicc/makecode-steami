/*
 * Added at the end of embed.js by `make package`, for run.html, the simulator alone, which the wiki shows in a frame:
 * two boards that talk by radio are side by side, or the second one would be cut.
 */
(function () {
    var style = document.createElement('style');
    style.textContent =
        '#simulators:has(> .simframe:not(.simmsg) ~ .simframe:not(.simmsg)) > .simframe:not(.simmsg) { width: 50%; }';
    document.head.appendChild(style);
})();
