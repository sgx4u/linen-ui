/**
 * The styled Accordion's Definition.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";
import { collapsibleProps } from "../../collapsible/core/collapsible-definition.js";

// In a Page document each section is inside the `div` of its Node, which draws no
// line of its own, so the line goes on the section in it. The first and the last
// child tell the titles in them how round the ends of the Accordion are.
const accordionClasses = {
    base: "flex w-full flex-col divide-y *:[--accordion-bottom:0px] *:[--accordion-top:0px] *:first:[--accordion-top:var(--radius-md)] *:last:[--accordion-bottom:var(--radius-md)] [&>[data-ui-node]:not(:last-child)>*]:border-b",
};

/** The Props of the Accordion: the source of their values and defaults. */
export const accordionProps = {
    defaultValue: { type: "text-list", default: [] },
    multiple: { type: "boolean", default: false },
    disabled: { type: "boolean", default: false },
    triggerVariant:
        collapsibleProps.triggerVariant as typeof collapsibleProps.triggerVariant,
} as const;

/**
 * The Accordion: Collapsibles that belong together, of which one or several
 * are open.
 */
export const accordionDefinition: ComponentDefinitionType<
    typeof accordionProps
> = /* @__PURE__ */ defineComponent({
    name: "Accordion",
    description: "Sections that open and close.",
    pattern: "static",
    parts: { root: { element: "div" } },
    children: ["AccordionItem"],
    props: accordionProps,
    classes: accordionClasses,
});

/**
 * Gives the classes of an Accordion, with a line between its sections.
 *
 * @example
 * accordionClassName();
 * @see {@link accordionDefinition} The Definition of the Accordion.
 */
export function accordionClassName(): string {
    return classNameOf(accordionClasses);
}
