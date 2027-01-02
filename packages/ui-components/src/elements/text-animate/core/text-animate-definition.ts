/** The TextAnimate's Definition: words that come in piece by piece. */

import { defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";
import { splitGraphemes } from "@sgx4u/string";

/** A value of the TextAnimate's `effect` Prop. */
export type TextAnimateEffectType =
    "type" | "fade" | "rise" | "drop" | "blur" | "zoom";
/** A value of the TextAnimate's `by` Prop. */
export type TextAnimateByType = "character" | "word";

/** What a piece of the text comes from. */
export const textAnimateFrames: Readonly<
    Record<Exclude<TextAnimateEffectType, "type">, Keyframe>
> = {
    fade: {},
    rise: { translate: "0 0.6em" },
    drop: { translate: "0 -0.6em" },
    blur: { filter: "blur(0.4em)" },
    zoom: { scale: "0.4" },
};

/** The Props of the TextAnimate: the source of their values and defaults. */
export const textAnimateProps = {
    text: { type: "text-list", required: true },
    effect: {
        type: "enum",
        values: [
            "type",
            ...Object.keys(textAnimateFrames),
        ] as readonly TextAnimateEffectType[],
        default: "rise",
    },
    by: {
        type: "enum",
        values: ["character", "word"] as readonly TextAnimateByType[],
        default: "word",
    },
    speed: { type: "number", min: 0, default: 60 },
    pause: { type: "number", min: 0, default: 2000 },
    loop: { type: "boolean", default: true },
    paused: { type: "boolean", default: false },
} as const;

/** The TextAnimate: a text, or several in turn, that comes in piece by piece. */
export const textAnimateDefinition: ComponentDefinitionType<
    typeof textAnimateProps
> = /* @__PURE__ */ defineComponent({
    name: "TextAnimate",
    description: "A text that comes in word by word or letter by letter.",
    pattern: "static",
    parts: { root: { element: "span" } },
    children: [],
    props: textAnimateProps,
    classes: {},
});

/** A letter of a script whose letters join, and so change when they stand apart. */
const joinedLetter =
    /[\p{sc=Arabic}\p{sc=Syriac}\p{sc=Mongolian}\p{sc=Nko}\p{sc=Adlam}]/u;

/**
 * Cuts a text into its words and the spaces between them, and each word into the
 * pieces that come in one after another. Together they are the whole text. A word
 * of letters that join, as in Arabic, is always one piece, and so is one that reads
 * both ways, as Hebrew letters with a number.
 *
 * @example
 * splitText({ text: "Hi all", by: "character" });
 * // [["H", "i"], [" "], ["a", "l", "l"]]
 */
export function splitText(input: {
    /** The text to cut. */
    readonly text: string;
    /** What one piece is. */
    readonly by: TextAnimateByType;
}): readonly (readonly string[])[] {
    return input.text
        .split(/(\s+)/)
        .filter((word) => word !== "")
        .map((word) => {
            if (input.by === "word" || joinedLetter.test(word)) return [word];

            const pieces = splitGraphemes(word);
            const directions = new Set(pieces.map(directionOf));

            return directions.has("ltr") && directions.has("rtl")
                ? [word]
                : pieces;
        });
}

/** A letter of a script that has no spaces between its words. */
const unspacedLetter =
    /[\p{sc=Han}\p{sc=Hiragana}\p{sc=Katakana}\p{sc=Thai}\p{sc=Lao}\p{sc=Khmer}\p{sc=Myanmar}]/u;

/**
 * Says whether a line can end inside a word that {@link splitText} gives: in one
 * of a script without spaces, as Chinese, where a whole sentence is one word.
 *
 * @example
 * canWrapInside("你好"); // true
 * canWrapInside("Hello"); // false
 */
export function canWrapInside(word: string): boolean {
    return unspacedLetter.test(word);
}

/** A letter of a script that reads from right to left. */
const rtlLetter =
    /[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufefc\u{10800}-\u{10fff}\u{1e800}-\u{1efff}]/u;

/**
 * Gives the way a text reads: that of its first letter. A number with no letter
 * reads from left to right, and what has neither reads as the page does.
 *
 * The browser cannot tell it from the pieces, because each is a box of its own.
 *
 * @example
 * directionOf("Next js"); // "ltr"
 * directionOf("..."); // undefined
 */
export function directionOf(text: string): "ltr" | "rtl" | undefined {
    const letter = /\p{L}/u.exec(text);
    if (letter !== null) return rtlLetter.test(letter[0]) ? "rtl" : "ltr";

    return /\p{N}/u.test(text) ? "ltr" : undefined;
}

/**
 * Gives the classes of a TextAnimate that takes focus, so the space bar can stop
 * it.
 *
 * @example
 * textAnimateFocusClassName();
 * @see {@link textAnimateDefinition} The Definition of the TextAnimate.
 */
export function textAnimateFocusClassName(): string {
    return "rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
}
