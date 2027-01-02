/**
 * The styled Popover's Definition.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** A value of the Popover's `shadow` Prop. */
export type PopoverShadowType = keyof typeof shadowClasses;
/** A value of the Popover's `border` Prop. */
export type PopoverBorderType = keyof typeof borderClasses;

const shadowClasses = {
    none: "shadow-none",
    sm: "shadow-sm",
    md: "shadow-md",
    lg: "shadow-lg",
} as const;

const borderClasses = {
    none: "border-0",
    single: "border",
    double: "border-4 border-double",
} as const;

const popoverPartClasses = {
    title: "text-base leading-6 font-semibold",
    description: "text-sm text-muted-foreground",
} as const;

/** A Part of the Popover that has classes of its own. */
export type PopoverPartType = keyof typeof popoverPartClasses;

const popoverClasses = {
    // `not-open:hidden`: a class such as `flex` would keep a closed layer on the
    // page, where it can take the focus.
    // `text-start` to `not-italic`: a title or a cell of a table around the layer
    // gives it its own look of words otherwise.
    base: "fixed inset-auto m-0 max-h-(--room) w-max max-w-[calc(100vw-0.75rem)] min-w-40 origin-(--origin) overflow-auto overscroll-contain rounded-xl bg-background p-4 text-start text-sm font-normal tracking-normal whitespace-normal text-foreground normal-case not-italic transition-[opacity,scale,display,overlay] transition-discrete duration-normal ease-appear [--button-corner:initial] not-open:hidden not-open:scale-75 not-open:opacity-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none starting:open:scale-75 starting:open:opacity-0",
    variants: { shadow: shadowClasses, border: borderClasses },
};

/** The Props of the Popover: the source of their values and defaults. */
export const popoverProps = {
    title: { type: "text", required: true },
    description: { type: "text" },
    triggerLabel: { type: "text", default: "Open" },
    defaultOpen: { type: "boolean", default: false },
    shadow: {
        type: "enum",
        values: Object.keys(shadowClasses) as PopoverShadowType[],
        default: "lg",
    },
    border: {
        type: "enum",
        values: Object.keys(borderClasses) as PopoverBorderType[],
        default: "single",
    },
} as const;

/**
 * The Popover: a button and the small layer it opens, for a few controls or
 * some words.
 */
export const popoverDefinition: ComponentDefinitionType<typeof popoverProps> =
    /* @__PURE__ */ defineComponent({
        name: "Popover",
        description: "A small layer beside a button.",
        pattern: "static",
        parts: {
            trigger: { element: "button" },
            content: { element: "div", role: "dialog", nameRequired: true },
            title: { element: "h2" },
            close: { element: "button" },
        },
        children: "any",
        heading: { prop: "title", level: 2 },
        props: popoverProps,
        classes: popoverClasses,
    });

/**
 * Gives the classes of a layer beside a control: its surface, its place and
 * how it fades. The menus and the lists of a Select are drawn on it too, with
 * the shadow and the border a Popover starts with. A minimum width leaves space
 * after short words; `min-w-0` takes it off.
 *
 * @example
 * popoverClassName();
 * @see {@link popoverDefinition} The Definition of the Popover.
 */
export function popoverClassName(
    input: {
        /** The shadow to draw. */
        readonly shadow: PopoverShadowType;
        /** The border to draw. */
        readonly border: PopoverBorderType;
    } = { shadow: "lg", border: "single" },
): string {
    return classNameOf(popoverClasses, input);
}

/**
 * Gives the classes of one Part inside the layer of a Popover.
 *
 * @example
 * popoverPartClassName("title");
 * @see {@link popoverDefinition} The Definition of the Popover.
 */
export function popoverPartClassName(part: PopoverPartType): string {
    return popoverPartClasses[part];
}
