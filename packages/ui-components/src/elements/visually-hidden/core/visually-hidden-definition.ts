/**
 * The styled VisuallyHidden's Definition.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

const baseClasses = "sr-only focus-within:not-sr-only";

const visuallyHiddenClasses = { base: baseClasses };

const visuallyHiddenProps = {
    text: { type: "text" },
} as const;

/**
 * What may be hidden from sight: words, and a Link, for a skip link that
 * shows while it has focus. A reader of the page who tabs would lose their place in any
 * other control.
 */
const hiddenChildren = ["Link", "Text"];

/**
 * The VisuallyHidden: words a screen reader reads and the page does not show.
 * A Link inside shows while it has focus.
 */
export const visuallyHiddenDefinition: ComponentDefinitionType<
    typeof visuallyHiddenProps
> = /* @__PURE__ */ defineComponent({
    name: "VisuallyHidden",
    description: "Words a screen reader reads and the page does not show.",
    pattern: "static",
    parts: {
        root: { element: "span" },
    },
    children: hiddenChildren,
    props: visuallyHiddenProps,
    classes: visuallyHiddenClasses,
});

/**
 * Gives the classes of a VisuallyHidden.
 *
 * The content shows while an element inside it has focus.
 *
 * @decision What has focus always shows, because a keyboard reader would lose
 * their place on a Link they cannot see.
 * @example
 * visuallyHiddenClassName();
 * @see {@link visuallyHiddenDefinition} The Definition of the VisuallyHidden.
 */
export function visuallyHiddenClassName(): string {
    return classNameOf(visuallyHiddenClasses);
}
