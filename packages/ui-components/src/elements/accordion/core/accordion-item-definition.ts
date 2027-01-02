/**
 * The styled AccordionItem's Definition.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

const accordionItemClasses = { base: "w-full" };

// Round only at the ends of the Accordion. An open title has its content under it.
const accordionTriggerClasses = {
    base: "rounded-t-(--accordion-top) rounded-b-(--accordion-bottom) aria-expanded:rounded-b-none",
};

const accordionItemProps = {
    title: { type: "text", required: true },
    value: { type: "text" },
} as const;

/** The AccordionItem: a title that opens what is inside it. */
export const accordionItemDefinition: ComponentDefinitionType<
    typeof accordionItemProps
> = /* @__PURE__ */ defineComponent({
    name: "AccordionItem",
    description: "One section of an Accordion.",
    pattern: "static",
    parts: { root: { element: "div" } },
    children: "any",
    needsParent: true,
    heading: { prop: "title", level: 3 },
    props: accordionItemProps,
    classes: accordionItemClasses,
});

/**
 * Gives the classes of one section of an Accordion.
 *
 * @example
 * accordionItemClassName();
 * @see {@link accordionItemDefinition} The Definition of the AccordionItem.
 */
export function accordionItemClassName(): string {
    return classNameOf(accordionItemClasses);
}

/**
 * Gives the classes of the title of a section, over those of a Collapsible. The
 * first title is round at the top, and the last one at the bottom while closed.
 *
 * @example
 * accordionTriggerClassName();
 * @see {@link accordionItemDefinition} The Definition of the AccordionItem.
 */
export function accordionTriggerClassName(): string {
    return classNameOf(accordionTriggerClasses);
}
