/**
 * The FloatingWindow's Definition: a window in the page that is moved, resized,
 * minimized and maximized.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** The classes of the window, which is placed by styles. */
const windowClasses = {
    base: "fixed z-40 flex flex-col rounded-xl border bg-card wrap-break-word text-foreground shadow-xl transition-[opacity,scale,display] transition-discrete duration-normal ease-appear [--button-corner:initial] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary data-section:absolute data-[state=closed]:hidden data-[state=closed]:scale-95 data-[state=closed]:opacity-0 motion-reduce:transition-none starting:scale-95 starting:opacity-0",
};

const partClasses = {
    header: "flex min-h-11 shrink-0 cursor-grab touch-none items-center gap-1 rounded-[inherit] p-1.5 -outline-offset-2 select-none focus-visible:outline-2 focus-visible:outline-primary active:cursor-grabbing data-fixed:cursor-default",
    title: "min-w-0 flex-1 truncate px-2.5 text-sm font-semibold",
    body: "min-h-0 flex-1 overflow-auto rounded-b-[inherit] px-4 pb-4 text-sm focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary",
    // Over the handles, which overlap the edges of the header.
    button: "relative z-10",
    handle: "absolute touch-none select-none",
} as const;

// Each reaches a little outside the window, so it is easy to take hold of. The
// corners are squares of 24px.
const handleClasses = {
    top: "inset-x-3 -top-1 h-2 cursor-ns-resize",
    bottom: "inset-x-3 -bottom-1 h-2 cursor-ns-resize",
    start: "inset-y-3 -inset-s-1 w-2 cursor-ew-resize",
    end: "inset-y-3 -inset-e-1 w-2 cursor-ew-resize",
    "top-start": "-inset-s-2 -top-2 size-6 cursor-nwse-resize rtl:cursor-nesw-resize",
    "top-end": "-inset-e-2 -top-2 size-6 cursor-nesw-resize rtl:cursor-nwse-resize",
    "bottom-start": "-inset-s-2 -bottom-2 size-6 cursor-nesw-resize rtl:cursor-nwse-resize",
    "bottom-end": "-inset-e-2 -bottom-2 size-6 cursor-nwse-resize rtl:cursor-nesw-resize",
} as const;

/** The name of an edge or a corner that resizes a FloatingWindow. */
export type FloatingWindowHandleType = keyof typeof handleClasses;

/** Every edge and corner that resizes a FloatingWindow. */
export const floatingWindowHandles: readonly FloatingWindowHandleType[] =
    /* @__PURE__ */ Object.keys(handleClasses) as FloatingWindowHandleType[];

/** The Props of the FloatingWindow: the source of their values and defaults. */
export const floatingWindowProps = {
    title: { type: "text", required: true },
    triggerLabel: { type: "text", default: "Open" },
    width: { type: "number", default: 384, min: 1 },
    height: { type: "number", default: 288, min: 1 },
    defaultOpen: { type: "boolean", default: false },
    defaultMinimized: { type: "boolean", default: false },
    minWidth: { type: "number", default: 240, min: 1 },
    minHeight: { type: "number", default: 160, min: 1 },
    resizable: { type: "boolean", default: true },
} as const;

/**
 * The FloatingWindow: a window over the page that leaves the page usable, moved
 * by its header and resized at its edges.
 */
export const floatingWindowDefinition: ComponentDefinitionType<
    typeof floatingWindowProps
> = /* @__PURE__ */ defineComponent({
    name: "FloatingWindow",
    description: "A window over the page that can be moved and resized.",
    pattern: "static",
    parts: {
        trigger: { element: "button" },
        content: { element: "div", role: "dialog", nameRequired: true },
        header: { element: "div", role: "group" },
        title: { element: "h2" },
        body: { element: "div" },
    },
    children: "any",
    heading: { prop: "title", level: 2 },
    props: floatingWindowProps,
    classes: windowClasses,
});

/**
 * Gives the classes of the window.
 *
 * @example
 * floatingWindowClassName();
 * @see {@link floatingWindowDefinition} The Definition of the FloatingWindow.
 */
export function floatingWindowClassName(): string {
    return classNameOf(windowClasses);
}

/** The name of a Part of a FloatingWindow that has classes of its own. */
export type FloatingWindowPartType = keyof typeof partClasses;

/**
 * Gives the classes of one Part of a FloatingWindow.
 *
 * @example
 * floatingWindowPartClassName("title");
 * @see {@link floatingWindowDefinition} The Definition of the FloatingWindow.
 */
export function floatingWindowPartClassName(
    part: FloatingWindowPartType,
): string {
    return partClasses[part];
}

/**
 * Gives the classes of one resize handle.
 *
 * @example
 * floatingWindowHandleClassName("bottom-end");
 * @see {@link floatingWindowDefinition} The Definition of the FloatingWindow.
 */
export function floatingWindowHandleClassName(
    handle: FloatingWindowHandleType,
): string {
    return `${partClasses.handle} ${handleClasses[handle]}`;
}
