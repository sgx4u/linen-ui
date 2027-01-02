/**
 * The text of a number, such as `1,200`, `-3.5`, `€12.50`, `CHF 12` or `+40%`. Its
 * one sign is on either side of the currency.
 */
const numberText =
    /^(?!.*[-+−].*[-+−])[-+−]?(?:\p{L}{0,3}\p{Sc}\s?|[\p{L}/]{1,3}\s)?[-+−]?(?:\d{1,3}(?:,\d{2,3})*,\d{3}|\d+)(?:\.\d+)?\s?%?$/u;

/**
 * Reads the number a text holds, or gives `undefined` when it holds more than one
 * number with its sign, currency or percent. A comma goes between groups of digits,
 * and never before a fraction. Both `-` and the minus sign of `Intl` are read. The
 * currency stands first: a sign such as `€` or `US$`, or up to three letters and a
 * space, such as `CHF`, `Rs` or `S/`. Any other letters make it no number, as in `UI-101`.
 *
 * @example
 * numberIn("1,200"); // 1200
 * numberIn("12 days"); // undefined
 * numberIn("1,5"); // undefined
 * numberIn("UI-101"); // undefined
 */
export function numberIn(text: string): number | undefined {
    return numberText.test(text)
        ? Number(text.replace("−", "-").replace(/[^\d.-]/g, ""))
        : undefined;
}
