/**
 * The Toolbar's Definition: a row or a column of controls with one stop for the
 * Tab key.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** A value of the Toolbar's `orientation` Prop. */
export type ToolbarOrientationType = keyof typeof orientationClasses;
/** A value of the Toolbar's `variant` Prop. */
export type ToolbarVariantType = keyof typeof variantClasses;
/** A value of the Toolbar's `size` Prop. */
export type ToolbarSizeType = keyof typeof sizeClasses;

const orientationClasses = {
    horizontal: "flex-row items-center",
    vertical: "flex-col items-stretch",
} as const;

const variantClasses = {
    outline: "border bg-background",
    filled: "bg-muted-accent",
    ghost: "",
    floating: "border bg-card shadow-lg",
} as const;

// The space inside keeps the focus outline of a control from being cut off.
const sizeClasses = { sm: "gap-0.5 p-1", md: "gap-1 p-1.5" } as const;

const toolbarClasses = {
    base: "flex w-max max-w-full rounded-xl text-foreground *:shrink-0",
    variants: {
        orientation: orientationClasses,
        variant: variantClasses,
        size: sizeClasses,
    },
};

const partClasses = {
    group: "flex gap-[inherit]",
    horizontalGroup: "flex-row items-center",
    verticalGroup: "flex-col items-stretch",
    // A rule across the toolbar, shorter than it is.
    horizontalSeparator: "mx-0.5 h-5 min-h-0 self-center",
    verticalSeparator: "my-0.5",
    wrap: "flex-wrap",
    horizontalScroll: "scrollbar-none overflow-x-auto",
    verticalScroll: "max-h-full scrollbar-none overflow-y-auto",
} as const;

/** The Props of the Toolbar: the source of their values and defaults. */
export const toolbarProps = {
    label: { type: "text", required: true },
    orientation: {
        type: "enum",
        values: Object.keys(orientationClasses) as ToolbarOrientationType[],
        default: "horizontal",
    },
    variant: {
        type: "enum",
        values: Object.keys(variantClasses) as ToolbarVariantType[],
        default: "outline",
    },
    size: {
        type: "enum",
        values: Object.keys(sizeClasses) as ToolbarSizeType[],
        default: "md",
    },
    wrap: { type: "boolean", default: false },
} as const;

/**
 * The Toolbar: controls that belong together, with one stop for the Tab key and
 * the arrow keys between them.
 */
export const toolbarDefinition: ComponentDefinitionType<typeof toolbarProps> =
    /* @__PURE__ */ defineComponent({
        name: "Toolbar",
        description: "Controls that belong together.",
        pattern: "static",
        parts: {
            root: { element: "div", role: "toolbar", nameRequired: true },
        },
        children: "any",
        props: toolbarProps,
        nameProp: "label",
        classes: toolbarClasses,
    });

/**
 * Gives the classes of a Toolbar.
 *
 * @example
 * toolbarClassName({
 *     orientation: "horizontal",
 *     variant: "outline",
 *     size: "md",
 *     wrap: false,
 * });
 * @see {@link toolbarDefinition} The Definition of the Toolbar.
 */
export function toolbarClassName({
    wrap,
    ...input
}: {
    /** A row or a column. */
    readonly orientation: ToolbarOrientationType;
    /** The look. */
    readonly variant: ToolbarVariantType;
    /** The space inside and between the controls. */
    readonly size: ToolbarSizeType;
    /** Whether it goes on in another line, in place of scrolling. */
    readonly wrap: boolean;
}): string {
    const overflow = wrap
        ? partClasses.wrap
        : partClasses[`${input.orientation}Scroll`];

    return `${classNameOf(toolbarClasses, input)} ${overflow}`;
}

/**
 * Gives the classes of a ToolbarGroup.
 *
 * @example
 * toolbarGroupClassName("horizontal");
 * @see {@link toolbarDefinition} The Definition of the Toolbar.
 */
export function toolbarGroupClassName(
    orientation: ToolbarOrientationType,
): string {
    return `${partClasses.group} ${partClasses[`${orientation}Group`]}`;
}

/**
 * Gives the classes of a ToolbarSeparator in a Toolbar of one orientation.
 *
 * @example
 * toolbarSeparatorClassName("horizontal");
 * @see {@link toolbarDefinition} The Definition of the Toolbar.
 */
export function toolbarSeparatorClassName(
    orientation: ToolbarOrientationType,
): string {
    return partClasses[`${orientation}Separator`];
}
