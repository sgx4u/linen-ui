/**
 * The styled Loader's Definition. The mark takes the size and the color of
 * the text around it, and stands still under reduced motion.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** A value of the Loader's `variant` Prop: what the mark looks like. */
export type LoaderVariantType = keyof typeof variantClasses;

const baseClasses = "inline-flex size-[1em] shrink-0";

const variantClasses = {
    spin: "animate-spin motion-reduce:animate-none",
    spokes: "",
    dots: "",
} as const;

const loaderClasses = {
    base: baseClasses,
    variants: { variant: variantClasses },
};

/** The Props of the Loader: the source of their values and defaults. */
export const loaderProps = {
    label: { type: "text", default: "Loading" },
    variant: {
        type: "enum",
        values: Object.keys(variantClasses) as LoaderVariantType[],
        default: "spin",
    },
} as const;

/**
 * The Loader: a moving mark with the `status` role, named by its `label`
 * Prop.
 */
export const loaderDefinition: ComponentDefinitionType<typeof loaderProps> =
    /* @__PURE__ */ defineComponent({
        name: "Loader",
        description: "Says that something is busy.",
        pattern: "static",
        parts: {
            root: { element: "span", role: "status", nameRequired: true },
        },
        children: [],
        props: loaderProps,
        nameProp: "label",
        classes: loaderClasses,
    });

/**
 * Gives the classes of a Loader for one Variant.
 *
 * The mark takes the size of the text around it and stands still under reduced
 * motion.
 *
 * @example
 * loaderClassName("spin");
 * @see {@link loaderDefinition} The Definition of the Loader.
 * @see {@link loaderPieceClassName} Gives the classes of a spoke or a dot.
 */
export function loaderClassName(variant: LoaderVariantType): string {
    return classNameOf(loaderClasses, { variant });
}

/**
 * Gives the classes of one spoke or one dot. They move one after the other when
 * each has a later start.
 *
 * @example
 * loaderPieceClassName("dots");
 * @see {@link loaderClassName} Gives the classes around them.
 */
export function loaderPieceClassName(
    variant: Exclude<LoaderVariantType, "spin">,
): string {
    return variant === "spokes"
        ? "animate-spoke motion-reduce:animate-none"
        : "origin-center animate-dot transform-fill motion-reduce:animate-none";
}
