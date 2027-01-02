/**
 * The InlineCitation's Definition: a small pill in a line of text, and the card
 * about its sources. The card has the classes of a HoverCard too, and its link
 * and buttons those of their own Definitions.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** A piece of an InlineCitation. */
export type InlineCitationPartType = keyof typeof partClasses;

const partClasses = {
    text: "rounded-md transition-colors group-data-[state=open]/citation:bg-muted-light motion-reduce:transition-none",
    anchor: "inline-block",
    pill: "relative -top-0.5 ms-1 inline-flex h-5 max-w-40 cursor-pointer items-center gap-1 rounded-full bg-muted-accent px-2 text-xs leading-5 font-medium whitespace-nowrap text-muted-foreground hover:bg-muted-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary aria-expanded:bg-muted-light",
    host: "truncate",
    card: "leading-normal wrap-anywhere",
    site: "mb-1.5 flex items-center gap-1.5 text-xs text-muted-foreground",
    // A Message underlines each link in it, and the title is a heading.
    title: "block w-fit text-base leading-6 font-semibold text-foreground no-underline! hover:underline!",
    description: "block text-muted-foreground",
    quote: "mt-3 block border-s-2 border-muted ps-3 leading-relaxed italic",
    // A line over it goes from edge to edge of the card.
    pager: "-mx-4 mt-3 -mb-2 flex items-center gap-1 border-t px-4 pt-2 text-xs text-muted-foreground tabular-nums",
    count: "me-auto",
    globe: "size-3.5 shrink-0",
    arrow: "size-4 rtl:-scale-x-100",
} as const;

const inlineCitationClasses = {
    base: "group/citation",
};

/** The Props of the InlineCitation: the source of their values and defaults. */
export const inlineCitationProps = {
    text: { type: "text" },
    sources: { type: "text-list", format: "url", required: true },
    titles: { type: "text-list" },
    label: { type: "text" },
    previousLabel: { type: "text", default: "Previous source" },
    nextLabel: { type: "text", default: "Next source" },
    newTabLabel: { type: "text", default: "(opens in a new tab)" },
} as const;

/**
 * The InlineCitation: a source in the sentence it supports.
 */
export const inlineCitationDefinition: ComponentDefinitionType<
    typeof inlineCitationProps
> = /* @__PURE__ */ defineComponent({
    name: "InlineCitation",
    description: "A source in the sentence it supports.",
    pattern: "static",
    parts: {
        root: { element: "span" },
        pill: { element: "button", role: "button" },
        text: { element: "span" },
        card: { element: "span" },
    },
    children: [],
    props: inlineCitationProps,
    classes: inlineCitationClasses,
});

/**
 * Gives the classes of the `span` around an InlineCitation and its words.
 *
 * @example
 * inlineCitationClassName();
 * @see {@link inlineCitationPartClassName} Gives those of what is in it.
 */
export function inlineCitationClassName(): string {
    return classNameOf(inlineCitationClasses);
}

/**
 * Gives the classes of one piece of an InlineCitation.
 *
 * @example
 * inlineCitationPartClassName("pill");
 * @see {@link inlineCitationClassName} Gives those of the box around them.
 */
export function inlineCitationPartClassName(
    part: InlineCitationPartType,
): string {
    return partClasses[part];
}
