/**
 * The ButtonGroupSeparator's Definition: the gap between two sets of buttons in
 * a ButtonGroup, whose classes round the buttons beside it.
 */

import { defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

// As wide as it is high, for a row and for a column.
const separatorClasses = "m-0 size-2 shrink-0 border-0";

/** The ButtonGroupSeparator has no Props of its own. */
export const buttonGroupSeparatorProps = {} as const;

/** The ButtonGroupSeparator: a gap that splits a ButtonGroup into sets. */
export const buttonGroupSeparatorDefinition: ComponentDefinitionType<
    typeof buttonGroupSeparatorProps
> = /* @__PURE__ */ defineComponent({
    name: "ButtonGroupSeparator",
    description: "In a ButtonGroup: a gap that splits its buttons into sets.",
    pattern: "static",
    parts: { root: { element: "hr" } },
    children: [],
    props: buttonGroupSeparatorProps,
    classes: { base: separatorClasses },
});

/**
 * Gives the classes of a ButtonGroupSeparator, for a group of either
 * orientation.
 *
 * @example
 * buttonGroupSeparatorClassName();
 * @see {@link buttonGroupSeparatorDefinition} The Definition.
 */
export function buttonGroupSeparatorClassName(): string {
    return separatorClasses;
}
