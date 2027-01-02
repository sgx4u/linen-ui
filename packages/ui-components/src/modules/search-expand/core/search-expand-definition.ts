/**
 * The SearchExpand's Definition: an InputGroup that is as small as its icon
 * until it opens. What is in it has the classes of its own Definition, so the
 * ones here give the widths and the places.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** A value of the SearchExpand's `size` Prop. */
export type SearchExpandSizeType = keyof typeof sizeClasses;
/** An effect the SearchExpand can have, in its `effects` Prop. */
export type SearchExpandEffectType =
    (typeof searchExpandProps.effects.values)[number];
/** A piece of a SearchExpand. */
export type SearchExpandPartType = keyof typeof partClasses;

// As wide as an InputGroup of the same size is high.
const sizeClasses = {
    sm: "w-8",
    md: "w-10",
    lg: "w-12",
} as const;

/** The size of the Button of a SearchExpand, which sets the size of its icon. */
export const searchExpandButtonSizes = {
    sm: "icon-xs",
    md: "icon",
    lg: "icon-lg",
} as const;

// The Button fills the round box, inside its border.
const buttonClasses = {
    base: "rounded-full in-data-[state=closed]:focus-visible:outline-none",
    variants: { size: { sm: "size-7", md: "size-9", lg: "size-11" } },
};

const partClasses = {
    input: "min-w-0 ps-1 transition-opacity delay-100 duration-normal motion-reduce:transition-none starting:opacity-0",
    shortcut: "order-3 me-3 transition-opacity delay-150 duration-normal motion-reduce:transition-none starting:opacity-0",
} as const;

const searchExpandClasses = {
    base: "inline-flex max-w-full min-w-0 shrink-0 flex-nowrap overflow-clip rounded-full p-px transition-[width] duration-slow ease-appear data-[state=open]:w-64 motion-reduce:transition-none",
    variants: { size: sizeClasses },
};

/** The Props of the SearchExpand: the source of their values and defaults. */
export const searchExpandProps = {
    label: { type: "text", default: "Search" },
    name: { type: "text" },
    placeholder: { type: "text", default: "Search…" },
    defaultValue: { type: "text", default: "" },
    defaultOpen: { type: "boolean", default: false },
    shortcut: { type: "text", format: "shortcut" },
    size: {
        type: "enum",
        values: Object.keys(sizeClasses) as SearchExpandSizeType[],
        default: "md",
    },
    effects: { type: "text-list", values: ["bounce"] },
} as const;

/**
 * The SearchExpand: an icon that widens into a search field. In a
 * Form with an address, Enter sends what is typed.
 */
export const searchExpandDefinition: ComponentDefinitionType<
    typeof searchExpandProps
> = /* @__PURE__ */ defineComponent({
    name: "SearchExpand",
    description: "An icon that widens into a search field.",
    pattern: "static",
    parts: {
        root: { element: "div", role: "search" },
        button: { element: "button", role: "button", nameRequired: true },
        input: { element: "input", role: "searchbox", nameRequired: true },
    },
    children: [],
    props: searchExpandProps,
    nameProp: "label",
    classes: searchExpandClasses,
});

/**
 * Gives the classes of a SearchExpand for one size. It is wide under
 * `data-state="open"`.
 *
 * @example
 * searchExpandClassName("md");
 * @see {@link searchExpandPartClassName} Gives those of what is in it.
 */
export function searchExpandClassName(size: SearchExpandSizeType): string {
    return classNameOf(searchExpandClasses, { size });
}

/**
 * Gives the classes of the Button of a SearchExpand for one size.
 *
 * @example
 * searchExpandButtonClassName("md");
 * @see {@link searchExpandClassName} Gives those of the box around it.
 */
export function searchExpandButtonClassName(
    size: SearchExpandSizeType,
): string {
    return classNameOf(buttonClasses, { size });
}

/**
 * Gives the classes that place the `input` or the `shortcut` in a SearchExpand.
 *
 * @example
 * searchExpandPartClassName("input");
 * @see {@link searchExpandClassName} Gives those of the box around them.
 */
export function searchExpandPartClassName(part: SearchExpandPartType): string {
    return partClasses[part];
}
