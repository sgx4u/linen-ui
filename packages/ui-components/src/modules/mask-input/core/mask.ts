/**
 * What a mask of `formatWithPattern` of `@sgx4u/string` tells besides the shape:
 * which places are typed and which are written by the field.
 */

/** One place of a mask: a slot for a typed character, or a written one. */
export type MaskPlaceType = {
    /** Whether the user types it. */
    readonly isSlot: boolean;
    /** The character of the mask: `#`, `A`, `*`, or the one written. */
    readonly character: string;
};

/**
 * Reads the places of a mask, one for each character of a filled field.
 *
 * @example
 * maskPlaces("#-"); // [{ isSlot: true, character: "#" }, { isSlot: false, character: "-" }]
 */
export function maskPlaces(mask: string): MaskPlaceType[] {
    return Array.from(mask.matchAll(/\\([#A*\\])|([\s\S])/g), (match) => {
        const [, escaped, plain = ""] = match;

        return escaped === undefined
            ? { isSlot: "#A*".includes(plain), character: plain }
            : { isSlot: false, character: escaped };
    });
}

/**
 * Gives the typed characters of a formatted text, without the written ones.
 *
 * @example
 * getRawValue("12/34", "##/##"); // "1234"
 */
export function getRawValue(formatted: string, mask: string): string {
    const places = maskPlaces(mask);

    return [...formatted]
        .filter((_, index) => places[index]?.isSlot === true)
        .join("");
}

/** What each slot takes. */
const slotTakes: Readonly<Record<string, RegExp>> = {
    "#": /\d/,
    A: /\p{L}/u,
    "*": /[\p{L}\p{Nd}]/u,
};

/** Writes typed characters into a mask, and drops those that fit no slot. */
function fillMask(raw: string, mask: string): string {
    const left = [...raw];
    let written = "";
    let result = "";
    for (const { isSlot, character } of maskPlaces(mask)) {
        written += character;
        if (!isSlot) continue;

        const takes = slotTakes[character] as RegExp;
        while (left[0] !== undefined && !takes.test(left[0])) left.shift();
        const next = left.shift();
        if (next === undefined) break;

        result += written.slice(0, -1) + next;
        written = "";
    }

    return result;
}

/**
 * Adds what a mask writes after its last slot, once every slot is filled.
 *
 * @example
 * endMask("(12", "(##)"); // "(12)"
 * endMask("(1", "(##)"); // "(1"
 */
export function endMask(formatted: string, mask: string): string {
    const places = maskPlaces(mask);
    const end = places.map(({ isSlot }) => isSlot).lastIndexOf(true) + 1;
    if (formatted.length < end) return formatted;

    return (
        formatted.slice(0, end) +
        places
            .slice(end)
            .map(({ character }) => character)
            .join("")
    );
}

/**
 * Gives the text and the caret after a character is typed or removed. The written
 * characters are known by their place, so a digit of the mask itself, such as the
 * one of `+1 (###)`, is never taken for a typed one.
 *
 * @example
 * editInside({ before: "+1 (23", text: "+1 (923", caret: 5, mask: "+1 (###)" });
 * // { formatted: "+1 (923", caret: 5 }
 */
export function editInside(input: {
    /** What the field had, in the shape of the mask. */
    readonly before: string;
    /** What it has now. */
    readonly text: string;
    /** Where the caret is in it. */
    readonly caret: number;
    /** The mask, such as `(###)`. */
    readonly mask: string;
}): { readonly formatted: string; readonly caret: number } {
    const { before, text, caret, mask } = input;
    const places = maskPlaces(mask);
    // What is after the caret did not change, nor did what both start with.
    const end = before.length - (text.length - caret);
    let start = 0;
    while (start < Math.min(caret, end) && text[start] === before[start]) {
        start += 1;
    }
    const typedIn = (from: number, to: number): string =>
        [...before]
            .filter(
                (_, index) =>
                    index >= from && index < to && places[index]?.isSlot,
            )
            .join("");
    const head = typedIn(0, start) + text.slice(start, caret);
    const formatted = endMask(
        fillMask(head + typedIn(end, before.length), mask),
        mask,
    );
    const firstSlot = places.findIndex(({ isSlot }) => isSlot);

    return {
        formatted,
        caret: Math.min(
            fillMask(head, mask).length || firstSlot,
            formatted.length,
        ),
    };
}
