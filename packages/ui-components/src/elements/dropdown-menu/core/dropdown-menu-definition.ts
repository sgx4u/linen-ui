/**
 * The styled DropdownMenu's Definition.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** An effect a menu can have, in its `effects` Prop. */
export type MenuEffectType = (typeof dropdownMenuProps.effects.values)[number];

const menuClasses = {
    base: "flex-col rounded-xl p-1 text-sm open:flex phone:p-2",
};

const menuLabelClasses = {
    base: "sticky -top-1 z-1 bg-background px-2 py-1 text-xs font-medium text-muted-foreground phone:-top-2",
};

const menuSeparatorClasses = {
    base: "-mx-1 my-1 h-px shrink-0 bg-border forced-colors:bg-[CanvasText] phone:-mx-2",
};

/** The Props of the DropdownMenu: the source of their values and defaults. */
export const dropdownMenuProps = {
    label: { type: "text", required: true },
    defaultOpen: { type: "boolean", default: false },
    effects: { type: "text-list", values: ["stagger"] },
} as const;

/**
 * The DropdownMenu: a button and the list of actions it opens.
 */
export const dropdownMenuDefinition: ComponentDefinitionType<
    typeof dropdownMenuProps
> = /* @__PURE__ */ defineComponent({
    name: "DropdownMenu",
    description: "A button that opens a list of actions.",
    pattern: "static",
    parts: {
        trigger: { element: "button" },
        menu: { element: "div", role: "menu" },
        item: { element: "button", role: "menuitem" },
    },
    children: ["DropdownMenuItem"],
    props: dropdownMenuProps,
    classes: menuClasses,
});

/**
 * Gives the classes a menu adds to those of a Popover.
 *
 * @example
 * menuClassName();
 * @see {@link dropdownMenuDefinition} The Definition of the DropdownMenu.
 */
export function menuClassName(): string {
    return classNameOf(menuClasses);
}

/**
 * Gives the classes a layer takes on a phone, where it floats at the bottom of the
 * screen as a Drawer does, with a gap on every side and the page dimmed behind it.
 * They win over the place beside the control.
 *
 * @example
 * phoneSheetClassName();
 * @see {@link menuClassName}
 */
export function phoneSheetClassName(): string {
    return "phone:top-auto! phone:right-2! phone:bottom-[max(0.5rem,env(safe-area-inset-bottom))]! phone:left-2! phone:max-h-[70dvh] phone:w-auto phone:max-w-none phone:transition-[opacity,scale,translate,display,overlay] phone:not-open:translate-y-[calc(100%+max(0.5rem,env(safe-area-inset-bottom)))] phone:not-open:scale-100 phone:not-open:opacity-100 phone:backdrop:bg-overlay phone:starting:open:translate-y-[calc(100%+max(0.5rem,env(safe-area-inset-bottom)))] phone:starting:open:scale-100 phone:starting:open:opacity-100";
}

/**
 * Gives the classes of the words above a group of items.
 *
 * @example
 * menuLabelClassName();
 * @see {@link dropdownMenuDefinition} The Definition of the DropdownMenu.
 */
export function menuLabelClassName(): string {
    return classNameOf(menuLabelClasses);
}

/**
 * Gives the classes of the line between groups of items.
 *
 * @example
 * menuSeparatorClassName();
 * @see {@link dropdownMenuDefinition} The Definition of the DropdownMenu.
 */
export function menuSeparatorClassName(): string {
    return classNameOf(menuSeparatorClasses);
}

/**
 * Gives the classes of the unseen shape between an item and the menu it opened.
 *
 * @example
 * menuBridgeClassName();
 * @see {@link dropdownMenuDefinition} The Definition of the DropdownMenu.
 */
export function menuBridgeClassName(): string {
    return "fixed inset-0 z-2";
}
