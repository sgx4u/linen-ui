/**
 * The styled DropdownMenuItem's Definition.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** The color of an item of a menu: `danger` marks one that destroys. */
export type MenuItemToneType = keyof typeof menuItemToneClasses;

/** The size of an item of a menu. */
export type MenuItemSizeType = keyof typeof menuItemSizeClasses;

const menuItemToneClasses = {
    plain: "text-foreground",
    primary: "text-primary",
    secondary: "text-secondary-dark",
    success: "text-success-dark",
    warn: "text-warn-dark",
    danger: "text-danger-dark",
    muted: "text-muted-foreground",
} as const;

const menuItemSizeClasses = {
    sm: "min-h-7 px-1.5 py-0.5 text-xs",
    md: "min-h-8 px-2 py-1 text-sm",
    lg: "min-h-10 px-3 py-1.5 text-base",
} as const;

const menuItemClasses = {
    base: "flex w-full shrink-0 cursor-pointer items-center gap-2 rounded-[calc(var(--radius-xl)-5px)] text-start transition-colors hover:bg-muted-accent focus-visible:bg-muted-accent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary disabled:pointer-events-none disabled:opacity-50 aria-expanded:bg-muted-accent phone:rounded-md [[data-slot=dropdown-menu-label]~&]:scroll-mt-7",
    variants: { tone: menuItemToneClasses, size: menuItemSizeClasses },
};

const menuIndicatorClasses = {
    // At the end of the item, after a shortcut when there is one.
    base: "ms-auto box-content flex size-4 shrink-0 items-center justify-center ps-2 [[data-slot=dropdown-menu-shortcut]~&]:ms-0",
};

const menuShortcutClasses = {
    base: "ms-auto ps-4 text-xs text-muted-foreground",
};

/** The Props of the DropdownMenuItem: the source of their values and defaults. */
export const dropdownMenuItemProps = {
    label: { type: "text", required: true },
    href: { type: "text", format: "url", required: true },
    tone: {
        type: "enum",
        values: Object.keys(menuItemToneClasses) as MenuItemToneType[],
        default: "plain",
    },
    size: {
        type: "enum",
        values: Object.keys(menuItemSizeClasses) as MenuItemSizeType[],
        default: "md",
    },
} as const;

/** The DropdownMenuItem: one entry of the menu, which goes to a page. */
export const dropdownMenuItemDefinition: ComponentDefinitionType<
    typeof dropdownMenuItemProps
> = /* @__PURE__ */ defineComponent({
    name: "DropdownMenuItem",
    description: "A link in a DropdownMenu.",
    pattern: "static",
    parts: { root: { element: "a", role: "menuitem", nameRequired: true } },
    children: [],
    needsParent: true,
    props: dropdownMenuItemProps,
    classes: menuItemClasses,
});

/**
 * Gives the classes of an item of a menu for one color and size.
 *
 * @example
 * menuItemClassName({ tone: "plain", size: "md" });
 * @see {@link dropdownMenuItemDefinition} The Definition of the DropdownMenuItem.
 */
export function menuItemClassName(input: {
    /** The color of the words. */
    readonly tone: MenuItemToneType;
    /** The size to draw. */
    readonly size: MenuItemSizeType;
}): string {
    return classNameOf(menuItemClasses, input);
}

/**
 * Gives the classes of what stands at the end of an item.
 *
 * @example
 * menuShortcutClassName();
 * @see {@link dropdownMenuItemDefinition} The Definition of the DropdownMenuItem.
 */
export function menuShortcutClassName(): string {
    return classNameOf(menuShortcutClasses);
}

/**
 * Gives the classes of the place at the end of a checkbox or radio item, which
 * holds its mark.
 *
 * @example
 * menuIndicatorClassName();
 * @see {@link dropdownMenuItemDefinition} The Definition of the DropdownMenuItem.
 */
export function menuIndicatorClassName(): string {
    return classNameOf(menuIndicatorClasses);
}
