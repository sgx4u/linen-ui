/**
 * The styled StickyBox's Definition.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** A value of the StickyBox's `edge` Prop: the edge it sticks to. */
export type StickyBoxEdgeType = keyof typeof edgeClasses;

// Beside other content, wide content scrolls or wraps instead of widening it.
const baseClasses = "sticky z-10 max-w-full";
const edgeClasses = { top: "top-0", bottom: "bottom-0" } as const;

const stickyBoxClasses = { base: baseClasses, variants: { edge: edgeClasses } };

/** The Props of the StickyBox: the source of their values and defaults. */
export const stickyBoxProps = {
    edge: {
        type: "enum",
        values: Object.keys(edgeClasses) as StickyBoxEdgeType[],
        default: "top",
    },
} as const;

/**
 * The StickyBox: stays at the top or the bottom of what scrolls around it. It
 * takes any child, and has no background of its own.
 */
export const stickyBoxDefinition: ComponentDefinitionType<
    typeof stickyBoxProps
> = /* @__PURE__ */ defineComponent({
    name: "StickyBox",
    description: "Stays at the top or the bottom of what scrolls around it.",
    pattern: "static",
    parts: { root: { element: "div" } },
    children: "any",
    props: stickyBoxProps,
    classes: stickyBoxClasses,
});

/**
 * Gives the classes of a StickyBox for one edge.
 *
 * @example
 * stickyBoxClassName("top");
 * @see {@link stickyBoxDefinition} The Definition of the StickyBox.
 */
export function stickyBoxClassName(edge: StickyBoxEdgeType): string {
    return classNameOf(stickyBoxClasses, { edge });
}
