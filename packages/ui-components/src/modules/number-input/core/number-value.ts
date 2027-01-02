/**
 * The numbers of a NumberInput: how they are written, what typed words mean, and
 * where a step goes.
 */

import { addPrecise, parseLocaleNumber, roundToIncrement } from "@sgx4u/number";

/** The limits and the step a number is held to. */
export type NumberRangeLimitsType = {
    /** The smallest number, if there is one. */
    readonly min?: number | undefined;
    /** The largest number, if there is one. */
    readonly max?: number | undefined;
    /** The numbers are this far apart, from `min`, or else from 0. */
    readonly step: number;
};

/** Counts the digits after the decimal sign of a number. */
function countDecimals(value: number): number {
    const digits = new Intl.NumberFormat("en", { maximumFractionDigits: 20 })
        .formatToParts(value)
        .find((part) => part.type === "fraction");

    return digits?.value.length ?? 0;
}

/**
 * Gives the formatter of a field. It writes every decimal a step can reach,
 * unless the format says how many digits there are.
 *
 * @example
 * numberFormatterOf({ locale: "en", limits: { step: 0.0001 } }).format(1.2345); // "1.2345"
 */
export function numberFormatterOf({
    locale,
    format,
    limits: { min = 0, max = 0, step },
}: {
    /** The locale the number is written in. */
    readonly locale: string;
    /** The format of the field. */
    readonly format?: Intl.NumberFormatOptions | undefined;
    /** The limits and the step of the field. */
    readonly limits: NumberRangeLimitsType;
}): Intl.NumberFormat {
    const formatter = new Intl.NumberFormat(locale, format);
    const hasDigits =
        format?.maximumFractionDigits !== undefined ||
        format?.minimumSignificantDigits !== undefined ||
        format?.maximumSignificantDigits !== undefined;
    if (hasDigits) return formatter;

    const decimals =
        Math.max(...[min, max, step].map(countDecimals)) -
        // A percentage is written a hundred times as large.
        (format?.style === "percent" ? 2 : 0);

    return decimals > Number(formatter.resolvedOptions().maximumFractionDigits)
        ? new Intl.NumberFormat(locale, {
              ...format,
              maximumFractionDigits: decimals,
          })
        : formatter;
}

/** The parts of a formatted number that are not the number itself. */
const affixTypes: readonly Intl.NumberFormatPartTypes[] = [
    "currency",
    "unit",
    "percentSign",
    "literal",
];

/** Amounts that between them have every plural form, such as "day" and "days". */
const pluralAmounts = [0, 1, 1.5, 2, 3, 5, 6, 10, 11, 20, 100, 1_000_000, -1];

/** Gives the signs a formatter writes between thousands and before decimals. */
function separatorsOf(formatter: Intl.NumberFormat): (string | undefined)[] {
    const parts = formatter.formatToParts(1_234_567.5);

    return ["group", "decimal"].map(
        (type) => parts.find((part) => part.type === type)?.value,
    );
}

/**
 * Reads what was typed in a field of a format. The currency sign, the unit and
 * the percent sign of the format may be there or not. In the percent style the
 * number is in hundredths, as `Intl.NumberFormat` writes it. In the accounting
 * style a number in parentheses is below 0.
 *
 * Gives `null` for an empty field, and `undefined` for words that are no number.
 *
 * @example
 * readNumber({ text: "$1,200", locale: "en", format: { style: "currency", currency: "USD" } }); // 1200
 * readNumber({ text: "25", locale: "en", format: { style: "percent" } }); // 0.25
 */
export function readNumber({
    text,
    locale,
    format,
}: {
    /** The words in the field. */
    readonly text: string;
    /** The locale the number is written in. */
    readonly locale: string;
    /** The format of the field. */
    readonly format?: Intl.NumberFormatOptions | undefined;
}): number | null | undefined {
    if (text.trim() === "") return null;

    const formatter = new Intl.NumberFormat(locale, {
        ...format,
        // One decimal, for the plural form of a fraction. Rounding to a coin
        // needs a fixed number of them.
        minimumFractionDigits: 0,
        maximumFractionDigits: 1,
        // Spread, because only newer type libraries name this option.
        ...({ roundingIncrement: 1 } as const),
    });
    const affixes = pluralAmounts
        .flatMap((amount) => formatter.formatToParts(amount))
        .filter((part) => affixTypes.includes(part.type))
        .map((part) => part.value.trim())
        .filter((part) => part !== "")
        // The longest first, so "days" goes before "day".
        .sort((first, second) => second.length - first.length);
    let rest = text;
    for (const affix of affixes) rest = rest.replaceAll(affix, "");

    // Portuguese has a space between the minus and the number.
    rest = rest.trim().replace(/^([^\s\p{N}]+)\s+/u, "$1");

    // Austria and Switzerland write money with other separators than numbers.
    const written = separatorsOf(formatter);
    const plain = separatorsOf(new Intl.NumberFormat(locale));
    rest = Array.from(
        rest,
        (character) => plain[written.indexOf(character)] ?? character,
    ).join("");

    const amount = parseLocaleNumber({ text: rest, locale });
    if (amount === undefined) return undefined;

    const isNegative =
        format?.currencySign === "accounting" && text.includes("(");
    const number = isNegative ? 0 - Math.abs(amount) : amount;

    return format?.style === "percent" ? number / 100 : number;
}

/**
 * Moves a number to the nearest step, and then into the limits.
 *
 * @example
 * snapNumber(7, { step: 5, max: 20 }); // 5
 * snapNumber(99, { step: 5, max: 20 }); // 20
 */
export function snapNumber(
    value: number,
    { min, max, step }: NumberRangeLimitsType,
): number {
    const base = min ?? 0;
    const steps = roundToIncrement({ value: value - base, increment: step });
    const snapped = addPrecise({ first: base, second: steps ?? value - base });

    return Math.min(
        Math.max(snapped ?? value, min ?? -Infinity),
        max ?? Infinity,
    );
}

/**
 * Adds to a number and holds the sum to the step and the limits. An empty field
 * starts at 0, or at the limit nearest to it. A number between two steps first
 * goes to the next one in the direction of `by`.
 *
 * @example
 * stepNumber({ value: 0.2, by: 0.1, step: 0.1 }); // 0.3
 * stepNumber({ value: 8, by: 5, step: 5 }); // 10
 * stepNumber({ value: null, by: 1, step: 1, min: 3 }); // 3
 */
export function stepNumber({
    value,
    by,
    ...limits
}: NumberRangeLimitsType & {
    /** The number now, or `null`. */
    readonly value: number | null;
    /** What to add, below 0 to go down. */
    readonly by: number;
}): number {
    if (value === null) return snapNumber(0, limits);

    const { step, min } = limits;
    const near = snapNumber(value, { step, min });
    // The step behind the number, so the sum is not one too far.
    const isPast = by > 0 ? near > value : near < value;
    const start = isPast
        ? addPrecise({ first: near, second: by > 0 ? -step : step })
        : near;
    const sum = addPrecise({ first: start ?? value, second: by });

    return snapNumber(sum ?? value, limits);
}
