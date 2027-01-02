/**
 * The styled Button's Definition. The classes use
 * the Theme's Token names, such as `bg-primary`, which change with the
 * light and dark Theme.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** A value of the Button's `variant` Prop. */
export type ButtonVariantType = keyof typeof buttonVariantClasses;
/** An effect the Button can have, in its `effects` Prop. */
export type ButtonEffectType = (typeof buttonProps.effects.values)[number];
/** A value of the Button's `size` Prop. */
export type ButtonSizeType = keyof typeof sizeClasses;

/**
 * The Button keeps its words on one line and its width beside other content. An app
 * that wants long words to wrap says so in its `className`.
 */
const baseClasses = "inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-(--button-corner,var(--radius-md)) font-medium whitespace-nowrap transition-[background-color,color,filter] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary aria-busy:cursor-progress aria-disabled:pointer-events-none aria-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0";

/** The colors of each Variant. The Toggle and the Collapsible use them too. */
export const buttonVariantClasses = {
    primary: "bg-primary text-primary-foreground hover:bg-primary-dark",

    "primary-ghost": "bg-transparent text-primary-dark hover:bg-primary-accent",

    "primary-light": "bg-primary-accent text-primary-dark hover:brightness-95",

    "primary-outline": "border border-primary bg-transparent text-primary hover:bg-primary hover:text-primary-foreground",

    secondary: "bg-secondary text-secondary-foreground hover:brightness-110",

    "secondary-ghost": "bg-transparent text-secondary-dark hover:bg-secondary-accent",

    "secondary-light": "bg-secondary-accent text-secondary-dark hover:bg-secondary-light",

    "secondary-outline": "border border-secondary bg-transparent text-secondary-dark hover:bg-secondary hover:text-secondary-foreground",

    success: "bg-success text-success-foreground hover:brightness-95",

    "success-ghost": "bg-transparent text-success-dark hover:bg-success-accent",

    "success-light": "bg-success-accent text-success-dark hover:bg-success-light",

    "success-outline": "border border-success bg-transparent text-success-dark hover:bg-success hover:text-success-foreground",

    warn: "bg-warn text-warn-foreground hover:brightness-95",

    "warn-ghost": "bg-transparent text-warn-dark hover:bg-warn-accent",

    "warn-light": "bg-warn-accent text-warn-dark hover:bg-warn-light",

    "warn-outline": "border border-warn bg-transparent text-warn-dark hover:bg-warn hover:text-warn-foreground",

    danger: "bg-danger text-danger-foreground hover:brightness-95",

    "danger-ghost": "bg-transparent text-danger-dark hover:bg-danger-accent",

    "danger-light": "bg-danger-accent text-danger-dark hover:bg-danger-light",

    "danger-outline": "border border-danger bg-transparent text-danger-dark hover:bg-danger hover:text-danger-foreground",

    muted: "bg-muted text-foreground hover:brightness-95",

    "muted-ghost": "bg-transparent text-muted-foreground hover:bg-muted-accent",

    "muted-light": "bg-muted-accent text-foreground hover:bg-muted-light",

    "muted-outline": "border border-muted bg-transparent text-muted-foreground hover:bg-muted",

    outline: "border bg-transparent hover:bg-muted-accent",

    ghost: "bg-transparent hover:bg-muted-accent",

    dark: "border bg-dark text-light hover:brightness-150",

    link: "bg-transparent text-muted-foreground hover:text-foreground",

    plain: "",
} as const;

// An icon with no `size-` class of its own gets the size that goes with the Button.
const sizeClasses = {
    xs: "h-7 px-2.5 text-xs [&_svg:not([class*=size-])]:size-3",
    sm: "h-8 px-3 text-sm [&_svg:not([class*=size-])]:size-3.5",
    md: "h-10 px-4 text-sm [&_svg:not([class*=size-])]:size-4",
    lg: "h-12 px-6 text-base [&_svg:not([class*=size-])]:size-4.5",
    xl: "h-14 px-8 text-lg [&_svg:not([class*=size-])]:size-5",
    // A square, for an icon alone.
    "icon-xs": "size-7 text-xs [&_svg:not([class*=size-])]:size-3.5",
    "icon-sm": "size-8 text-sm [&_svg:not([class*=size-])]:size-4",
    icon: "size-10 text-sm [&_svg:not([class*=size-])]:size-5",
    "icon-lg": "size-12 text-base [&_svg:not([class*=size-])]:size-6",
    "icon-xl": "size-14 text-lg [&_svg:not([class*=size-])]:size-7",
    // As small as what it holds, with room around it when there is a background.
    link: "h-max w-max px-1.5 py-0.5 text-base",
    wrapper: "h-max w-max px-1.5 py-0.5 text-sm",
} as const;

const buttonClasses = {
    base: baseClasses,
    variants: { variant: buttonVariantClasses, size: sizeClasses },
    conditionals: [
        { when: { variant: "link" }, apply: "px-0" },
        {
            when: { variant: "plain" },
            apply: "cursor-pointer rounded-md px-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary aria-disabled:pointer-events-none aria-disabled:opacity-50",
        },
        {
            when: { variant: ["link", "plain"], size: ["link", "wrapper"] },
            apply: "p-0",
        },
    ],
    skipBaseClasses: [{ variant: "plain" }],
} as const;

/** The Props of the Button: the source of their values and defaults. */
export const buttonProps = {
    label: { type: "text", required: true },
    type: { type: "enum", values: ["button", "submit"], default: "button" },
    disabled: { type: "boolean", default: false },
    variant: {
        type: "enum",
        values: Object.keys(buttonVariantClasses) as ButtonVariantType[],
        default: "primary",
    },
    size: {
        type: "enum",
        values: Object.keys(sizeClasses) as ButtonSizeType[],
        default: "md",
    },
    effects: {
        type: "text-list",
        values: ["ripple", "shine", "glow", "magnet", "squish", "confetti"],
    },
} as const;

/**
 * The Button: a control that starts an action, named by its `label` Prop. It
 * holds no children.
 */
export const buttonDefinition: ComponentDefinitionType<typeof buttonProps> =
    /* @__PURE__ */ defineComponent({
        name: "Button",
        description: "Starts an action.",
        pattern: "button",
        parts: {
            root: { element: "button", role: "button", nameRequired: true },
        },
        children: [],
        props: buttonProps,
        classes: buttonClasses,
    });

/**
 * Gives the classes of a Button for one Variant and size.
 *
 * The disabled and busy looks come from the `aria-disabled` and `aria-busy`
 * attributes, so the same classes cover those states.
 *
 * @example
 * buttonClassName({ variant: "primary", size: "md" });
 * @see {@link buttonDefinition} The Definition of the Button.
 */
export function buttonClassName(input: {
    /** The Variant to draw. */
    readonly variant: ButtonVariantType;
    /** The size to draw. */
    readonly size: ButtonSizeType;
}): string {
    return classNameOf(buttonClasses, input);
}
