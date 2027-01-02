/**
 * The styled Backdrop's Definition. The dim is the `overlay` of the theme, which
 * is dark in both Themes, and the light one is its `glass`.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** A value of the Backdrop's `variant` Prop: its color. */
export type BackdropVariantType = keyof typeof variantClasses;

const baseClasses = "fixed inset-0 z-50 backdrop-blur-sm transition-[opacity,display] transition-discrete duration-fast data-[state=closed]:pointer-events-none data-[state=closed]:hidden data-[state=closed]:opacity-0 motion-reduce:transition-none starting:opacity-0";
const variantClasses = {
    dark: "bg-overlay",
    light: "bg-glass",
    transparent: "bg-transparent",
} as const;

const backdropClasses = {
    base: baseClasses,
    variants: {
        variant: variantClasses,
    },
} as const;

/** The Props of the Backdrop: the source of their values and defaults. */
export const backdropProps = {
    variant: {
        type: "enum",
        values: Object.keys(variantClasses) as BackdropVariantType[],
        default: "dark",
    },
} as const;

/**
 * The Backdrop: a fixed layer that dims and blurs the whole page. It holds no
 * children.
 */
export const backdropDefinition: ComponentDefinitionType<typeof backdropProps> =
    /* @__PURE__ */ defineComponent({
        name: "Backdrop",
        description: "Dims and blurs the whole page.",
        pattern: "static",
        parts: { root: { element: "div" } },
        children: [],
        props: backdropProps,
        classes: backdropClasses,
    });

/**
 * Gives the classes of a Backdrop for one color.
 *
 * @example
 * backdropClassName({ variant: "dark" });
 * @see {@link backdropDefinition} The Definition of the Backdrop.
 */
export function backdropClassName(input: {
    /** The color to draw. */
    readonly variant: BackdropVariantType;
}): string {
    return classNameOf(backdropClasses, input);
}
