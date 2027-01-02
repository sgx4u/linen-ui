/**
 * The styled Skeleton's Definition. The pulse stops when
 * the reader asks for reduced motion.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** A value of the Skeleton's `shape` Prop. */
export type SkeletonShapeType = keyof typeof shapeClasses;
/** A value of the Skeleton's `animation` Prop. */
export type SkeletonAnimationType = keyof typeof animationClasses;

// In forced colors its background is that of the page, so an outline shows it.
const baseClasses = "bg-muted forced-colors:outline";

// An empty box as wide as its parent has no width in a parent as wide as its
// content. The inner width counts only there, and shows nothing.
const shapeClasses = {
    line: "h-4 w-full overflow-hidden rounded-md before:block before:w-24",
    block: "h-24 w-full overflow-hidden rounded-md before:block before:w-24",
    rectangle: "h-10 w-20 shrink-0 rounded-md",
    square: "size-10 shrink-0 rounded-md",
    circle: "size-10 shrink-0 rounded-full",
} as const;

const animationClasses = {
    pulse: "animate-pulse motion-reduce:animate-none",
    wave: "relative overflow-hidden after:absolute after:inset-0 after:animate-shine after:bg-linear-to-r after:from-transparent after:via-glass after:to-transparent motion-reduce:after:hidden motion-reduce:after:animate-none rtl:after:-scale-x-100",
    none: "",
} as const;

const skeletonClasses = {
    base: baseClasses,
    variants: { shape: shapeClasses, animation: animationClasses },
};

const handoffClasses = {
    base: "grid min-w-0 *:[grid-area:1/1]",
};

const handoffPartClasses = {
    content: "min-w-0",
    arriving: "transition-opacity duration-slow ease-appear motion-reduce:transition-none starting:opacity-0",
    leaving: "pointer-events-none animate-none opacity-0 transition-opacity duration-slow ease-appear after:animate-none motion-reduce:transition-none starting:opacity-100",
} as const;

/** A piece of a Skeleton that gives its place to the content. */
export type SkeletonHandoffPartType = keyof typeof handoffPartClasses;

/** The Props of the Skeleton: the source of their values and defaults. */
export const skeletonProps = {
    shape: {
        type: "enum",
        values: Object.keys(shapeClasses) as SkeletonShapeType[],
        default: "line",
    },
    animation: {
        type: "enum",
        values: Object.keys(animationClasses) as SkeletonAnimationType[],
        default: "pulse",
    },
} as const;

/**
 * The Skeleton: a shape that holds the place of content that is
 * loading.
 */
export const skeletonDefinition: ComponentDefinitionType<typeof skeletonProps> =
    /* @__PURE__ */ defineComponent({
        name: "Skeleton",
        description: "Holds the place of content that is loading.",
        pattern: "static",
        parts: {
            root: { element: "div" },
        },
        children: [],
        props: skeletonProps,
        classes: skeletonClasses,
    });

/**
 * Gives the classes of a Skeleton for one shape and animation.
 *
 * It stands still under reduced motion.
 *
 * @example
 * skeletonClassName({ shape: "circle", animation: "pulse" });
 * @see {@link skeletonDefinition} The Definition of the Skeleton.
 */
export function skeletonClassName(input: {
    /** The shape to draw. */
    readonly shape: SkeletonShapeType;
    /** How it moves. */
    readonly animation: SkeletonAnimationType;
}): string {
    return classNameOf(skeletonClasses, input);
}

/**
 * Gives the classes of the box that holds a Skeleton and its content in one
 * place, while one takes over from the other.
 *
 * @example
 * skeletonHandoffClassName();
 * @see {@link skeletonHandoffPartClassName} Gives those of the two in it.
 */
export function skeletonHandoffClassName(): string {
    return classNameOf(handoffClasses);
}

/**
 * Gives the classes of the `content`, those it has too while it is `arriving`, or
 * those of the Skeleton that is `leaving`.
 *
 * @example
 * skeletonHandoffPartClassName("content");
 * @see {@link skeletonHandoffClassName} Gives those of the box around them.
 */
export function skeletonHandoffPartClassName(
    part: SkeletonHandoffPartType,
): string {
    return handoffPartClasses[part];
}
