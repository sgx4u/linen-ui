/**
 * The styled Card's Definition. The classes
 * follow the theme tokens, so a Card changes with the Theme.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** A value of the Card's `variant` Prop. */
export type CardVariantType = keyof typeof variantClasses;
/** A value of the Card's `size` Prop: the space inside. */
export type CardSizeType = keyof typeof sizeClasses;
/** A value of the Card's `radius` Prop: how round the corners are. */
export type CardRadiusType = keyof typeof radiusClasses;

/** An effect the Card can have, in its `effects` Prop. */
export type CardEffectType = (typeof cardProps.effects.values)[number];

/** A Part inside the Card that takes classes of its own. */
export type CardPartType =
    "title" | "description" | "content" | "footer" | "glass";

// `max-w-full`: beside other content, wide content scrolls or wraps instead of
// widening it.
const baseClasses = "flex max-w-full flex-col gap-3 border bg-card wrap-break-word text-foreground";

// A shadow alone does not show on a dark page, so every Card has the border.
const variantClasses = {
    raised: "shadow-md",
    outline: "",
    // Both move by 4px. The empty strip on the side they move away from keeps the
    // pointer over the Card, or it would shake at that edge. A dark page needs a
    // stronger shadow to show one.
    lift: "relative transition-[translate,box-shadow] duration-slow ease-appear after:absolute after:inset-x-0 after:top-full hover:-translate-y-1 hover:shadow-xl hover:after:h-1.5 has-focus-visible:-translate-y-1 has-focus-visible:shadow-xl motion-reduce:transition-none dark:hover:shadow-xl/60 dark:has-focus-visible:shadow-xl/60",
    press: "relative -translate-y-1 shadow-xl transition-[translate,box-shadow] duration-slow ease-appear before:absolute before:inset-x-0 before:bottom-full hover:translate-y-0 hover:shadow-none hover:before:h-1.5 has-focus-visible:translate-y-0 has-focus-visible:shadow-none motion-reduce:transition-none dark:shadow-xl/60 dark:hover:shadow-none dark:has-focus-visible:shadow-none",
    glow: "transition-[border-color,box-shadow] duration-slow ease-appear hover:border-secondary hover:shadow-[0_0_16px_-4px] hover:shadow-secondary has-focus-visible:border-secondary has-focus-visible:shadow-[0_0_16px_-4px] has-focus-visible:shadow-secondary motion-reduce:transition-none",
    // The border keeps its room, and shows where forced colors take the fill away.
    soft: "border-transparent bg-muted-accent",
    inset: "bg-muted-accent inset-shadow-sm/15 dark:inset-shadow-sm/70",
    accent: "border-s-4 border-s-secondary",
    gradient: "bg-linear-135 from-secondary-light to-transparent to-65% rtl:bg-linear-225",
    // The two sheets are shadows, each with a smaller one of the page color on it.
    stacked: "shadow-[0_8px_0_-5px_var(--color-background),0_8px_0_-4px_var(--color-border),0_16px_0_-9px_var(--color-background),0_16px_0_-8px_var(--color-border)]",
    // What is behind it shows through, so its words need a color that reads there.
    // The stronger colors make up for the fill, which would grey them.
    glass: "bg-glass shadow-lg backdrop-blur-lg backdrop-saturate-150",
    // A thin rim that is bright in the two corners the light falls on. It is a
    // gradient, cut to its padding by the mask. The glass is a Part under it.
    liquid: "relative isolate border-transparent bg-transparent shadow-xl after:pointer-events-none after:absolute after:-inset-px after:rounded-[inherit] after:bg-linear-135 after:from-light after:via-glass after:to-light after:mask-[linear-gradient(#000_0_0),linear-gradient(#000_0_0)] after:mask-exclude after:[mask-clip:content-box,border-box] after:p-[1.5px]",
} as const;

const sizeClasses = {
    xs: "p-3",
    sm: "p-4",
    md: "p-6",
    lg: "p-8",
    xl: "p-10",
} as const;

const radiusClasses = {
    none: "rounded-none",
    sm: "rounded-sm",
    md: "rounded-md",
    lg: "rounded-lg",
    xl: "rounded-xl",
    "2xl": "rounded-2xl",
    "3xl": "rounded-3xl",
    "4xl": "rounded-4xl",
    full: "rounded-full",
} as const;

const partClasses: Record<CardPartType, string> = {
    title: "text-lg leading-6 font-semibold",
    description: "text-sm text-muted-foreground [[data-slot=card]>[data-slot=card-title]+&]:-mt-3",
    content: "flex flex-col gap-3",
    footer: "flex flex-wrap items-center gap-2",
    // The blur is for a browser that cannot bend what is behind the glass.
    glass: "pointer-events-none absolute -inset-px -z-10 rounded-[inherit] bg-linear-to-b from-glass to-transparent to-40% inset-shadow-[0_0_10px] inset-shadow-glass backdrop-blur-xs backdrop-saturate-150 dark:bg-glass",
};

const cardClasses = {
    base: baseClasses,
    variants: {
        variant: variantClasses,
        size: sizeClasses,
        radius: radiusClasses,
    },
};

/** The Props of the Card: the source of their values and defaults. */
export const cardProps = {
    title: { type: "text" },
    description: { type: "text" },
    variant: {
        type: "enum",
        values: Object.keys(variantClasses) as CardVariantType[],
        default: "raised",
    },
    size: {
        type: "enum",
        values: Object.keys(sizeClasses) as CardSizeType[],
        default: "md",
    },
    radius: {
        type: "enum",
        values: Object.keys(radiusClasses) as CardRadiusType[],
        default: "xl",
    },
    effects: { type: "text-list", values: ["spotlight", "beam"] },
} as const;

/**
 * The Card: one surface that groups related content, with a title and a
 * description when given. It takes any child.
 */
export const cardDefinition: ComponentDefinitionType<typeof cardProps> =
    /* @__PURE__ */ defineComponent({
        name: "Card",
        description: "Groups related content on one surface.",
        pattern: "static",
        parts: {
            root: { element: "div" },
            title: { element: "h3" },
            description: { element: "p" },
            content: { element: "div" },
            footer: { element: "div" },
        },
        children: "any",
        heading: { prop: "title", level: 3 },
        props: cardProps,
        classes: cardClasses,
    });

/**
 * Gives the classes of the Card's root for one Variant, size and radius.
 *
 * @example
 * cardClassName({ variant: "outline", size: "md", radius: "lg" });
 * @see {@link cardDefinition} The Definition of the Card.
 * @see {@link cardPartClassName} Gives the classes of one Part inside the
 * Card.
 */
export function cardClassName(input: {
    /** The Variant to draw. */
    readonly variant: CardVariantType;
    /** The space inside. */
    readonly size: CardSizeType;
    /** How round the corners are. */
    readonly radius: CardRadiusType;
}): string {
    return classNameOf(cardClasses, input);
}

/**
 * Gives the classes of one Part inside the Card.
 *
 * @example
 * cardPartClassName("title");
 * @see {@link cardDefinition} The Definition of the Card.
 * @see {@link cardClassName} Gives the classes of the Card's root for
 * one Variant.
 */
export function cardPartClassName(part: CardPartType): string {
    return partClasses[part];
}
