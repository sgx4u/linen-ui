/**
 * The styled Sheet's Definition.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";
import { dialogProps } from "../../dialog/core/dialog-definition.js";

/** A value of the Sheet's `side` Prop. */
export type SheetSideType = keyof typeof sheetSideClasses;

/** A value of the Sheet's `size` Prop. */
export type SheetSizeType = keyof typeof sheetSizeClasses;

// A size sets how far it goes into the window. `fit` sets none, so each side has
// its own way to be as large as what it holds. At the top and the bottom no size
// is taller than the window, where its other end could not be reached.
const sheetSideClasses = {
    end: "inset-y-0 inset-s-auto inset-e-0 h-dvh max-h-none w-full max-w-(--sheet,fit-content) border-y-0 border-e-0 not-open:translate-x-full rtl:not-open:-translate-x-full starting:open:translate-x-full rtl:starting:open:-translate-x-full",
    start: "inset-y-0 inset-s-0 inset-e-auto h-dvh max-h-none w-full max-w-(--sheet,fit-content) border-y-0 border-s-0 not-open:-translate-x-full rtl:not-open:translate-x-full starting:open:-translate-x-full rtl:starting:open:translate-x-full",
    right: "inset-y-0 right-0 left-auto h-dvh max-h-none w-full max-w-(--sheet,fit-content) border-y-0 border-r-0 not-open:translate-x-full starting:open:translate-x-full",
    left: "inset-y-0 right-auto left-0 h-dvh max-h-none w-full max-w-(--sheet,fit-content) border-y-0 border-l-0 not-open:-translate-x-full starting:open:-translate-x-full",
    top: "inset-x-0 top-0 bottom-auto h-auto max-h-[min(var(--sheet,100dvh),100dvh)] w-full max-w-none border-x-0 border-t-0 not-open:-translate-y-full starting:open:-translate-y-full",
    bottom: "inset-x-0 top-auto bottom-0 h-auto max-h-[min(var(--sheet,100dvh),100dvh)] w-full max-w-none border-x-0 border-b-0 not-open:translate-y-full starting:open:translate-y-full",
} as const;

const sheetSizeClasses = {
    xs: "[--sheet:16rem]",
    sm: "[--sheet:20rem]",
    md: "[--sheet:26rem]",
    lg: "[--sheet:36rem]",
    xl: "[--sheet:48rem]",
    full: "[--sheet:100%]",
    fit: "[--sheet:initial]",
} as const;

const sheetClasses = {
    base: "fixed m-0 overflow-auto overscroll-contain rounded-none shadow-lg transition-[translate,display,overlay] transition-discrete duration-slow ease-appear not-open:scale-100 not-open:opacity-100 backdrop:transition-[opacity,display,overlay] backdrop:transition-discrete backdrop:duration-slow not-open:backdrop:opacity-0 motion-reduce:transition-none motion-reduce:backdrop:transition-none starting:open:scale-100 starting:open:opacity-100 starting:open:backdrop:opacity-0 [&_button:focus-visible]:outline-2 [&_button:focus-visible]:outline-offset-2 [&_button:focus-visible]:outline-primary",
    variants: { side: sheetSideClasses, size: sheetSizeClasses },
};

/** The Props of the Sheet: the source of their values and defaults. */
export const sheetProps = {
    title: { type: "text", required: true },
    description: { type: "text" },
    triggerLabel: { type: "text", default: "Open" },
    defaultOpen: { type: "boolean", default: false },
    side: {
        type: "enum",
        values: Object.keys(sheetSideClasses) as SheetSideType[],
        default: "end",
    },
    size: {
        type: "enum",
        values: Object.keys(sheetSizeClasses) as SheetSizeType[],
        default: "md",
    },
    padding: dialogProps.padding as typeof dialogProps.padding,
} as const;

/**
 * The Sheet: a Dialog that slides in from an edge of the window.
 */
export const sheetDefinition: ComponentDefinitionType<typeof sheetProps> =
    /* @__PURE__ */ defineComponent({
        name: "Sheet",
        description: "A Dialog at an edge of the window.",
        pattern: "static",
        parts: {
            trigger: { element: "button" },
            content: { element: "dialog", role: "dialog", nameRequired: true },
            title: { element: "h2" },
            description: { element: "p" },
            close: { element: "button" },
        },
        children: "any",
        heading: { prop: "title", level: 2 },
        props: sheetProps,
        classes: sheetClasses,
    });

/**
 * Gives the classes a Sheet adds to those of a Dialog.
 *
 * @example
 * sheetClassName({ side: "right", size: "sm" });
 * @see {@link sheetDefinition} The Definition of the Sheet.
 */
export function sheetClassName(input: {
    /** The side to draw. */
    readonly side: SheetSideType;
    /** The size to draw. */
    readonly size: SheetSizeType;
}): string {
    return classNameOf(sheetClasses, input);
}
