/**
 * The styled Tour's Definition.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

const tourClasses = {
    base: "w-80 flex-col gap-3 open:flex",
};

const tourSpotlightClasses = {
    base: "pointer-events-none fixed inset-auto m-0 rounded-xl border-0 bg-transparent p-0 [box-shadow:0_0_0_200vmax_var(--overlay)] transition-[left,top,width,height] duration-normal motion-reduce:transition-none forced-colors:border-3",
};

const tourCenteredClasses = {
    card: "inset-0 m-auto h-fit max-h-[calc(100dvh-0.75rem)] origin-center",
    // It has nothing to stand around, and its shadow still covers the page.
    spotlight: "forced-colors:border-0",
} as const;

/** The Props of the Tour: the source of their values and defaults. */
export const tourProps = {
    titles: { type: "text-list", required: true },
    contents: { type: "text-list" },
    anchors: { type: "text-list", required: true },
    triggerLabel: { type: "text", default: "Start tour" },
    defaultOpen: { type: "boolean", default: false },
    defaultStep: { type: "number", default: 0, min: 0, whole: true },
} as const;

/**
 * The Tour: a card that goes from one part of the page to the next and tells
 * what each is for. In a Page document it has a button that starts it, and
 * each of `anchors` is that of a Stack or a Container.
 */
export const tourDefinition: ComponentDefinitionType<typeof tourProps> =
    /* @__PURE__ */ defineComponent({
        name: "Tour",
        description: "Shows the parts of a page one by one. Each of anchors is the anchor of a part.",
        pattern: "static",
        parts: {
            root: { element: "div", role: "dialog" },
            title: { element: "h2" },
            button: { element: "button" },
        },
        children: [],
        props: tourProps,
        classes: tourClasses,
    });

/**
 * Gives the classes the card of a Tour adds to those of a Popover.
 *
 * @example
 * tourClassName();
 * @see {@link tourDefinition} The Definition of the Tour.
 */
export function tourClassName(): string {
    return classNameOf(tourClasses);
}

/**
 * Gives the classes of the light on the part of the page the card tells about.
 * The rest of the page is darker.
 *
 * @example
 * tourSpotlightClassName();
 * @see {@link tourDefinition} The Definition of the Tour.
 */
export function tourSpotlightClassName(): string {
    return classNameOf(tourSpotlightClasses);
}

/**
 * Gives the classes the card and the light add while the part of the stop is not
 * on the page: the card is in the middle of the window.
 *
 * @example
 * tourCenteredClassName("card");
 * @see {@link tourClassName}
 */
export function tourCenteredClassName(
    piece: keyof typeof tourCenteredClasses,
): string {
    return tourCenteredClasses[piece];
}

/** The name of a Part inside a Tour. */
export type TourPartType = keyof typeof partClasses;

const partClasses = {
    progress: "text-xs text-muted-foreground",
    title: "text-base leading-6 font-semibold",
    description: "text-sm text-muted-foreground",
    actions: "flex items-center gap-2",
    skip: "ms-auto",
} as const;

/**
 * Gives the classes of one Part inside a Tour.
 *
 * @example
 * tourPartClassName("title");
 * @see {@link tourDefinition} The Definition of the Tour.
 */
export function tourPartClassName(part: TourPartType): string {
    return partClasses[part];
}
