/**
 * The styled Stack's Definition. A row wraps when its children
 * do not fit beside each other.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** A value of the Stack's `direction` Prop. */
export type StackDirectionType = keyof typeof directionClasses;
/** A value of the Stack's `gap` Prop: the space between children. */
export type StackGapType = keyof typeof gapClasses;
/** A value of the Stack's `align` Prop: where children sit across the line. */
export type StackAlignType = keyof typeof alignClasses;
/** A value of the Stack's `justify` Prop: where children sit along the line. */
export type StackJustifyType = keyof typeof justifyClasses;

const directionClasses = {
    column: "flex-col",
    row: "flex-row flex-wrap",
} as const;
const gapClasses = {
    none: "gap-0",
    xs: "gap-1",
    sm: "gap-2",
    md: "gap-4",
    lg: "gap-6",
    xl: "gap-8",
} as const;
const alignClasses = {
    stretch: "items-stretch",
    start: "items-start",
    center: "items-center",
    end: "items-end",
} as const;
const justifyClasses = {
    start: "justify-start",
    center: "justify-center",
    end: "justify-end",
    between: "justify-between",
} as const;

const stackClasses = {
    // Beside other content, wide content scrolls or wraps instead of widening it.
    base: "flex max-w-full",
    variants: {
        direction: directionClasses,
        gap: gapClasses,
        align: alignClasses,
        justify: justifyClasses,
    },
};

/** The Props of the Stack: the source of their values and defaults. */
export const stackProps = {
    anchor: { type: "text" },
    direction: {
        type: "enum",
        values: Object.keys(directionClasses) as StackDirectionType[],
        default: "column",
    },
    gap: {
        type: "enum",
        values: Object.keys(gapClasses) as StackGapType[],
        default: "md",
    },
    align: {
        type: "enum",
        values: Object.keys(alignClasses) as StackAlignType[],
        default: "stretch",
    },
    justify: {
        type: "enum",
        values: Object.keys(justifyClasses) as StackJustifyType[],
        default: "start",
    },
} as const;

/**
 * The Stack: lays any children out in a column or a row. A row wraps when
 * its children do not fit beside each other.
 */
export const stackDefinition: ComponentDefinitionType<typeof stackProps> =
    /* @__PURE__ */ defineComponent({
        name: "Stack",
        description: "Lays its children out in a column or a row, with a gap.",
        pattern: "static",
        parts: { root: { element: "div" } },
        children: "any",
        props: stackProps,
        classes: stackClasses,
    });

/**
 * Gives the classes of a Stack for one value of each Variant.
 *
 * @example
 * stackClassName({
 *     direction: "row",
 *     gap: "sm",
 *     align: "center",
 *     justify: "between",
 * });
 * @see {@link stackDefinition} The Definition of the Stack.
 */
export function stackClassName(input: {
    /** Column or row. */
    readonly direction: StackDirectionType;
    /** The space between children. */
    readonly gap: StackGapType;
    /** Where children sit across the line. */
    readonly align: StackAlignType;
    /** Where children sit along the line. */
    readonly justify: StackJustifyType;
}): string {
    return classNameOf(stackClasses, input);
}
