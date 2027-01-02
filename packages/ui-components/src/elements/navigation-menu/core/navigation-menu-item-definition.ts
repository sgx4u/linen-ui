/**
 * The NavigationMenuItem's Definition: one entry of a NavigationMenu, a link or a
 * button that opens a panel. Its classes are with those of the NavigationMenu.
 */

import { defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";
import {
    navigationMenuPartClassName,
    navigationMenuWidths,
    type NavigationMenuWidthType,
} from "./navigation-menu-definition.js";

const navigationMenuItemProps = {
    label: { type: "text", required: true },
    href: { type: "text", format: "url" },
    active: { type: "boolean", default: false },
    width: {
        type: "enum",
        values: navigationMenuWidths as NavigationMenuWidthType[],
        default: "auto",
    },
} as const;

/**
 * The NavigationMenuItem: a link with an `href`, and else a button that opens what
 * is inside it.
 */
export const navigationMenuItemDefinition: ComponentDefinitionType<
    typeof navigationMenuItemProps
> = /* @__PURE__ */ defineComponent({
    name: "NavigationMenuItem",
    description: "One entry of a NavigationMenu.",
    pattern: "static",
    parts: {
        root: { element: "li" },
        trigger: { element: "button", nameRequired: true },
        link: { element: "a", nameRequired: true },
    },
    children: "any",
    props: navigationMenuItemProps,
    nameProp: "label",
    classes: { base: navigationMenuPartClassName("link") },
});
