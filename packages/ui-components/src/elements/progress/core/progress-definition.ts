/**
 * The styled Progress's Definition. The fill takes the text color of the Variant
 * and sits on a pale track, and the motion of the indeterminate form is in the
 * classes, behind `data-indeterminate`.
 */

import { classNameOf, cn, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** A value of the Progress's `shape` Prop. */
export type ProgressShapeType = keyof typeof shapeClasses;

/** A value of the Progress's `variant` Prop: the color of the fill. */
export type ProgressVariantType = keyof typeof variantClasses;
/** A value of the Progress's `size` Prop: how thick a bar or how big a ring is. */
export type ProgressSizeType = keyof typeof sizeClasses;
/** A value of the Progress's `fill` Prop: how the filled part of a bar looks. */
export type ProgressFillType =
    "solid" | "gradient" | "striped" | "shine" | "slide";
/** A piece of a Progress that has `details`. */
export type ProgressPartType = keyof typeof partClasses;

const shapeClasses = {
    // An empty bar has no width in a parent as wide as its content. The width
    // of `before` counts only there, and shows nothing.
    bar: "block w-full overflow-hidden rounded-full border bg-muted-accent before:block before:w-24 [&[data-indeterminate]>*]:animate-pulse motion-reduce:[&[data-indeterminate]>*]:animate-none",
    ring: "inline-block shrink-0 [&[data-indeterminate]>*]:animate-spin motion-reduce:[&[data-indeterminate]>*]:animate-none",
} as const;

const variantClasses = {
    primary: "text-primary",
    secondary: "text-secondary",
    success: "text-success",
    warn: "text-warn",
    danger: "text-danger",
} as const;

const sizeClasses = { sm: "", md: "", lg: "" } as const;

const partClasses = {
    // What the reader can point at, and reach with the Tab key.
    trigger: "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
    card: "flex w-64 flex-col gap-3 p-4 text-sm",
    head: "flex items-center justify-between gap-2 font-medium",
    rows: "flex max-h-60 flex-col gap-1 overflow-y-auto focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary",
    row: "flex items-center justify-between gap-2",
    name: "text-muted-foreground",
    value: "tabular-nums",
} as const;

const progressClasses = {
    variants: {
        shape: shapeClasses,
        variant: variantClasses,
        size: sizeClasses,
    },
    conditionals: [
        { when: { shape: "bar", size: "sm" }, apply: "h-1.5" },
        { when: { shape: "bar", size: "md" }, apply: "h-2" },
        { when: { shape: "bar", size: "lg" }, apply: "h-3" },
        { when: { shape: "ring", size: "sm" }, apply: "size-[1em]" },
        { when: { shape: "ring", size: "md" }, apply: "size-[1.5em]" },
        { when: { shape: "ring", size: "lg" }, apply: "size-[2em]" },
    ],
} as const;

/** The Props of the Progress: the source of their values and defaults. */
export const progressProps = {
    value: { type: "number", min: 0, default: 0 },
    max: { type: "number", min: 0, default: 100 },
    indeterminate: { type: "boolean", default: false },
    shape: {
        type: "enum",
        values: Object.keys(shapeClasses) as ProgressShapeType[],
        default: "bar",
    },
    variant: {
        type: "enum",
        values: Object.keys(variantClasses) as ProgressVariantType[],
        default: "primary",
    },
    size: {
        type: "enum",
        values: Object.keys(sizeClasses) as ProgressSizeType[],
        default: "md",
    },
    fill: {
        type: "enum",
        values: ["solid", "gradient", "striped", "shine", "slide"],
        default: "solid",
    },
    label: { type: "text", default: "Progress" },
    details: { type: "text-list" },
} as const;

/**
 * The Progress: a `progressbar` named by its `label` Prop.
 */
export const progressDefinition: ComponentDefinitionType<typeof progressProps> =
    /* @__PURE__ */ defineComponent({
        name: "Progress",
        description: "Shows how far along a task is, as a bar or a ring.",
        pattern: "static",
        parts: {
            root: { element: "div", role: "progressbar", nameRequired: true },
        },
        children: [],
        props: progressProps,
        nameProp: "label",
        classes: progressClasses,
    });

/**
 * Gives the classes of a Progress for one shape, Variant and size.
 *
 * @example
 * progressClassName({ shape: "bar", variant: "primary", size: "md" });
 * @see {@link progressDefinition} The Definition of the Progress.
 * @see {@link progressTrackClassName} Gives the class of the ring's track.
 */
export function progressClassName(input: {
    /** The shape to draw. */
    readonly shape: ProgressShapeType;
    /** The Variant to draw. */
    readonly variant: ProgressVariantType;
    /** The size to draw. */
    readonly size: ProgressSizeType;
}): string {
    return classNameOf(progressClasses, input);
}

/**
 * Gives the class of the circle under the fill of a ring. A bar is its own
 * track.
 *
 * @example
 * progressTrackClassName();
 * @see {@link progressClassName} Gives the classes of a Progress.
 */
export function progressTrackClassName(): string {
    return "stroke-muted-light";
}

/**
 * Gives the classes of one piece of a Progress that has `details`.
 *
 * @example
 * progressPartClassName("row");
 * @see {@link progressClassName} Gives the classes of the Progress itself.
 */
export function progressPartClassName(part: ProgressPartType): string {
    return partClasses[part];
}

/**
 * Fits a progress `value` and `max` to a progress bar.
 *
 * A `max` that is not above 0 becomes 100, and a `value` outside 0 to `max` is
 * held at the nearer end. `NaN`, as a share of nothing gives, counts as 0.
 *
 * @returns The `value`, from 0 to `max`, and the `max`, above 0.
 * @example
 * clampProgress(150, 100); // { value: 100, max: 100 }
 * @see {@link progressDefinition} The Definition of the Progress.
 * @see {@link progressClassName} Gives the classes of a Progress.
 */
export function clampProgress(
    value: number,
    max: number,
): { readonly value: number; readonly max: number } {
    const top = max > 0 ? max : 100;

    return { value: value > 0 ? Math.min(value, top) : 0, max: top };
}

/**
 * Gives the classes of the filled part of a bar. It glides to a new value, and
 * changes at once under reduced motion. A `gradient` runs into a second
 * color, a `striped` one has stripes that pass by, and a light passes over a
 * `shine`. Both stand still under reduced motion. While the Progress is
 * indeterminate, a `slide` is a short piece that goes along the bar.
 *
 * @example
 * progressFillClassName({ fill: "striped", variant: "primary" });
 * @see {@link progressDefinition} The Definition of the Progress.
 */
export function progressFillClassName(input: {
    /** How the filled part looks. */
    readonly fill: ProgressFillType;
    /** The Variant of the Progress. */
    readonly variant: ProgressVariantType;
}): string {
    const fills = {
        solid: "",
        gradient:
            input.variant === "secondary"
                ? "bg-linear-to-r from-current to-primary rtl:bg-linear-to-l"
                : "bg-linear-to-r from-current to-secondary rtl:bg-linear-to-l",
        striped: "animate-stripes bg-[linear-gradient(45deg,var(--glass)_25%,transparent_25%_50%,var(--glass)_50%_75%,transparent_75%)] bg-size-[1rem_1rem] motion-reduce:animate-none rtl:-scale-x-100",
        shine: "relative overflow-hidden after:absolute after:inset-0 after:animate-shine after:bg-linear-to-r after:from-transparent after:via-glass after:to-transparent motion-reduce:after:hidden motion-reduce:after:animate-none rtl:after:-scale-x-100",
        slide: "rtl:-scale-x-100 motion-safe:[[data-indeterminate]>&]:w-1/3! motion-safe:[[data-indeterminate]>&]:animate-slide!",
    };

    return cn(
        "me-auto h-full rounded-full bg-current transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none forced-colors:bg-[Highlight]",
        fills[input.fill],
    );
}
