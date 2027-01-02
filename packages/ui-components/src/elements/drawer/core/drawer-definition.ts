/**
 * The styled Drawer's Definition.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";
import { dialogProps } from "../../dialog/core/dialog-definition.js";

/** A value of the Drawer's `side` Prop. */
export type DrawerSideType = keyof typeof drawerSideClasses;

// A Drawer floats a little inside the window, on every side, so its way out is
// its own length and that gap. One with another open inside it moves back and
// shrinks. A dialog in the top layer takes no part in this, so the one in front
// stays as it is.
const drawerSideClasses = {
    bottom: "inset-x-2 top-auto bottom-2 h-auto max-h-[calc(100dvh-6rem)] w-auto max-w-none flex-col not-open:translate-y-[calc(100%+0.5rem)] has-[[data-slot=drawer-content][open]]:-translate-y-4 data-snap-points:max-h-[calc(100dvh-1rem)] starting:open:translate-y-[calc(100%+0.5rem)]",
    top: "inset-x-2 top-2 bottom-auto h-auto max-h-[calc(100dvh-6rem)] w-auto max-w-none flex-col not-open:-translate-y-[calc(100%+0.5rem)] has-[[data-slot=drawer-content][open]]:translate-y-4 data-snap-points:max-h-[calc(100dvh-1rem)] starting:open:-translate-y-[calc(100%+0.5rem)]",
    start: "inset-y-2 inset-s-2 inset-e-auto h-auto max-h-none w-3/4 max-w-sm flex-row not-open:-translate-x-[calc(100%+0.5rem)] has-[[data-slot=drawer-content][open]]:translate-x-4 data-snap-points:max-w-[calc(100dvw-1rem)] rtl:not-open:translate-x-[calc(100%+0.5rem)] rtl:has-[[data-slot=drawer-content][open]]:-translate-x-4 starting:open:-translate-x-[calc(100%+0.5rem)] rtl:starting:open:translate-x-[calc(100%+0.5rem)]",
    end: "inset-y-2 inset-s-auto inset-e-2 h-auto max-h-none w-3/4 max-w-sm flex-row not-open:translate-x-[calc(100%+0.5rem)] has-[[data-slot=drawer-content][open]]:-translate-x-4 data-snap-points:max-w-[calc(100dvw-1rem)] rtl:not-open:-translate-x-[calc(100%+0.5rem)] rtl:has-[[data-slot=drawer-content][open]]:translate-x-4 starting:open:translate-x-[calc(100%+0.5rem)] rtl:starting:open:-translate-x-[calc(100%+0.5rem)]",
    left: "inset-y-2 right-auto left-2 h-auto max-h-none w-3/4 max-w-sm flex-row not-open:-translate-x-[calc(100%+0.5rem)] has-[[data-slot=drawer-content][open]]:translate-x-4 data-snap-points:max-w-[calc(100dvw-1rem)] rtl:flex-row-reverse starting:open:-translate-x-[calc(100%+0.5rem)]",
    right: "inset-y-2 right-2 left-auto h-auto max-h-none w-3/4 max-w-sm flex-row not-open:translate-x-[calc(100%+0.5rem)] has-[[data-slot=drawer-content][open]]:-translate-x-4 data-snap-points:max-w-[calc(100dvw-1rem)] rtl:flex-row-reverse starting:open:translate-x-[calc(100%+0.5rem)]",
} as const;

const drawerClasses = {
    base: "fixed m-0 overflow-hidden rounded-xl shadow-lg transition-[translate,scale,width,height,display,overlay] transition-discrete duration-slow ease-appear not-open:scale-100 not-open:opacity-100 backdrop:transition-[opacity,display,overlay] backdrop:transition-discrete backdrop:duration-slow not-open:backdrop:opacity-0 open:flex has-[[data-slot=drawer-content][open]]:scale-95 motion-reduce:transition-none motion-reduce:backdrop:transition-none starting:open:scale-100 starting:open:opacity-100 starting:open:backdrop:opacity-0 [&_button:focus-visible]:outline-2 [&_button:focus-visible]:outline-offset-2 [&_button:focus-visible]:outline-primary",
    variants: { side: drawerSideClasses },
};

/** The name of a Part inside a Drawer that has classes of its own. */
export type DrawerPartType = keyof typeof drawerPartClasses;

const drawerPartClasses = {
    panel: "flex min-h-0 min-w-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain p-4 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary",
    // The panel beside an upright handle, by the side of the Drawer. The handle
    // takes most of the padding of its side, so the content has the same room on
    // every side.
    panelStart: "pe-1 [&_[data-slot=drawer-body]]:-me-1 [&_[data-slot=drawer-body]]:pe-1",
    panelEnd: "ps-1 [&_[data-slot=drawer-body]]:-ms-1 [&_[data-slot=drawer-body]]:ps-1",
    panelLeft: "pr-1 [&_[data-slot=drawer-body]]:-mr-1 [&_[data-slot=drawer-body]]:pr-1",
    panelRight: "pl-1 [&_[data-slot=drawer-body]]:-ml-1 [&_[data-slot=drawer-body]]:pl-1",
    header: "flex shrink-0 flex-col",
    body: "-mx-4 min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary",
    footer: "mt-auto flex shrink-0 flex-col gap-2",
    // A handle above or under the panel, and one beside it.
    handleAcross: "flex h-5 w-full shrink-0 cursor-grab touch-none items-center justify-center select-none before:h-1.5 before:w-12 before:rounded-full before:bg-border focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary active:cursor-grabbing forced-colors:before:bg-[CanvasText]",
    handleUpright: "flex h-full w-3 shrink-0 cursor-grab touch-none items-center justify-center select-none before:h-12 before:w-1.5 before:rounded-full before:bg-border focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary active:cursor-grabbing forced-colors:before:bg-[CanvasText]",
} as const;

/** The Props of the Drawer: the source of their values and defaults. */
export const drawerProps = {
    title: { type: "text", required: true },
    description: { type: "text" },
    triggerLabel: { type: "text", default: "Open" },
    defaultOpen: { type: "boolean", default: false },
    modal: dialogProps.modal as typeof dialogProps.modal,
    side: {
        type: "enum",
        values: Object.keys(drawerSideClasses) as DrawerSideType[],
        default: "bottom",
    },
    showHandle: { type: "boolean", default: true },
} as const;

/**
 * The Drawer: a Dialog at an edge of the window that can be dragged.
 */
export const drawerDefinition: ComponentDefinitionType<typeof drawerProps> =
    /* @__PURE__ */ defineComponent({
        name: "Drawer",
        description: "A panel at an edge of the window that can be dragged.",
        pattern: "static",
        parts: {
            trigger: { element: "button" },
            content: { element: "dialog", role: "dialog", nameRequired: true },
            handle: { element: "div" },
            header: { element: "div" },
            title: { element: "h2" },
            description: { element: "p" },
            body: { element: "div" },
            footer: { element: "div" },
            close: { element: "button" },
        },
        children: "any",
        heading: { prop: "title", level: 2 },
        props: drawerProps,
        classes: drawerClasses,
    });

/**
 * Gives the classes a Drawer adds to those of a Dialog.
 *
 * @example
 * drawerClassName({ side: "bottom" });
 * @see {@link drawerDefinition} The Definition of the Drawer.
 */
export function drawerClassName(input: {
    /** The side to draw. */
    readonly side: DrawerSideType;
}): string {
    return classNameOf(drawerClasses, input);
}

/**
 * Gives the classes of one Part inside a Drawer.
 *
 * @example
 * drawerPartClassName("footer");
 * @see {@link drawerDefinition} The Definition of the Drawer.
 */
export function drawerPartClassName(part: DrawerPartType): string {
    return drawerPartClasses[part];
}
