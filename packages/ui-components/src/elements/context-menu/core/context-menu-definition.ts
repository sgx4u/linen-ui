/**
 * The styled ContextMenu's Definition.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";
import { dropdownMenuProps } from "../../dropdown-menu/core/dropdown-menu-definition.js";

const contextMenuClasses = {
    base: "rounded-xl [-webkit-touch-callout:none] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
};

/** The Props of the ContextMenu: the source of their values and defaults. */
export const contextMenuProps = {
    label: { type: "text", required: true },
    links: { type: "text-list", required: true },
    hrefs: { type: "text-list", format: "url" },
    effects: dropdownMenuProps.effects as typeof dropdownMenuProps.effects,
} as const;

/**
 * The ContextMenu: the list of actions a right click opens on an area, drawn
 * as a DropdownMenu. In a Page document it lists links, and its
 * children are the area.
 */
export const contextMenuDefinition: ComponentDefinitionType<
    typeof contextMenuProps
> = /* @__PURE__ */ defineComponent({
    name: "ContextMenu",
    description: "A list of links that a right click opens on its children.",
    pattern: "static",
    parts: { root: { element: "div" }, menu: { element: "div", role: "menu" } },
    children: "any",
    props: contextMenuProps,
    classes: contextMenuClasses,
});

/**
 * Gives the classes of the area a ContextMenu is for.
 *
 * @example
 * contextMenuClassName();
 * @see {@link contextMenuDefinition} The Definition of the ContextMenu.
 */
export function contextMenuClassName(): string {
    return classNameOf(contextMenuClasses);
}

/**
 * Gives the classes of the point a ContextMenu opens at.
 *
 * @example
 * contextMenuPointClassName();
 * @see {@link contextMenuDefinition} The Definition of the ContextMenu.
 */
export function contextMenuPointClassName(): string {
    return "fixed size-0";
}
