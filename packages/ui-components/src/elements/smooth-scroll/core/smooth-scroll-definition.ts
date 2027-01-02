/** The SmoothScroll's Definition. */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";
import { scrollAreaProps } from "../../scroll-area/core/scroll-area-definition.js";

const smoothScrollClasses = {
    base: "min-w-0 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary",
};

/** The Props of the SmoothScroll: the source of their values and defaults. */
export const smoothScrollProps = {
    momentum: { type: "number", min: 0, max: 1, default: 0.5 },
    orientation: {
        type: "enum",
        values: scrollAreaProps.orientation
            .values as typeof scrollAreaProps.orientation.values,
        default: "both",
    },
} as const;

/**
 * The SmoothScroll: makes the mouse wheel glide over what is in it.
 */
export const smoothScrollDefinition: ComponentDefinitionType<
    typeof smoothScrollProps
> = /* @__PURE__ */ defineComponent({
    name: "SmoothScroll",
    description: "Makes the mouse wheel glide over what is in it.",
    pattern: "static",
    parts: { root: { element: "div" } },
    children: "any",
    props: smoothScrollProps,
    classes: smoothScrollClasses,
});

/**
 * Gives the classes of a SmoothScroll.
 *
 * @example
 * smoothScrollClassName();
 * @see {@link smoothScrollDefinition} The Definition of the SmoothScroll.
 */
export function smoothScrollClassName(): string {
    return classNameOf(smoothScrollClasses);
}
