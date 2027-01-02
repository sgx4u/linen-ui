/**
 * Rules that the Definitions and the Page document share: a name nobody can
 * see, the form of a text, and what a number Prop allows.
 */

import type { TextFormatType } from "./definition.type.js";
import { isUnsafeUrl } from "./unsafe-url.js";

/**
 * Whether a name has nothing a person can see: it holds no letter, number,
 * punctuation or symbol, apart from the blank characters U+2800, U+3164,
 * U+115F, U+1160 and U+FFA0. White space, control and format characters,
 * combining marks and variation selectors do not count.
 */
export function isBlankName(value: string): boolean {
    return !/(?![\u2800\u3164\u115F\u1160\uFFA0])[\p{L}\p{N}\p{P}\p{S}]/u.test(
        value,
    );
}

/** An example of each format. */
const examples: Readonly<Record<TextFormatType, string>> = {
    "date-time": "2030-01-31T09:00:00Z",
    "local-date-time": "2030-01-31T09:00",
    date: "2030-01-31",
    time: "09:00",
    locale: "en-US",
    "time-zone": "Asia/Kolkata",
    shortcut: "mod+k",
    mask: "##/##",
    "page-url": "/blog?page={page}",
};

/** The pattern of each format that has one. */
const patterns: Readonly<Partial<Record<TextFormatType, RegExp>>> = {
    // Modifiers and one key that is not a modifier, as the `shortcut.ts` of
    // KeyboardShortcut reads them. A test of KeyboardShortcut compares the two.
    shortcut:
        /^((mod|ctrl|alt|shift|meta)\+)*(?!(mod|ctrl|alt|shift|meta)$)[^+]+$/i,
    // A slot with no backslash before it, as the `mask.ts` of MaskInput reads
    // them. A test of MaskInput compares the two.
    mask: /^(\\.|[^#A*\\])*[#A*]/,
    "page-url": /{page}/,
};

/** Whether a text has a format. It throws for some that have not. */
function hasFormat(text: string, format: TextFormatType): boolean {
    if (format === "page-url" && isUnsafeUrl(text)) return false;
    const pattern = patterns[format];
    if (pattern) return pattern.test(text);
    if (format === "locale") return Boolean(new Intl.Locale(text));
    if (format === "time-zone") {
        return Boolean(new Intl.DateTimeFormat("en", { timeZone: text }));
    }

    // A day or a time alone is read with the other beside it.
    const moment =
        format === "date"
            ? `${text}T00:00`
            : format === "time"
              ? `2030-01-31T${text}`
              : text;
    const start = moment.slice(0, 16);

    return (
        // A browser reads 30 February as a day in March, or not at all.
        new Date(`${start}Z`).toISOString().startsWith(`${start}:`) &&
        // Without a zone, each reader would see another moment.
        (format === "date-time"
            ? /^:[0-5]\d(\.\d+)?(Z|[+-][01]\d:[0-5]\d)$/
            : /^(:[0-5]\d)?$/
        ).test(moment.slice(16))
    );
}

/**
 * What a text has to be to have a format, in words, or `undefined` when each of
 * these has it.
 */
export function formatProblem(
    texts: readonly string[],
    format: TextFormatType,
): string | undefined {
    try {
        if (texts.every((text) => hasFormat(text, format))) return undefined;
    } catch {
        // `Intl` and `Date` throw for what they do not know.
    }

    return `a ${format}, such as "${examples[format]}"`;
}

/** What a number Prop allows. */
export type NumberRuleType = {
    /** The smallest value allowed; left out, no lower limit. */
    readonly min?: number | undefined;
    /** The largest value allowed; left out, no upper limit. */
    readonly max?: number | undefined;
    /**
     * `true` when only whole numbers are allowed.
     *
     * @defaultValue `false`
     */
    readonly whole?: boolean | undefined;
};

/** Whether `value` is a finite number that the rule allows. */
export function isNumberAllowed(
    value: unknown,
    rule: NumberRuleType,
): value is number {
    const { min = -Infinity, max = Infinity, whole } = rule;

    return (
        typeof value === "number" &&
        (whole ? Number.isInteger : Number.isFinite)(value) &&
        value >= min &&
        value <= max
    );
}

/** The rule in words, such as `a whole number from 0 to 10`. */
export function describeNumberRule(rule: NumberRuleType): string {
    const kind = rule.whole === true ? "a whole number" : "a number";
    const from = rule.min === undefined ? "" : ` from ${rule.min}`;
    const to =
        rule.max === undefined
            ? ""
            : `${from === "" ? " up" : ""} to ${rule.max}`;

    return kind + from + to;
}
