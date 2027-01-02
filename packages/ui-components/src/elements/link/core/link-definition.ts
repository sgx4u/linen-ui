/**
 * The styled Link's Definition. The classes
 * follow the theme tokens, so each variant changes with the Theme. The
 * current page and the disabled state are styled from the attributes
 * the Link carries, so one class list covers every state.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";
import {
    buttonClassName,
    buttonProps,
} from "../../button/core/button-definition.js";
import type {
    ButtonSizeType,
    ButtonVariantType,
} from "../../button/core/button-definition.js";

/** A value of the Link's `variant` Prop. */
export type LinkVariantType = keyof typeof variantClasses;

/** A value of the Link's `mark` Prop: how the current page is marked. */
export type LinkMarkType = keyof typeof markClasses;
/** A value of the Link's `markSide` Prop: where a `dot` or a `bar` is. */
export type LinkMarkSideType = keyof typeof markSideClasses;
/** A value of the Link's `button` Prop: the Button it is drawn as, if any. */
export type LinkButtonType = "none" | ButtonVariantType;

/**
 * In a table cell the Link keeps words whole, because the cell would squash it
 * into letters.
 *
 * Chromium draws no focus ring on an inline anchor that holds only a block, so
 * such a Link is a block. The `div` of a page Node has no box, so what is
 * inside it counts.
 */
const baseClasses = "rounded-md wrap-anywhere underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary in-[td,th]:wrap-break-word aria-disabled:pointer-events-none aria-disabled:opacity-50 aria-[current=page]:font-semibold [&:has(>:is(div:not([data-ui-node]),p,h1,h2,h3,h4,h5,h6),>[data-ui-node]>:is(div,p,h1,h2,h3,h4,h5,h6))]:block [&:has(>img,>[data-slot=image-frame],>[data-ui-node]>img)]:inline-block";

const variantClasses = {
    plain: "text-foreground",
    "hover-underline": "text-foreground hover:underline",
    inline: "text-secondary-dark underline",
    muted: "text-muted-foreground hover:underline",
} as const;

/**
 * What an anchor may hold: words and small pictures, and no
 * control, anchor or focusable region. A Component with a button, an
 * anchor or a scroll region of its own is left out, and so is one that
 * holds any Component, because it could hold those.
 */
const linkChildren = ["Avatar", "Badge", "Icon", "Image", "Text"];

// Only the Link of the current page shows it.
const markClasses = {
    underline: "aria-[current=page]:underline",
    dot: "aria-[current=page]:relative aria-[current=page]:after:absolute aria-[current=page]:after:size-1.5 aria-[current=page]:after:rounded-full aria-[current=page]:after:bg-primary aria-[current=page]:forced-colors:after:bg-[Highlight]",
    bar: "aria-[current=page]:relative aria-[current=page]:after:absolute aria-[current=page]:after:rounded-full aria-[current=page]:after:bg-primary aria-[current=page]:forced-colors:after:bg-[Highlight]",
    fill: "aria-[current=page]:bg-muted-light aria-[current=page]:px-2 aria-[current=page]:py-1 aria-[current=page]:text-foreground",
} as const;

const markSideClasses = { bottom: "", top: "", start: "", end: "" } as const;

const linkClasses = {
    base: baseClasses,
    variants: {
        variant: variantClasses,
        mark: markClasses,
        markSide: markSideClasses,
    },
    conditionals: [
        {
            when: { mark: "dot", markSide: "bottom" },
            apply: "aria-[current=page]:after:inset-x-0 aria-[current=page]:after:-bottom-2 aria-[current=page]:after:mx-auto",
        },
        {
            when: { mark: "dot", markSide: "top" },
            apply: "aria-[current=page]:after:inset-x-0 aria-[current=page]:after:-top-2 aria-[current=page]:after:mx-auto",
        },
        {
            when: { mark: "dot", markSide: "start" },
            apply: "aria-[current=page]:after:inset-y-0 aria-[current=page]:after:-inset-s-3 aria-[current=page]:after:my-auto",
        },
        {
            when: { mark: "dot", markSide: "end" },
            apply: "aria-[current=page]:after:inset-y-0 aria-[current=page]:after:-inset-e-3 aria-[current=page]:after:my-auto",
        },
        {
            when: { mark: "bar", markSide: "bottom" },
            apply: "aria-[current=page]:after:inset-x-0 aria-[current=page]:after:-bottom-1 aria-[current=page]:after:h-0.5",
        },
        {
            when: { mark: "bar", markSide: "top" },
            apply: "aria-[current=page]:after:inset-x-0 aria-[current=page]:after:-top-1 aria-[current=page]:after:h-0.5",
        },
        {
            when: { mark: "bar", markSide: "start" },
            apply: "aria-[current=page]:after:inset-y-0 aria-[current=page]:after:-inset-s-2 aria-[current=page]:after:w-0.5",
        },
        {
            when: { mark: "bar", markSide: "end" },
            apply: "aria-[current=page]:after:inset-y-0 aria-[current=page]:after:-inset-e-2 aria-[current=page]:after:w-0.5",
        },
    ],
} as const;

/** The Props of the Link: the source of their values and defaults. */
export const linkProps = {
    label: { type: "text", required: true },
    href: { type: "text", format: "url", required: true },
    variant: {
        type: "enum",
        values: Object.keys(variantClasses) as LinkVariantType[],
        default: "plain",
    },
    active: { type: "boolean", default: false },
    mark: {
        type: "enum",
        values: Object.keys(markClasses) as LinkMarkType[],
        default: "underline",
    },
    markSide: {
        type: "enum",
        values: Object.keys(markSideClasses) as LinkMarkSideType[],
        default: "bottom",
    },
    button: {
        type: "enum",
        values: ["none", ...buttonProps.variant.values] as LinkButtonType[],
        default: "none",
    },
    size: buttonProps.size as typeof buttonProps.size,
    disabled: { type: "boolean", default: false },
    target: {
        type: "enum",
        values: ["_self", "_blank"],
        default: "_self",
    },
} as const;

/**
 * The Link: goes to another page or place, named by its `label` Prop. Its
 * children may only be Components that hold no control or anchor.
 */
export const linkDefinition: ComponentDefinitionType<typeof linkProps> =
    /* @__PURE__ */ defineComponent({
        name: "Link",
        description: "Goes to another page or place.",
        pattern: "link",
        parts: {
            root: { element: "a", nameRequired: true },
        },
        children: linkChildren,
        props: linkProps,
        classes: linkClasses,
    });

/**
 * Gives the classes of a Link for one Variant, or of one drawn as a Button.
 *
 * The current page and disabled looks come from the `aria-current` and
 * `aria-disabled` attributes, so the same classes cover those states. The
 * `size` counts only for a `button` other than `none`, which leaves the
 * `variant` and the mark out.
 *
 * @example
 * linkClassName({
 *     variant: "plain",
 *     mark: "underline",
 *     markSide: "bottom",
 *     button: "none",
 *     size: "md",
 * });
 * @see {@link linkDefinition} The Definition of the Link.
 */
export function linkClassName(input: {
    /** The variant to draw. */
    readonly variant: LinkVariantType;
    /** How the current page is marked. */
    readonly mark: LinkMarkType;
    /** Where that mark is. */
    readonly markSide: LinkMarkSideType;
    /** The Button to draw it as. */
    readonly button: LinkButtonType;
    /** The size of that Button. */
    readonly size: ButtonSizeType;
}): string {
    if (input.button === "none") return classNameOf(linkClasses, input);

    return buttonClassName({ ...input, variant: input.button });
}
