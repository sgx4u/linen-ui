/** The NumberTicker's Definition: a number whose digits roll to a new value. */

import { defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** The name of a Part inside a NumberTicker. */
export type NumberTickerPartType = keyof typeof partClasses;

const numberTickerClasses = {
    // A copy takes the hidden number, and not all the digits of each column.
    base: "inline-flex whitespace-pre tabular-nums [&>[aria-hidden]]:select-none",
};

const partClasses = {
    // The fades cover the digits that leave and come.
    digit: "inline-block h-lh overflow-clip mask-y-from-85% mask-y-to-100%",
    // A page is printed at once, and a digit still on its way would be a wrong one.
    digits: "flex flex-col transition-[translate] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none print:transition-none",
} as const;

/** The Props of the NumberTicker: the source of their values and defaults. */
export const numberTickerProps = {
    value: { type: "number", required: true },
    from: { type: "number" },
    locale: { type: "text", format: "locale", default: "en" },
} as const;

/** The NumberTicker: a number whose digits roll to each new value. */
export const numberTickerDefinition: ComponentDefinitionType<
    typeof numberTickerProps
> = /* @__PURE__ */ defineComponent({
    name: "NumberTicker",
    description: "A number whose digits roll to each new value.",
    pattern: "static",
    parts: { root: { element: "span" }, digit: { element: "span" } },
    children: [],
    props: numberTickerProps,
    classes: numberTickerClasses,
});

/**
 * Gives the classes of a NumberTicker.
 *
 * @example
 * numberTickerClassName();
 * @see {@link numberTickerPartClassName} Gives those of a digit.
 */
export function numberTickerClassName(): string {
    return numberTickerClasses.base;
}

/**
 * Gives the classes of one Part inside a NumberTicker.
 *
 * @example
 * numberTickerPartClassName("digit");
 * @see {@link numberTickerClassName} Gives those of the root.
 */
export function numberTickerPartClassName(part: NumberTickerPartType): string {
    return partClasses[part];
}
