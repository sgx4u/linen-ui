/**
 * The styled Container's Definition. The sizes are 36, 48, 64, 80 and 90rem
 * wide. Tailwind CSS has the first four, and the theme adds `wide`.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/**
 * A value of the Container's `size` Prop: the widest the content gets, from
 * `mobile` (36rem) to `wide` (90rem).
 */
export type ContainerSizeType = keyof typeof sizeClasses;

const baseClasses = "mx-auto w-full px-4";

const sizeClasses = {
    mobile: "max-w-xl",
    tablet: "max-w-3xl",
    laptop: "max-w-5xl",
    desktop: "max-w-7xl",
    wide: "max-w-wide",
} as const;

const containerClasses = { base: baseClasses, variants: { size: sizeClasses } };

/** The Props of the Container: the source of their values and defaults. */
export const containerProps = {
    anchor: { type: "text" },
    size: {
        type: "enum",
        values: Object.keys(sizeClasses) as ContainerSizeType[],
        default: "desktop",
    },
} as const;

/** The Container: centres any content and limits its width. */
export const containerDefinition: ComponentDefinitionType<
    typeof containerProps
> = /* @__PURE__ */ defineComponent({
    name: "Container",
    description: "Centres content and limits its width.",
    pattern: "static",
    parts: {
        root: { element: "div" },
    },
    children: "any",
    props: containerProps,
    classes: containerClasses,
});

/**
 * Gives the classes of a Container for one size.
 *
 * @example
 * containerClassName("laptop");
 * @see {@link containerDefinition} The Definition of the Container.
 */
export function containerClassName(size: ContainerSizeType): string {
    return classNameOf(containerClasses, { size });
}
