/**
 * The styled Switch's Definition.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** A value of the Switch's `size` Prop. */
export type SwitchSizeType = keyof typeof sizeClasses;
/** A value of the Switch's `variant` Prop. */
export type SwitchVariantType = keyof typeof variantClasses;
/** A value of the Switch's `state` Prop: `none`, or the color it has. */
export type SwitchStateType = keyof typeof stateClasses;

/** The thumb is `::before` of the `input`, so the Switch is one element. */
const baseClasses = "col-start-1 row-start-1 inline-flex shrink-0 cursor-pointer appearance-none items-center rounded-full p-0.5 transition-colors duration-slow before:rounded-full before:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:before:transition-none forced-colors:border forced-colors:before:bg-[ButtonText] forced-colors:checked:bg-[Highlight] forced-colors:checked:before:bg-[HighlightText]";

const variantClasses = {
    // The thumb slides by its margin, which takes the start side of the page.
    plain: "before:aspect-square before:h-full before:transition-[margin] before:duration-slow checked:before:ms-[calc(100%-var(--thumb))]",
    // The edge of the thumb that leads goes first and the other one follows, so
    // it is stretched on the way.
    squash: "relative before:absolute before:inset-y-0.5 before:inset-s-0.5 before:inset-e-[calc(100%-var(--thumb)-0.125rem)] before:[transition:inset-inline-start_var(--transition-duration-slow)_var(--ease-appear),inset-inline-end_var(--transition-duration-slow)_var(--ease-appear)_80ms] checked:before:inset-s-[calc(100%-var(--thumb)-0.125rem)] checked:before:inset-e-0.5 checked:before:[transition:inset-inline-end_var(--transition-duration-slow)_var(--ease-appear),inset-inline-start_var(--transition-duration-slow)_var(--ease-appear)_80ms] motion-reduce:checked:before:transition-none",
} as const;

/** The size of the track, and of the thumb that fits in it. */
const sizeClasses = {
    xs: "h-4 w-7 [--thumb:0.75rem]",
    sm: "h-5 w-9 [--thumb:1rem]",
    md: "h-6 w-11 [--thumb:1.25rem]",
    lg: "h-7 w-14 [--thumb:1.5rem]",
    xl: "h-8 w-16 [--thumb:1.75rem]",
} as const;

/** The color of the track for each state, which is gray while it is off. */
const stateClasses = {
    none: "bg-muted-dark checked:bg-primary",
    success: "bg-muted-dark checked:bg-success",
    warn: "bg-muted-dark checked:bg-warn",
    danger: "bg-muted-dark checked:bg-danger",
} as const;

const switchClasses = {
    base: baseClasses,
    variants: {
        variant: variantClasses,
        size: sizeClasses,
        state: stateClasses,
    },
} as const;

/** The Props of the Switch: the source of their values and defaults. */
export const switchProps = {
    label: { type: "text", required: true },
    name: { type: "text" },
    defaultChecked: { type: "boolean", default: false },
    required: { type: "boolean", default: false },
    disabled: { type: "boolean", default: false },
    onText: { type: "text" },
    offText: { type: "text" },
    variant: {
        type: "enum",
        values: Object.keys(variantClasses) as SwitchVariantType[],
        default: "plain",
    },
    size: {
        type: "enum",
        values: Object.keys(sizeClasses) as SwitchSizeType[],
        default: "md",
    },
    state: {
        type: "enum",
        values: Object.keys(stateClasses) as SwitchStateType[],
        default: "none",
    },
} as const;

/**
 * The Switch: turns a setting on or off at once. A Label names it.
 */
export const switchDefinition: ComponentDefinitionType<typeof switchProps> =
    /* @__PURE__ */ defineComponent({
        name: "Switch",
        description: "Turns a setting on or off.",
        pattern: "static",
        parts: {
            root: { element: "input", role: "switch" },
            text: { element: "span" },
        },
        props: switchProps,
        classes: switchClasses,
    });

/**
 * Gives the classes of the `input` of a Switch for one Variant, size and state.
 *
 * @example
 * switchClassName({ variant: "plain", size: "md", state: "none" });
 * @see {@link switchDefinition} The Definition of the Switch.
 * @see {@link switchTextClassName} Gives the classes of the words inside it.
 */
export function switchClassName(input: {
    /** The Variant to draw. */
    readonly variant: SwitchVariantType;
    /** The size to draw. */
    readonly size: SwitchSizeType;
    /** The state to draw. */
    readonly state: SwitchStateType;
}): string {
    return classNameOf(switchClasses, input);
}

/**
 * Gives the classes of the words inside a Switch: beside the thumb, on the side
 * it has left.
 *
 * @example
 * switchTextClassName(true);
 * @see {@link switchClassName} Gives the classes of the `input`.
 */
export function switchTextClassName(on: boolean): string {
    return on
        ? "pointer-events-none col-start-1 row-start-1 self-center ps-2.5 pe-8 text-xs font-medium whitespace-nowrap text-primary-foreground transition-opacity duration-slow not-data-shown:opacity-0 not-data-shown:duration-fast motion-reduce:transition-none"
        : "pointer-events-none col-start-1 row-start-1 self-center justify-self-end ps-8 pe-2.5 text-xs font-medium whitespace-nowrap text-foreground transition-opacity duration-slow not-data-shown:opacity-0 not-data-shown:duration-fast motion-reduce:transition-none";
}
