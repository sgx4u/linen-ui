/**
 * The styled ToggleGroup's Definition.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";
import { toggleProps } from "../../toggle/core/toggle-definition.js";

/** A value of the ToggleGroup's `orientation` Prop. */
export type ToggleGroupOrientationType = keyof typeof orientationClasses;

const orientationClasses = {
    horizontal: "flex-row items-center",
    vertical: "flex-col items-stretch",
} as const;

const toggleGroupClasses = {
    base: "inline-flex w-max max-w-full flex-wrap gap-1",
    variants: { orientation: orientationClasses },
};

/** The Props of the ToggleGroup: the source of their values and defaults. */
export const toggleGroupProps = {
    label: { type: "text", required: true },
    options: { type: "text-list", required: true },
    defaultValue: { type: "text-list", default: [] },
    multiple: { type: "boolean", default: false },
    disabled: { type: "boolean", default: false },
    orientation: {
        type: "enum",
        values: Object.keys(orientationClasses) as ToggleGroupOrientationType[],
        default: "horizontal",
    },
    variant: {
        type: "enum",
        values: toggleProps.variant.values as typeof toggleProps.variant.values,
        default: "outline",
    },
    size: toggleProps.size as typeof toggleProps.size,
} as const;

/**
 * The ToggleGroup: Toggles that belong together, of which one or several are
 * pressed.
 */
export const toggleGroupDefinition: ComponentDefinitionType<
    typeof toggleGroupProps
> = /* @__PURE__ */ defineComponent({
    name: "ToggleGroup",
    description: "Toggles that belong together.",
    pattern: "static",
    parts: { root: { element: "div", role: "group", nameRequired: true } },
    props: toggleGroupProps,
    classes: toggleGroupClasses,
});

/**
 * Gives the classes of a ToggleGroup for one orientation.
 *
 * @example
 * toggleGroupClassName("horizontal");
 * @see {@link toggleGroupDefinition} The Definition of the ToggleGroup.
 */
export function toggleGroupClassName(
    orientation: ToggleGroupOrientationType,
): string {
    return classNameOf(toggleGroupClasses, { orientation });
}
