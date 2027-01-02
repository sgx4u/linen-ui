/**
 * Joins class names and settles the ones that clash, so an element carries only
 * the classes that count.
 */

import { groupOfClass, replacedGroups } from "./class-groups.js";

/**
 * What `cn` takes: class names in a text, a list of these at any depth, or an
 * object whose keys are used where the value is truthy. Anything else adds
 * nothing, so `isOpen && "flex"` is safe.
 */
export type ClassValueType =
    | string
    | number
    | boolean
    | null
    | undefined
    | readonly ClassValueType[]
    | { readonly [className: string]: unknown };

/** Joined texts and their results, because a page draws the same ones often. */
const settledTexts = /* @__PURE__ */ new Map<string, string>();

/** How many results are kept before the store starts over. */
const settledLimit = 1000;

/**
 * Joins class names into one text and drops each class that a later one
 * replaces.
 *
 * Two Tailwind CSS classes clash when they set the same thing under the same
 * variants, in any order, and with the same `!`. The last one wins. A class for
 * a whole also replaces those for its parts: `p-2` drops an earlier `px-4`, but
 * `px-4` leaves an earlier `p-2`. A font size of Tailwind CSS has a line height,
 * so `text-sm` drops an earlier `leading-6`; one in brackets or of a theme, such
 * as `text-[17px]` or `text-xxs`, drops it only with a `/6`. The other classes
 * keep their order, and a class that Tailwind CSS does not have is always kept.
 * With nothing to join it returns an empty text.
 *
 * After `text-`, `border-` and the like, a word that is not a size is taken for
 * a color of the theme, so a font size a theme adds needs a name such as
 * `text-xxs` or `text-10xl`.
 *
 * @example
 * cn("rounded-md px-4", isWide && "px-8", { hidden: isClosed });
 * // "rounded-md px-8" when wide and open
 * @see {@link classNameOf} Gives the classes of a Component through this.
 */
export function cn(...values: readonly ClassValueType[]): string {
    const text = textOf(values);
    const known = settledTexts.get(text);
    if (known !== undefined) return known;

    if (settledTexts.size >= settledLimit) settledTexts.clear();
    const settled = settle(text);
    settledTexts.set(text, settled);

    return settled;
}

/** The class names in a value, as one text. */
function textOf(value: ClassValueType): string {
    if (typeof value === "string") return value;
    if (typeof value !== "object" || value === null) return "";

    const texts = Array.isArray(value)
        ? (value as readonly ClassValueType[]).map(textOf)
        : Object.entries(value).map(([name, isOn]) => (isOn ? name : ""));

    return texts.filter(Boolean).join(" ");
}

/** Drops each class of the text that a later one replaces. */
function settle(text: string): string {
    const replaced = new Set<string>();
    const kept: string[] = [];

    for (const name of text.trim().split(/\s+/).reverse()) {
        const { scope, group } = placeOf(name);
        if (group !== undefined) {
            if (replaced.has(scope + group)) continue;
            for (const other of replacedGroups(group)) {
                replaced.add(scope + other);
            }
        }
        kept.push(name);
    }

    return kept.reverse().join(" ");
}

/**
 * Where a class counts and what it sets. The scope is its variants and its `!`;
 * the group is `undefined` for a class that is always kept.
 */
function placeOf(name: string): {
    readonly scope: string;
    readonly group: string | undefined;
} {
    const variants: string[] = [];
    let depth = 0;
    let start = 0;
    let slash = name.length;
    for (let at = 0; at < name.length; at += 1) {
        const character = name[at] as string;
        // A colon or a slash inside brackets belongs to a value.
        if ("[(".includes(character)) depth += 1;
        else if ("])".includes(character)) depth -= 1;
        else if (depth > 0) continue;
        else if (character === "/") slash = at;
        else if (character === ":") {
            variants.push(name.slice(start, at));
            start = at + 1;
            slash = name.length;
        }
    }

    const isImportant = /^!|!$/.test(name.slice(start));
    const utility = name.slice(start, slash).replace(/^!|!$/g, "");
    const group = utility.startsWith("[")
        ? /^[^:]+/.exec(utility)?.[0]
        : groupOfClass(utility.replace(/^-/, ""));

    return {
        scope: `${sortedVariants(variants).join(":")}${isImportant ? "!" : ""} `,
        // `text-[17px]/6` sets the line height too.
        group: group === "text" && slash < name.length ? "text-size" : group,
    };
}

/** Variants whose place matters: `before:hover:` is not `hover:before:`. */
const placedVariant =
    /^(\[.*|\*\*?|after|backdrop|before|details-content|file|first-letter|first-line|marker|placeholder|selection)$/;

/** The variants in one order for each meaning, so `a:b:` is `b:a:`. */
function sortedVariants(variants: readonly string[]): readonly string[] {
    const sorted: string[] = [];
    let run: string[] = [];
    for (const variant of variants) {
        if (placedVariant.test(variant)) {
            sorted.push(...run.sort(), variant);
            run = [];
        } else {
            run.push(variant);
        }
    }

    return [...sorted, ...run.sort()];
}
