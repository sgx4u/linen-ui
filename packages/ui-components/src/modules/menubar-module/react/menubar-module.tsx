/**
 * The module of the Menubar: its Parts, arranged from an array of menus. A Menubar
 * and a MenubarMenu Node in a Page document render through it.
 */

import type { ReactElement, ReactNode } from "react";
import {
    Menubar,
    MenubarContent,
    MenubarMenu,
    MenubarTrigger,
    type MenubarContentPropsType,
    type MenubarPropsType,
    type MenubarTriggerPropsType,
} from "../../../elements/menubar/react/menubar.js";

/** The Props of a `MenubarMenuModule`. */
export type MenubarMenuModulePropsType = {
    /** The words of its button, which name the menu too. */
    readonly label: string;
    /** The items, such as a `DropdownMenuItem`. */
    readonly children?: ReactNode;
    /** More Props for the button. */
    readonly triggerProps?: MenubarTriggerPropsType | undefined;
    /** More Props for the menu. */
    readonly contentProps?: MenubarContentPropsType | undefined;
};

/** One menu of a `MenubarModule`. */
export type MenubarModuleItemType = Omit<
    MenubarMenuModulePropsType,
    "children"
> & {
    /** The items of the menu, such as a `DropdownMenuItem`. */
    readonly content: ReactNode;
};

/** The Props of a `MenubarModule`: those of a `Menubar`, and its menus. */
export type MenubarModulePropsType = MenubarPropsType & {
    /** The menus, in order, before the children. */
    readonly items?: readonly MenubarModuleItemType[] | undefined;
};

/**
 * Renders a whole Menubar from an array of menus.
 *
 * @example
 * <MenubarModule
 *     label="Editor"
 *     items={[
 *         {
 *             label: "File",
 *             content: <DropdownMenuItem>New file</DropdownMenuItem>,
 *         },
 *     ]}
 * />
 * @see {@link Menubar} Composes the Parts by hand.
 */
export function MenubarModule({
    items = [],
    children,
    ...props
}: MenubarModulePropsType): ReactElement {
    return (
        <Menubar {...props}>
            {items.map(({ content, ...item }, place) => (
                <MenubarMenuModule key={place} {...item}>
                    {content}
                </MenubarMenuModule>
            ))}
            {children}
        </Menubar>
    );
}

/**
 * Renders one menu of a Menubar: its button, and the items it opens.
 *
 * @throws {Error} When it is not inside a `Menubar`.
 * @example
 * <MenubarMenuModule label="Help">
 *     <DropdownMenuItem href="/docs">Documentation</DropdownMenuItem>
 * </MenubarMenuModule>
 * @see {@link MenubarModule} Renders a whole Menubar of them.
 */
export function MenubarMenuModule({
    label,
    children,
    triggerProps,
    contentProps,
}: MenubarMenuModulePropsType): ReactElement {
    return (
        <MenubarMenu>
            <MenubarTrigger {...triggerProps}>{label}</MenubarTrigger>
            <MenubarContent {...contentProps}>{children}</MenubarContent>
        </MenubarMenu>
    );
}
