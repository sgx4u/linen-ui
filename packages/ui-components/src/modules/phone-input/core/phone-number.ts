/**
 * The text of a PhoneInput and its value: how a number is written while it is
 * typed, and the E.164 text that the form gets.
 */

import { getFormattedCaret } from "@sgx4u/string";
import {
    formatPartialPhoneNumber,
    formatPhoneNumber,
    getExamplePhoneNumber,
    getPartialPhoneNumberCountry,
    getPhoneNumberIssue,
    parsePhoneNumber,
} from "@sgx4u/validate";

/** Why a number of a PhoneInput is not a valid one. */
export type PhoneInputIssueType = ReturnType<typeof getPhoneNumberIssue>;

/** How a country writes its numbers. */
export type DialType = {
    /** The calling code, without `+`. */
    readonly callingCode: string;
    /** The digit typed before a number inside the country, or `""`. */
    readonly trunk: string;
    /** An example mobile number, as the country writes it. */
    readonly example: string;
};

/** The English names of the codes that the country data does not have. */
export const unlistedCountryNames: Readonly<Record<string, string>> = {
    AC: "Ascension Island",
    TA: "Tristan da Cunha",
    XK: "Kosovo",
};

const dials = /* @__PURE__ */ new Map<string, DialType>();

/**
 * Gives the calling code, the trunk prefix and an example number of a country.
 *
 * @example
 * dialOf("GB"); // { callingCode: "44", trunk: "0", example: "07400 123456" }
 */
export function dialOf(country: string): DialType {
    const known = dials.get(country);
    if (known !== undefined) return known;

    const number = getExamplePhoneNumber(country) ?? "";
    const parsed = parsePhoneNumber(number);
    const example =
        formatPhoneNumber({ text: number, format: "national" }) ?? "";
    const digits = example.replace(/\D/g, "");
    const national = parsed?.nationalNumber ?? "";
    const dial = {
        callingCode: parsed?.callingCode ?? "",
        trunk: digits.endsWith(national)
            ? digits.slice(0, digits.length - national.length)
            : "",
        example,
    };
    dials.set(country, dial);

    return dial;
}

/** What can be in a number: digits, a `+` and the marks between them. */
function cleaned(text: string): string {
    return text.normalize("NFKC").replace(/[^\p{Nd}+()./ -]/gu, "");
}

/**
 * Writes typed text as the country does, and keeps the caret beside the digit it
 * was beside.
 *
 * @example
 * writePhoneNumber({ text: "4155550123", caret: 10, country: "US" });
 * // { text: "(415) 555-0123", caret: 14 }
 */
export function writePhoneNumber(input: {
    /** Everything in the field. */
    readonly text: string;
    /** Where the caret is in it. */
    readonly caret: number;
    /** The country that is chosen. */
    readonly country: string;
}): { readonly text: string; readonly caret: number } {
    const text = cleaned(input.text);
    const formatted = formatPartialPhoneNumber({
        text,
        country: input.country,
    });

    return {
        text: formatted,
        caret: getFormattedCaret({
            text,
            caret: cleaned(input.text.slice(0, input.caret)).length,
            formatted,
            isKept: (character) => /[\p{Nd}+]/u.test(character),
        }),
    };
}

/**
 * Gives the E.164 text of what is typed, as far as it goes: `""` without a
 * number, and the calling code with the digits so far while it is incomplete.
 *
 * @example
 * valueOfText("07400 12", "GB"); // "+44740012"
 */
export function valueOfText(text: string, country: string): string {
    // The `(0)` of `+44 (0)20` is not dialled from abroad.
    const dialled = text.trimStart().startsWith("+")
        ? text.replace("(0)", "")
        : text;
    const written = formatPartialPhoneNumber({ text: dialled, country });
    const complete = formatPhoneNumber({
        text: written,
        country,
        format: "e164",
    });
    if (complete !== undefined) return complete;
    let digits = written.replace(/\D/g, "");
    if (written.startsWith("+")) return digits === "" ? "" : `+${digits}`;

    const { callingCode, trunk } = dialOf(country);
    // In North America the 1 before a number is its calling code.
    const prefix = callingCode === "1" ? "1" : trunk;
    if (prefix !== "" && digits.startsWith(prefix)) {
        digits = digits.slice(prefix.length);
    }

    return digits === "" ? "" : `+${callingCode}${digits}`;
}

/**
 * Writes a value for the field: a number of the country as it is written inside
 * it, and any other in its international form.
 *
 * @example
 * textOfValue("+14155550123", "US"); // "(415) 555-0123"
 * textOfValue("+447400123456", "US"); // "+44 7400 123456"
 */
export function textOfValue(value: string, country: string): string {
    if (!value.startsWith("+")) {
        return formatPartialPhoneNumber({ text: value, country });
    }
    const { callingCode, trunk } = dialOf(country);
    const rest = value.slice(callingCode.length + 1);
    const home =
        value.startsWith(`+${callingCode}`) &&
        rest !== "" &&
        dialOf(countryOfText(value, country) ?? country).callingCode ===
            callingCode;
    if (!home) return formatPartialPhoneNumber({ text: value });

    return (
        formatPhoneNumber({ text: value, format: "national" }) ??
        formatPartialPhoneNumber({ text: trunk + rest, country })
    );
}

/**
 * Gives the country of typed text: that of its calling code when it starts with
 * `+`, else the country that is chosen. `undefined` while a calling code does
 * not tell.
 *
 * @example
 * countryOfText("+44 74", "US"); // "GB"
 */
export function countryOfText(
    text: string,
    country: string,
): string | undefined {
    return getPartialPhoneNumberCountry({ text, country });
}

/**
 * Says why typed text is not a number of one of the countries.
 *
 * @returns `undefined` for a valid number.
 * @example
 * phoneNumberIssue({ text: "201555", country: "US" }); // "tooShort"
 */
export function phoneNumberIssue(input: {
    /** What is typed. */
    readonly text: string;
    /** The country that is chosen. */
    readonly country: string;
    /** The countries that are taken, or every one. */
    readonly countries?: readonly string[] | undefined;
}): PhoneInputIssueType {
    const { text, country, countries } = input;
    const issue = getPhoneNumberIssue({ text, country });
    if (issue !== undefined || countries === undefined) return issue;

    const found = parsePhoneNumber({ text, country })?.country;

    return found === undefined || countries.includes(found)
        ? undefined
        : "unknownCountry";
}
