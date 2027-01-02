/**
 * The styled DualListbox's Definition.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** A value of the DualListbox's `orientation` Prop. */
export type DualListboxOrientationType = keyof typeof orientationClasses;

const orientationClasses = {
    horizontal: "sm:grid-cols-[1fr_auto_1fr]",
    vertical: "",
} as const;

const dualListboxClasses = {
    base: "grid w-full grid-cols-1 items-center gap-3",
    variants: { orientation: orientationClasses },
};

const dualListboxListClasses = {
    base: "h-56 overflow-auto overscroll-contain rounded-xl border p-1 *:min-h-full *:flex-col *:flex-nowrap *:gap-0.5 *:rounded-[calc(var(--radius-xl)-5px)] *:border-0 *:p-0 *:focus-visible:has-data-current:outline-none *:aria-disabled:cursor-not-allowed **:[[role=option]]:flex **:[[role=option]]:min-h-8 **:[[role=option]]:items-center **:[[role=option]]:rounded-[calc(var(--radius-xl)-5px)] **:[[role=option]]:border-0 **:[[role=option]]:px-2 **:[[role=option]]:py-1 **:[[role=option]]:aria-selected:bg-muted-light **:[[role=option]:not([aria-selected=true],[aria-disabled=true]_*)]:hover:bg-muted-accent **:[[role=option][data-current]]:-outline-offset-2",
};

/** The Props of the DualListbox: the source of their values and defaults. */
export const dualListboxProps = {
    label: { type: "text", required: true },
    options: { type: "text-list", required: true },
    name: { type: "text" },
    defaultValue: { type: "text-list", default: [] },
    required: { type: "boolean", default: false },
    disabled: { type: "boolean", default: false },
    orientation: {
        type: "enum",
        values: Object.keys(orientationClasses) as DualListboxOrientationType[],
        default: "horizontal",
    },
} as const;

/**
 * The DualListbox: two lists side by side, to move items from what there is to
 * what is chosen.
 */
export const dualListboxDefinition: ComponentDefinitionType<
    typeof dualListboxProps
> = /* @__PURE__ */ defineComponent({
    name: "DualListbox",
    description: "Moves items between two lists.",
    pattern: "static",
    parts: {
        root: { element: "div", role: "group", nameRequired: true },
        list: { element: "div", role: "listbox" },
        button: { element: "button" },
    },
    props: dualListboxProps,
    classes: dualListboxClasses,
});

/**
 * Gives the classes of the box around the two lists of a DualListbox. They are
 * below each other where there is no room beside.
 *
 * @example
 * dualListboxClassName("horizontal");
 * @see {@link dualListboxDefinition} The Definition of the DualListbox.
 */
export function dualListboxClassName(
    orientation: DualListboxOrientationType,
): string {
    return classNameOf(dualListboxClasses, { orientation });
}

/**
 * Gives the classes of the box each list scrolls in.
 *
 * @example
 * dualListboxListClassName();
 * @see {@link dualListboxDefinition} The Definition of the DualListbox.
 */
export function dualListboxListClassName(): string {
    return classNameOf(dualListboxListClasses);
}

const dualListboxPartClasses = {
    panel: "flex min-w-0 flex-col gap-1.5",
    heading: "text-sm font-medium",
    actions: "flex justify-center gap-2",
    button: "size-9 px-0",
    arrow: "size-4",
} as const;

/** The name of a Part inside a DualListbox. */
export type DualListboxPartType = keyof typeof dualListboxPartClasses;

const dualListboxActionsClasses: Record<DualListboxOrientationType, string> = {
    horizontal: "sm:flex-col",
    vertical: "",
};

// The arrow turns when the lists are below each other.
const dualListboxArrowClasses: Record<DualListboxOrientationType, string> = {
    horizontal: "max-sm:rotate-90 rtl:sm:-scale-x-100",
    vertical: "rotate-90",
};

/**
 * Gives the classes of one Part inside a DualListbox.
 *
 * @example
 * dualListboxPartClassName("heading");
 * @see {@link dualListboxDefinition} The Definition of the DualListbox.
 */
export function dualListboxPartClassName(part: DualListboxPartType): string {
    return dualListboxPartClasses[part];
}

/**
 * Gives the classes of the box with the move buttons, which are below each other
 * between lists that are side by side.
 *
 * @example
 * dualListboxActionsClassName("horizontal");
 * @see {@link dualListboxDefinition} The Definition of the DualListbox.
 */
export function dualListboxActionsClassName(
    orientation: DualListboxOrientationType,
): string {
    return `${dualListboxPartClasses.actions} ${dualListboxActionsClasses[orientation]}`.trim();
}

/**
 * Gives the classes of the arrow of a move button.
 *
 * @example
 * dualListboxArrowClassName("horizontal");
 * @see {@link dualListboxDefinition} The Definition of the DualListbox.
 */
export function dualListboxArrowClassName(
    orientation: DualListboxOrientationType,
): string {
    return `${dualListboxPartClasses.arrow} ${dualListboxArrowClasses[orientation]}`;
}
