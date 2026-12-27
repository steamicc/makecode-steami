namespace Math {
    /**
     * Generates a `true` or `false` value randomly, just like flipping a coin.
     */
    //% blockId=logic_random block="pick random true or false"
    //% help=math/random-boolean weight=0
    export function randomBoolean(): boolean {
        return Math.randomRange(0, 1) === 1;
    }

    /**
     * Pick a decimal number between 0 and 1.
     */
    //% blockId=math_random_decimal block="pick random decimal from 0 to 1"
    //% weight=1
    export function randomDecimal(): number {
        return Math.random();
    }

    /**
     * Round a number and keep some decimals: 21.4567 gives 21.5 with 1 decimal.
     * @param value the number
     * @param decimals how many decimals to keep, eg: 1
     */
    //% blockId=math_round_decimals block="round $value to $decimals decimals"
    //% decimals.min=0 decimals.max=6 decimals.defl=1
    //% weight=2
    export function roundDecimals(value: number, decimals: number): number {
        return Math.roundWithPrecision(value, decimals);
    }

    /**
     * Give the natural logarithm of a number.
     * @param value the number, more than 0, eg: 10
     */
    //% blockId=math_natural_log block="natural logarithm of $value"
    //% value.defl=10
    //% weight=1
    export function naturalLog(value: number): number {
        return Math.log(value);
    }
}

enum TextCase {
    //% block="uppercase"
    Upper,
    //% block="lowercase"
    Lower
}

enum ListValue {
    //% block="smallest"
    Smallest,
    //% block="largest"
    Largest,
    //% block="sum"
    Sum,
    //% block="average"
    Average
}

/**
 * Work on texts and lists. The blocks are in the drawers Text and Arrays.
 */
//% blockHidden=true
namespace extras {
    /**
     * Go to the next line, in a text of several lines.
     */
    //% blockId=text_new_line block="new line"
    //% blockNamespace="text" weight=3
    export function newLine(): string {
        return "\n";
    }

    /**
     * Write a text in capital letters or in small letters.
     * @param text the text
     * @param letters capital or small letters
     */
    //% blockId=text_change_case block="$text in $letters"
    //% text.shadow=text text.defl="Hello"
    //% blockNamespace="text" weight=2
    export function changeCase(text: string, letters: TextCase): string {
        const upper = letters === TextCase.Upper;
        const plain = upper ? text.toUpperCase() : text.toLowerCase();
        // toUpperCase and toLowerCase leave the accented letters as they are.
        let result = "";
        for (let i = 0; i < plain.length; i++) {
            let code = plain.charCodeAt(i);
            const first = upper ? 0xe0 : 0xc0;
            if (code >= first && code <= first + 0x1e && code !== first + 0x17) code += upper ? -0x20 : 0x20;
            else if (code === (upper ? 0x153 : 0x152)) code += upper ? -1 : 1;
            result += String.fromCharCode(code);
        }
        return result;
    }

    /**
     * The smallest or the largest number of a list, their sum or their average. 0 when the list is empty.
     * @param what what to give
     * @param list the numbers
     */
    //% blockId=lists_value block="$what of $list"
    //% list.shadow=variables_get list.defl=list
    //% blockNamespace="arrays" weight=1
    export function listValue(what: ListValue, list: number[]): number {
        if (!list.length) return 0;
        let sum = 0;
        let smallest = list[0];
        let largest = list[0];
        for (const value of list) {
            sum += value;
            smallest = Math.min(smallest, value);
            largest = Math.max(largest, value);
        }
        if (what === ListValue.Smallest) return smallest;
        if (what === ListValue.Largest) return largest;
        return what === ListValue.Sum ? sum : sum / list.length;
    }
}
