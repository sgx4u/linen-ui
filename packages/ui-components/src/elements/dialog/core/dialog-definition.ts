/**
 * The styled Dialog's Definition.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** A value of the Dialog's `size` Prop: how wide it gets. */
export type DialogSizeType = keyof typeof sizeClasses;
/** A value of the Dialog's `padding` Prop. */
export type DialogPaddingType = keyof typeof paddingClasses;

// `z-50`: a Dialog that is not modal is drawn in the page, over what follows
// it.
// `m-auto`: Tailwind's preflight takes away the margin that centres a modal
// dialog.
// `not-open:hidden`: a class such as `flex` would keep a closed Dialog on the page,
// where it can take the focus.
// `text-start` to `not-italic`: a title or a cell of a table around the Dialog
// gives it its own look of words otherwise.
const baseClasses = "z-50 m-auto w-[calc(100%-2rem)] rounded-xl border bg-background text-start text-sm font-normal tracking-normal wrap-break-word whitespace-normal text-foreground normal-case not-italic transition-[opacity,scale,display,overlay] transition-discrete duration-normal ease-appear [--button-corner:initial] not-open:pointer-events-none not-open:hidden not-open:scale-90 not-open:opacity-0 backdrop:bg-overlay backdrop:backdrop-blur-sm backdrop:transition-[opacity,display,overlay] backdrop:transition-discrete backdrop:duration-normal not-open:backdrop:opacity-0 data-section:fixed data-section:inset-(--section) data-section:h-fit data-section:max-h-(--section-height) data-section:w-auto data-section:overflow-auto data-section:backdrop:inset-(--section-edge) data-section:backdrop:rounded-(--section-corner) motion-reduce:transition-none motion-reduce:backdrop:transition-none starting:open:scale-90 starting:open:opacity-0 starting:open:backdrop:opacity-0 [&_button:focus-visible]:outline-2 [&_button:focus-visible]:outline-offset-2 [&_button:focus-visible]:outline-primary";

const sizeClasses = {
    xs: "max-w-sm",
    sm: "max-w-md",
    md: "max-w-lg",
    lg: "max-w-2xl",
    xl: "max-w-3xl",
    fit: "w-fit max-w-[calc(100%-2rem)] data-section:w-fit data-section:max-w-(--section-width)",
} as const;

const paddingClasses = { md: "p-6", none: "p-0" } as const;

const dialogClasses = {
    base: baseClasses,
    variants: { size: sizeClasses, padding: paddingClasses },
};

/** The Props of the Dialog: the source of their values and defaults. */
export const dialogProps = {
    title: { type: "text", required: true },
    description: { type: "text" },
    triggerLabel: { type: "text", default: "Open" },
    defaultOpen: { type: "boolean", default: false },
    modal: { type: "boolean", default: true },
    size: {
        type: "enum",
        values: Object.keys(sizeClasses) as DialogSizeType[],
        default: "md",
    },
    padding: {
        type: "enum",
        values: Object.keys(paddingClasses) as DialogPaddingType[],
        default: "md",
    },
} as const;

/**
 * The Dialog: a layer that asks for a decision, named by its `title` Prop,
 * with the Dismiss and Focus trap Behaviors. `defaultOpen` sets the state it
 * starts in. There is no `open` Prop, because a page has no code that would
 * answer a close.
 */
export const dialogDefinition: ComponentDefinitionType<typeof dialogProps> =
    /* @__PURE__ */ defineComponent({
        name: "Dialog",
        description: "Asks for a decision.",
        pattern: "dialog",
        parts: {
            trigger: { element: "button" },
            content: { element: "dialog", role: "dialog", nameRequired: true },
            title: { element: "h2" },
            description: { element: "p" },
            close: { element: "button" },
        },
        children: "any",
        heading: { prop: "title", level: 2 },
        props: dialogProps,
        classes: dialogClasses,
    });

/**
 * Gives the classes of the Dialog's content for one size and padding.
 *
 * They style the panel, its backdrop and the focus ring of the buttons inside.
 *
 * @example
 * dialogClassName({ size: "md", padding: "md" });
 * @see {@link dialogDefinition} The Definition of the Dialog.
 */
export function dialogClassName(input: {
    /** The size to draw. */
    readonly size: DialogSizeType;
    /** The space inside. */
    readonly padding: DialogPaddingType;
}): string {
    return classNameOf(dialogClasses, input);
}

/** The name of a Part inside a Dialog that has classes of its own. */
export type DialogPartType = keyof typeof partClasses;

const partClasses = {
    title: "text-lg leading-6 font-semibold",
    description: "text-sm text-muted-foreground",
    // The X of a module stands in the corner, and the title leaves it room.
    corner: "absolute inset-e-4 top-4",
    besideCorner: "pe-10",
} as const;

/**
 * Gives the classes of one Part inside a Dialog.
 *
 * @example
 * dialogPartClassName("title");
 * @see {@link dialogDefinition} The Definition of the Dialog.
 */
export function dialogPartClassName(part: DialogPartType): string {
    return partClasses[part];
}
