/**
 * The LiquidHeart's Definition: a Toggle with a heart that fills like a glass.
 * The Toggle has the classes of its own Definition, so the ones here draw the
 * heart.
 */

import {
    toggleProps,
    type ToggleSizeType,
} from "../../../elements/toggle/core/toggle-definition.js";
import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** A piece of a LiquidHeart. */
export type LiquidHeartPartType = keyof typeof partClasses;

const liquidHeartClasses = {
    base: "rounded-full px-0 hover:bg-transparent aria-pressed:bg-transparent forced-colors:aria-pressed:bg-transparent forced-colors:aria-pressed:text-[Highlight]",
};

const partClasses = {
    // It gives way under the pointer and springs back.
    heart: "relative block size-[1.6em] transition-[scale] duration-slow ease-spring motion-reduce:transition-none [button:active>&]:scale-80",
    // The filled heart shows through a mask: a row of waves, and all that is
    // under them. The mask rises from below the heart to above it, and the waves
    // pass to the side on the way.
    liquid: "absolute inset-0 size-full [mask-image:radial-gradient(60%_100%_at_50%_100%,currentColor_90%,transparent),linear-gradient(currentColor_0_0)] mask-size-[0.8em_0.25em,100%_100%] mask-position-[0_1.6em,0_1.85em] [mask-repeat:repeat-x,no-repeat] fill-danger stroke-danger transition-[mask-position] duration-slow ease-slide in-aria-pressed:mask-position-[-1.6em_-0.25em,0_0] in-aria-pressed:duration-[450ms] motion-reduce:transition-none forced-colors:fill-[Highlight]",
    outline: "absolute inset-0 size-full transition-colors duration-slow in-aria-pressed:text-danger-dark motion-reduce:transition-none forced-colors:in-aria-pressed:text-[Highlight]",
    // The light that a wet heart reflects, once it is full.
    shine: "absolute start-[24%] top-[25%] h-[10%] w-[18%] -rotate-35 rounded-full bg-light opacity-0 in-aria-pressed:opacity-70 in-aria-pressed:transition-opacity in-aria-pressed:delay-[350ms] in-aria-pressed:duration-normal motion-reduce:transition-none forced-colors:hidden",
} as const;

/** The Props of the LiquidHeart: those of the Toggle that it takes. */
export const liquidHeartProps = {
    label: { type: "text", default: "Like" },
    defaultPressed:
        toggleProps.defaultPressed as typeof toggleProps.defaultPressed,
    disabled: toggleProps.disabled as typeof toggleProps.disabled,
    size: {
        type: "enum",
        values: toggleProps.size.values as readonly ToggleSizeType[],
        default: "md",
    },
} as const;

/**
 * The LiquidHeart: a Toggle for liking something.
 */
export const liquidHeartDefinition: ComponentDefinitionType<
    typeof liquidHeartProps
> = /* @__PURE__ */ defineComponent({
    name: "LiquidHeart",
    description: "A heart that fills when something is liked.",
    pattern: "static",
    parts: {
        root: { element: "button", role: "button", nameRequired: true },
        heart: { element: "span" },
    },
    children: [],
    props: liquidHeartProps,
    nameProp: "label",
    classes: liquidHeartClasses,
});

/**
 * Gives the classes that a LiquidHeart adds to its Toggle.
 *
 * @example
 * liquidHeartClassName();
 * @see {@link liquidHeartPartClassName} Gives those of the heart in it.
 */
export function liquidHeartClassName(): string {
    return classNameOf(liquidHeartClasses);
}

/**
 * Gives the classes of the `heart`, or of the `liquid`, the `outline` or the
 * `shine` in it. They change while the Toggle around them is pressed.
 *
 * @example
 * liquidHeartPartClassName("liquid");
 * @see {@link liquidHeartClassName} Gives those of the Toggle.
 */
export function liquidHeartPartClassName(part: LiquidHeartPartType): string {
    return partClasses[part];
}
