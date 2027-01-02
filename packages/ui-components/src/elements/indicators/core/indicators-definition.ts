/**
 * The styled Indicators' Definition.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

const baseClasses = "text-danger-dark";

const indicatorsClasses = { base: baseClasses };

const indicatorsProps = { label: { type: "text" } } as const;

/**
 * The Indicators: the star that marks a required field.
 */
export const indicatorsDefinition: ComponentDefinitionType<
    typeof indicatorsProps
> = /* @__PURE__ */ defineComponent({
    name: "Indicators",
    description: "The star that marks a required field.",
    pattern: "static",
    parts: { root: { element: "span" } },
    children: [],
    props: indicatorsProps,
    classes: indicatorsClasses,
});

/**
 * Gives the classes of the star.
 *
 * @example
 * indicatorsClassName();
 * @see {@link indicatorsDefinition} The Definition of the Indicators.
 */
export function indicatorsClassName(): string {
    return classNameOf(indicatorsClasses);
}
