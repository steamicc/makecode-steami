const FLASH_START = 0x08000000;
const FLASH_SIZE = 0x100000;

/**
 * The bytes of the flash described by a .hex file, or undefined if they do not start with the flash or
 * go out of it. They are about three times shorter than the text, and so is the download. The copy of
 * the project that the .hex file carries is not in the flash: it is left out.
 */
export function flashImage(hex: string): Uint8Array | undefined {
    const parts: { address: number; bytes: Uint8Array }[] = [];
    let base = 0;
    let end = 0;

    for (const line of hex.split(/\r?\n/)) {
        if (line[0] !== ':') continue;
        const record = new Uint8Array((line.length - 1) >> 1);
        for (let i = 0; i < record.length; i++)
            record[i] = parseInt(line.substr(1 + 2 * i, 2), 16);
        const bytes = record.subarray(4, 4 + record[0]);

        if (record[3] === 1) break;
        if (record[3] === 2) base = ((bytes[0] << 8) | bytes[1]) * 16;
        if (record[3] === 4) base = ((bytes[0] << 8) | bytes[1]) * 65536;
        if (record[3] !== 0) continue;

        const address = base + ((record[1] << 8) | record[2]) - FLASH_START;
        if (address < 0 || address + bytes.length > FLASH_SIZE) return undefined;
        parts.push({ address, bytes });
        end = Math.max(end, address + bytes.length);
    }

    // The board starts with the first bytes of the flash.
    if (!parts.some(part => part.address === 0)) return undefined;

    const image = new Uint8Array(end).fill(0xff);
    for (const { address, bytes } of parts) image.set(bytes, address);
    return image;
}
