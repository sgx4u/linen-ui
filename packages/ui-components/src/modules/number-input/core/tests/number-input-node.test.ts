import { expect, test } from "vitest";
import {
    numberInputDefinition,
    numberInputPartClassName,
} from "../number-input-definition.js";
import {
    numberFormatterOf,
    readNumber,
    snapNumber,
    stepNumber,
} from "../number-value.js";
import fixture from "./number-input.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(numberInputDefinition.schema).toEqual(fixture.schema);
    expect(numberInputPartClassName("stack")).toContain("flex-col");
});

test("words of the format are read, and other words are not", () => {
    const dollars = { style: "currency", currency: "USD" } as const;
    const days = { style: "unit", unit: "day", unitDisplay: "long" } as const;

    expect(
        readNumber({ text: "$1,234.50", locale: "en", format: dollars }),
    ).toBe(1234.5);
    expect(readNumber({ text: "-$2", locale: "en", format: dollars })).toBe(-2);
    expect(readNumber({ text: "3 days", locale: "en", format: days })).toBe(3);
    expect(readNumber({ text: "1 day", locale: "en", format: days })).toBe(1);
    expect(
        readNumber({ text: "29%", locale: "en", format: { style: "percent" } }),
    ).toBe(0.29);
    expect(readNumber({ text: "1.234,5", locale: "de" })).toBe(1234.5);
    expect(readNumber({ text: "  ", locale: "en" })).toBeNull();
    expect(readNumber({ text: "12a", locale: "en" })).toBeUndefined();
});

test("what a format writes is read back, in each plural form", () => {
    const formats: readonly Intl.NumberFormatOptions[] = [
        {},
        { style: "percent" },
        { style: "currency", currency: "USD" },
        { style: "currency", currency: "USD", currencySign: "accounting" },
        { style: "currency", currency: "USD", currencyDisplay: "name" },
        { style: "currency", currency: "JPY", currencyDisplay: "name" },
        { style: "unit", unit: "day", unitDisplay: "long" },
        { style: "unit", unit: "kilogram", unitDisplay: "long" },
    ];
    const locales = [
        "en",
        "de",
        "fr",
        "es",
        "pt",
        "pl",
        "cs",
        "sk",
        "ru",
        "ar",
        "ja",
    ];
    const amounts = [0, 1, 1.5, 2, 3, 5, 11, 21, 100, 1234.5, 1e6, -1, -1234.5];
    const limits = { step: 0.01 };

    for (const locale of locales) {
        for (const format of formats) {
            for (const amount of amounts) {
                const formatter = numberFormatterOf({
                    locale,
                    format,
                    limits,
                });
                // Arabic writes "one day" as a word alone.
                const hasDigits = formatter
                    .formatToParts(amount)
                    .some((part) => part.type === "integer");
                if (!hasDigits) continue;

                const text = formatter.format(amount);
                expect(
                    readNumber({ text, locale, format }),
                    `${locale} ${JSON.stringify(format)} ${text}`,
                ).toBe(amount);
            }
        }
    }
});

test.each([
    { locale: "de-AT", currency: "EUR", other: "1 234,5" },
    { locale: "fr-CH", currency: "CHF", other: "1'234,5" },
    { locale: "en-CH", currency: "EUR", other: "1'234.5" },
])(
    "an amount of $locale is read in the signs of money and of a plain number",
    ({ locale, currency, other }) => {
        const format = { style: "currency", currency } as const;
        const written = new Intl.NumberFormat(locale, format).format(1234.5);

        expect(readNumber({ text: written, locale, format })).toBe(1234.5);
        expect(readNumber({ text: other, locale, format })).toBe(1234.5);
    },
);

test("every decimal a step can reach is written", () => {
    const write = (
        value: number,
        limits: Parameters<typeof snapNumber>[1],
        format?: Intl.NumberFormatOptions,
    ): string =>
        numberFormatterOf({ locale: "en", format, limits }).format(value);

    expect(write(1.2345, { step: 0.0001 })).toBe("1.2345");
    expect(write(1.0005, { step: 1, min: 0.0005 })).toBe("1.0005");
    expect(write(0.1255, { step: 0.0005 }, { style: "percent" })).toBe("12.55%");
    const dollars = { style: "currency", currency: "USD" } as const;
    expect(write(2, { step: 0.001 }, dollars)).toBe("$2.00");
    expect(write(2.125, { step: 0.001 }, dollars)).toBe("$2.125");
    // A format that names its digits keeps them.
    expect(write(1.2345, { step: 0.0001 }, { maximumFractionDigits: 1 })).toBe("1.2");
    expect(
        write(1.2345, { step: 0.0001 }, { maximumSignificantDigits: 2 }),
    ).toBe("1.2");
});

test("numbers go to a step and stay in the limits", () => {
    expect(snapNumber(7, { step: 5 })).toBe(5);
    expect(snapNumber(8, { step: 5, min: 1 })).toBe(6);
    expect(snapNumber(99, { step: 5, max: 12 })).toBe(12);
    expect(stepNumber({ value: 0.2, by: 0.1, step: 0.1 })).toBe(0.3);
    expect(stepNumber({ value: 8, by: 5, step: 5 })).toBe(10);
    expect(stepNumber({ value: 7, by: 5, step: 5 })).toBe(10);
    expect(stepNumber({ value: 8, by: -5, step: 5 })).toBe(5);
    expect(stepNumber({ value: 7, by: -5, step: 5 })).toBe(5);
    expect(stepNumber({ value: 100, by: -30, step: 30, max: 100 })).toBe(90);
    expect(stepNumber({ value: 100, by: 30, step: 30, max: 100 })).toBe(100);
    expect(stepNumber({ value: 8, by: 50, step: 5 })).toBe(55);
    expect(stepNumber({ value: null, by: 1, step: 1 })).toBe(0);
    expect(stepNumber({ value: null, by: -1, step: 1, min: 3 })).toBe(3);
});

test("a step or a sum that cannot be worked out keeps the number", () => {
    // A step of 0 rounds to nothing.
    expect(snapNumber(7.3, { step: 0 })).toBe(7.3);
    // No finite number is past the limit.
    expect(snapNumber(Infinity, { step: 1, max: 10 })).toBe(10);
    // Too large a sum for a number.
    expect(stepNumber({ value: 1e308, by: 1e308, step: 1 })).toBe(1e308);
    // The step behind it is too far below for a number.
    expect(
        stepNumber({ value: -1.79e308, by: 1.2e308, step: 1.2e308 }),
    ).toBeGreaterThan(-1.79e308);
});

test("an amount of a format that rounds to a coin is read", () => {
    const format = {
        style: "currency",
        currency: "CHF",
        roundingIncrement: 5,
    } as const;

    expect(readNumber({ text: "CHF 2.05", locale: "en", format })).toBe(2.05);
});
