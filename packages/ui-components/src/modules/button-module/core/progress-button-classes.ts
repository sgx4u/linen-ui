/**
 * The classes of the ProgressButton: a Button that turns into the bar of a
 * Progress. The two have the classes of their own Definitions, so the ones here
 * change the shape of the Button and place the bar.
 */

import type { ButtonVariantType } from "../../../elements/button/core/button-definition.js";
import {
    progressProps,
    type ProgressVariantType,
} from "../../../elements/progress/core/progress-definition.js";
import { classNameOf } from "linen-ui";

/** A value of the ProgressButton's `size` Prop. */
export type ProgressButtonSizeType = keyof typeof sizeClasses;

/** A piece of a ProgressButton. */
export type ProgressButtonPartType = keyof typeof partClasses;

// The height of the Button, which it keeps while the Button is a thin bar.
const sizeClasses = {
    xs: "min-h-7",
    sm: "min-h-8",
    md: "min-h-10",
    lg: "min-h-12",
    xl: "min-h-14",
} as const;

const partClasses = {
    track: "relative flex min-w-0 grow items-center transition-[min-width] duration-slow ease-appear data-running:min-w-(--progress-width)! motion-reduce:transition-none",
    button: "min-w-0 grow overflow-hidden transition-[background-color,border-color,color,height] duration-slow ease-appear data-running:pointer-events-none data-running:h-1.5 data-running:rounded-full data-running:text-transparent! data-running:not-data-done:border-transparent data-running:not-data-done:bg-muted motion-reduce:transition-none",
    bar: "absolute inset-x-0 top-1/2 -translate-y-1/2 transition-opacity delay-150 duration-normal motion-reduce:transition-none starting:opacity-0",
    percent: "absolute end-0 top-1/2 mt-1.5 text-xs leading-none text-muted-foreground tabular-nums transition-opacity delay-150 duration-normal motion-reduce:transition-none starting:opacity-0",
} as const;

const progressButtonClasses = {
    base: "inline-flex max-w-full min-w-0 shrink-0 items-center justify-center",
    variants: { size: sizeClasses },
};

/**
 * Gives the classes of the box around a ProgressButton for one size. It keeps
 * the height of the Button.
 *
 * @example
 * progressButtonClassName("md");
 * @see {@link progressButtonPartClassName} Gives those of what is in it.
 */
export function progressButtonClassName(size: ProgressButtonSizeType): string {
    return classNameOf(progressButtonClasses, { size });
}

/**
 * Gives the classes of the `track` around the others, which has the width of the
 * bar under `data-running`, those that turn the `button` into the line under the
 * bar, or those of the `bar` over it, or of the `percent` below.
 *
 * Under `data-done` too the Button has its own colors again, which the full bar
 * covers until it goes.
 *
 * @example
 * progressButtonPartClassName("bar");
 * @see {@link progressButtonClassName} Gives those of the box around them.
 */
export function progressButtonPartClassName(
    part: ProgressButtonPartType,
): string {
    return partClasses[part];
}

/**
 * Gives the color of the bar that goes with a Variant of the Button: the one
 * its name starts with, or `primary`.
 *
 * @example
 * progressButtonBarVariant("danger-light"); // "danger"
 */
export function progressButtonBarVariant(
    variant: ButtonVariantType,
): ProgressVariantType {
    return (
        progressProps.variant.values.find((name) => variant.startsWith(name)) ??
        progressProps.variant.default
    );
}
