/**
 * The styled Menubar's Definition.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

const menubarClasses = {
    base: "flex w-fit max-w-full flex-wrap items-center gap-1 rounded-md border bg-background p-1",
};

const menubarTriggerClasses = {
    base: "inline-flex min-h-7 cursor-pointer items-center gap-2 rounded-[calc(var(--radius-md)/2)] px-3 py-1 text-sm font-medium text-foreground transition-colors hover:bg-muted-accent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary disabled:pointer-events-none disabled:opacity-50 aria-expanded:bg-muted-accent motion-reduce:transition-none",
};

/** The Props of the Menubar: the source of their values and defaults. */
export const menubarProps = {
    label: { type: "text", required: true },
} as const;

/**
 * The Menubar: a row of buttons that each open a menu, as at the top of a
 * desktop app. The menus are those of a DropdownMenu.
 */
export const menubarDefinition: ComponentDefinitionType<typeof menubarProps> =
    /* @__PURE__ */ defineComponent({
        name: "Menubar",
        description: "A row of menus, as in a desktop app.",
        pattern: "static",
        parts: {
            root: { element: "div", role: "menubar", nameRequired: true },
            trigger: { element: "button", role: "menuitem" },
            content: { element: "div", role: "menu" },
        },
        children: ["MenubarMenu"],
        props: menubarProps,
        classes: menubarClasses,
    });

/**
 * Gives the classes of the row of a Menubar.
 *
 * @example
 * menubarClassName();
 * @see {@link menubarDefinition} The Definition of the Menubar.
 */
export function menubarClassName(): string {
    return classNameOf(menubarClasses);
}

/**
 * Gives the classes of a button that opens a menu of a Menubar.
 *
 * @example
 * menubarTriggerClassName();
 * @see {@link menubarDefinition} The Definition of the Menubar.
 */
export function menubarTriggerClassName(): string {
    return classNameOf(menubarTriggerClasses);
}
