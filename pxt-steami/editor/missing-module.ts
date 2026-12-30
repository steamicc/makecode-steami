/** The texts of the simulator in the language of the site: none in English. */
let texts: Record<string, string> = {};

export function setModuleTexts(simulatorTexts: Record<string, string>) {
    texts = simulatorTexts;
}

/**
 * A line of the board. The one that pxt-jacdac writes for a missing Jacdac module names it by its role, as
 * `light Level1`: it becomes the name of its block, in the language of the site. The others are given as they are.
 * The simulator does the same (libs/core/sim/modules.ts).
 */
export function translateMissingModule(line: Uint8Array): Uint8Array {
    const text = new TextDecoder().decode(line);
    const translated = text.replace(
        /Jacdac module "([^"]+)" is (missing|unplugged)/,
        (_line, role: string, state: string) => {
            const pattern = `Jacdac module "{0}" is ${state}`;
            return (texts[pattern] || pattern).replace(
                '{0}',
                texts[role] || role.toLowerCase(),
            );
        },
    );
    return translated === text ? line : new TextEncoder().encode(translated);
}
