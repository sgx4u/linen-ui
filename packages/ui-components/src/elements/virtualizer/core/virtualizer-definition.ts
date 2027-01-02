/**
 * The styled Virtualizer's Definition. In a Page document its children are the
 * items. In JSX a function draws each one.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

const baseClasses = "relative size-full overflow-auto";

const virtualizerClasses = { base: baseClasses };

/** The Props of the Virtualizer: the source of their values and defaults. */
export const virtualizerProps = {
    itemSize: { type: "number", min: 1, required: true },
    height: { type: "number", min: 1, default: 320 },
    overscan: { type: "number", min: 0, whole: true, default: 2 },
} as const;

/**
 * The Virtualizer: draws only the items near the view of a long list. In a
 * Page document each child is an item.
 */
export const virtualizerDefinition: ComponentDefinitionType<
    typeof virtualizerProps
> = /* @__PURE__ */ defineComponent({
    name: "Virtualizer",
    description: "Draws only the items of a long list that are near the view.",
    pattern: "static",
    parts: { root: { element: "div" } },
    children: "any",
    props: virtualizerProps,
    classes: virtualizerClasses,
});

/**
 * Gives the classes of the element that scrolls.
 *
 * @example
 * virtualizerClassName();
 * @see {@link virtualizerDefinition} The Definition of the Virtualizer.
 */
export function virtualizerClassName(): string {
    return classNameOf(virtualizerClasses);
}
