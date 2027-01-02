/**
 * The styled Sortable's Definition. In a Page document the items are words. In
 * JSX the app holds their order and draws each one.
 */

import { classNameOf, cn, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** A value of the Sortable's `orientation` Prop: how its items are laid out. */
export type SortableOrientationType = keyof typeof orientationClasses;

/** A value of the Sortable's `gap` Prop: the space between the items. */
export type SortableGapType = keyof typeof gapClasses;

const baseClasses = "m-0 min-w-0 list-none p-0";
const orientationClasses = {
    vertical: "flex flex-col",
    horizontal: "flex flex-row flex-wrap items-start",
    grid: "grid grid-cols-[repeat(auto-fill,minmax(min(100%,var(--sortable-column,8rem)),1fr))]",
} as const;
const gapClasses = {
    xs: "gap-1",
    sm: "gap-1.5",
    md: "gap-2",
    lg: "gap-3",
    xl: "gap-4",
} as const;

// An item has no look of its own: the app gives it one.
const itemClasses = "relative rounded-md select-none [-webkit-touch-callout:none] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary data-sortable-grab:cursor-grab data-[state=lifted]:z-10 data-[state=lifted]:shadow-lg";
const handleClasses = "cursor-grab touch-none text-muted-foreground aria-disabled:cursor-default";
const slotClasses = "pointer-events-none shrink-0 list-none rounded-md border-2 border-dashed border-primary bg-muted-accent";
// `:where` lets the classes of the item win over these.
const liftClasses = "pointer-events-none z-50 shadow-lg [:where(&)]:bg-transparent [:where(&)]:text-inherit";

const sortableClasses = {
    base: baseClasses,
    variants: { orientation: orientationClasses, gap: gapClasses },
};

/** The Props of the Sortable: the source of their values and defaults. */
export const sortableProps = {
    label: { type: "text", required: true },
    options: { type: "text-list", required: true },
    name: { type: "text" },
    orientation: {
        type: "enum",
        values: Object.keys(orientationClasses) as SortableOrientationType[],
        default: "vertical",
    },
    gap: {
        type: "enum",
        values: Object.keys(gapClasses) as SortableGapType[],
        default: "md",
    },
    disabled: { type: "boolean", default: false },
} as const;

/**
 * The Sortable: a list whose items are reordered by dragging them or with the
 * keys. In a Page document its items are words, and a Form sends them in
 * their order.
 */
export const sortableDefinition: ComponentDefinitionType<typeof sortableProps> =
    /* @__PURE__ */ defineComponent({
        name: "Sortable",
        description: "A list whose items are reordered by dragging them or with the keys.",
        pattern: "static",
        parts: {
            root: { element: "ul", nameRequired: true },
            item: { element: "li" },
            handle: { element: "button" },
        },
        children: [],
        props: sortableProps,
        nameProp: "label",
        classes: sortableClasses,
    });

/**
 * Gives the classes of the list.
 *
 * A grid fits as many columns as have room. `--sortable-column` sets the least
 * width of one, `8rem` otherwise.
 *
 * @example
 * sortableClassName({ orientation: "grid", gap: "lg" });
 * @see {@link sortableDefinition} The Definition of the Sortable.
 * @see {@link sortableItemClassName} Gives the classes of one item.
 */
export function sortableClassName(input: {
    /** How the items are laid out. */
    readonly orientation: SortableOrientationType;
    /** The space between the items. */
    readonly gap: SortableGapType;
}): string {
    return classNameOf(sortableClasses, input);
}

/**
 * Gives the classes of one item.
 *
 * @example
 * sortableItemClassName();
 * @see {@link sortableClassName} Gives the classes of the list.
 */
export function sortableItemClassName(): string {
    return cn(itemClasses);
}

/**
 * Gives the classes of a handle, beside those of its Button.
 *
 * @example
 * sortableHandleClassName();
 * @see {@link sortableClassName} Gives the classes of the list.
 */
export function sortableHandleClassName(): string {
    return cn(handleClasses);
}

/**
 * Gives the classes of the dashed place where a dragged item lands.
 *
 * @example
 * sortableSlotClassName();
 * @see {@link sortableClassName} Gives the classes of the list.
 */
export function sortableSlotClassName(): string {
    return cn(slotClasses);
}

/**
 * Gives the classes of the copy of an item that follows the pointer.
 *
 * @example
 * sortableLiftClassName();
 * @see {@link sortableClassName} Gives the classes of the list.
 */
export function sortableLiftClassName(): string {
    return cn(liftClasses);
}
