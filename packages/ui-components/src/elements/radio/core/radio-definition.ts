/**
 * The styled Radio's Definition.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** A value of the Radio's `size` Prop. */
export type RadioSizeType = keyof typeof sizeClasses;
/** A value of the Radio's `state` Prop: `none`, or the color it has. */
export type RadioStateType = keyof typeof radioStateClasses;

const baseClasses = "inline-grid shrink-0 cursor-pointer appearance-none place-content-center rounded-full border-2 bg-background align-middle transition-colors before:scale-0 before:rounded-full before:transition-transform checked:before:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-danger aria-invalid:before:bg-danger motion-reduce:before:transition-none forced-colors:before:bg-[Highlight]";

const sizeClasses = {
    sm: "size-4 before:size-2",
    md: "size-5 before:size-2.5",
    lg: "size-6 before:size-3",
    xl: "size-7 before:size-3.5",
} as const;

/** The color of the border and of the dot, for each state. */
const radioStateClasses = {
    none: "border-muted-foreground before:bg-primary checked:border-primary",
    success: "border-success before:bg-success",
    warn: "border-warn before:bg-warn",
    danger: "border-danger before:bg-danger",
} as const;

const radioClasses = {
    base: baseClasses,
    variants: { size: sizeClasses, state: radioStateClasses },
};

/** The Props of the Radio: the source of their values and defaults. */
export const radioProps = {
    label: { type: "text", required: true },
    name: { type: "text" },
    value: { type: "text", required: true },
    defaultChecked: { type: "boolean", default: false },
    required: { type: "boolean", default: false },
    disabled: { type: "boolean", default: false },
    size: {
        type: "enum",
        values: Object.keys(sizeClasses) as RadioSizeType[],
        default: "md",
    },
    state: {
        type: "enum",
        values: Object.keys(radioStateClasses) as RadioStateType[],
        default: "none",
    },
} as const;

/**
 * The Radio: one choice of several, of which one is on. Those with
 * the same `name` are one choice, and a RadioGroup draws them all.
 */
export const radioDefinition: ComponentDefinitionType<typeof radioProps> =
    /* @__PURE__ */ defineComponent({
        name: "Radio",
        description: "One choice of several.",
        pattern: "static",
        parts: { root: { element: "input" } },
        props: radioProps,
        classes: radioClasses,
    });

/**
 * Gives the classes of a Radio for one size and state.
 *
 * @example
 * radioClassName({ size: "md", state: "none" });
 * @see {@link radioDefinition} The Definition of the Radio.
 */
export function radioClassName(input: {
    /** The size to draw. */
    readonly size: RadioSizeType;
    /** The state to draw. */
    readonly state: RadioStateType;
}): string {
    return classNameOf(radioClasses, input);
}
