/**
 * The styled HoverCard's Definition.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

const hoverCardClasses = {
    base: "w-80",
};

/** The Props of the HoverCard: the source of their values and defaults. */
export const hoverCardProps = {
    label: { type: "text", required: true },
    href: { type: "text", format: "url", required: true },
} as const;

/**
 * The HoverCard: a card with more about a link, shown while the pointer or
 * focus is on it.
 */
export const hoverCardDefinition: ComponentDefinitionType<
    typeof hoverCardProps
> = /* @__PURE__ */ defineComponent({
    name: "HoverCard",
    description: "Shows more about a link while the pointer is on it.",
    pattern: "static",
    parts: { root: { element: "span" }, card: { element: "div" } },
    children: "any",
    props: hoverCardProps,
    classes: hoverCardClasses,
});

/**
 * Gives the classes the card of a HoverCard adds to those of a Popover.
 *
 * @example
 * hoverCardClassName();
 * @see {@link hoverCardDefinition} The Definition of the HoverCard.
 */
export function hoverCardClassName(): string {
    return classNameOf(hoverCardClasses);
}

/**
 * Gives the classes of the box around what a HoverCard is about.
 *
 * @example
 * hoverCardRootClassName();
 * @see {@link hoverCardDefinition} The Definition of the HoverCard.
 */
export function hoverCardRootClassName(): string {
    return "inline-block";
}
