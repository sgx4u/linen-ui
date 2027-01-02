/**
 * The DirectionProvider's Definition: a box without a size, so it changes the
 * direction of what is in it and nothing of the layout.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** A value of the DirectionProvider's `dir` Prop. */
export type DirectionType = (typeof directionProviderProps.dir.values)[number];

const directionProviderClasses = {
    base: "contents",
};

/** The Props of the DirectionProvider: the source of their values and defaults. */
export const directionProviderProps = {
    dir: {
        type: "enum",
        values: ["ltr", "rtl"],
        default: "ltr",
    },
} as const;

/**
 * The DirectionProvider: gives everything in it one direction.
 */
export const directionProviderDefinition: ComponentDefinitionType<
    typeof directionProviderProps
> = /* @__PURE__ */ defineComponent({
    name: "DirectionProvider",
    description: "Gives everything in it one direction.",
    pattern: "static",
    parts: { root: { element: "div" } },
    children: "any",
    props: directionProviderProps,
    classes: directionProviderClasses,
});

/**
 * Gives the classes of a DirectionProvider.
 *
 * @example
 * directionProviderClassName();
 * @see {@link directionProviderDefinition} The Definition behind them.
 */
export function directionProviderClassName(): string {
    return classNameOf(directionProviderClasses);
}
