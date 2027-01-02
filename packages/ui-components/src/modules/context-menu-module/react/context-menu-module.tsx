/**
 * The module of the ContextMenu: its Parts, arranged from a few Props. A
 * ContextMenu Node in a Page document renders through it.
 */

import type { ReactElement, ReactNode } from "react";
import type { MenuEffectType } from "../../../elements/dropdown-menu/core/dropdown-menu-definition.js";
import { DropdownMenuItem } from "../../../elements/dropdown-menu/react/dropdown-menu-item.js";
import {
    ContextMenu,
    ContextMenuContent,
    ContextMenuTrigger,
    type ContextMenuContentPropsType,
    type ContextMenuTriggerPropsType,
} from "../../../elements/context-menu/react/context-menu.js";

/**
 * The Props of a `ContextMenuModule`: the area, the name of the menu and its
 * items.
 */
export type ContextMenuModulePropsType = {
    /** The accessible name of the menu. */
    readonly label: string;
    /** The words of items that are links. */
    readonly links?: readonly string[] | undefined;
    /** The address of each of `links`, in their order. An empty one leads nowhere. */
    readonly hrefs?: readonly string[] | undefined;
    /** The other items of the menu, after `links`, each a Part of a DropdownMenu. */
    readonly items?: ReactNode;
    /**
     * What the menu does on top of growing out of the press. `stagger` lets
     * the items come in one after another.
     */
    readonly effects?: readonly MenuEffectType[] | undefined;
    /** The area the menu is for. */
    readonly children?: ReactNode;
    /** More Props for the area, such as its `className`. */
    readonly triggerProps?: ContextMenuTriggerPropsType | undefined;
    /** More Props for the menu. */
    readonly contentProps?:
        Omit<ContextMenuContentPropsType, "aria-label"> | undefined;
};

/**
 * Renders an area, and a menu where it is right-clicked.
 *
 * The Menu key and Shift+F10 open it too, while focus is on a control in the
 * area, and so does a finger that rests on it. The items are those of a
 * DropdownMenu. Nothing on the page shows that the menu is there, so its actions
 * need another place as well.
 *
 * @example
 * <ContextMenuModule
 *     label="File"
 *     items={<DropdownMenuItem onSelect={rename}>Rename</DropdownMenuItem>}
 * >
 *     <Button>report.pdf</Button>
 * </ContextMenuModule>
 * @see {@link ContextMenu} Composes the Parts by hand.
 * @see DropdownMenuModule, the same menu on a button.
 */
export function ContextMenuModule({
    label,
    links = [],
    hrefs = [],
    items,
    effects,
    triggerProps,
    contentProps,
    children,
}: ContextMenuModulePropsType): ReactElement {
    return (
        <ContextMenu>
            <ContextMenuTrigger {...triggerProps}>
                {children}
            </ContextMenuTrigger>
            <ContextMenuContent
                aria-label={label}
                effects={effects}
                {...contentProps}
            >
                {links.map((link, place) => (
                    <DropdownMenuItem
                        key={place}
                        href={hrefs[place] || undefined}
                    >
                        {link}
                    </DropdownMenuItem>
                ))}
                {items}
            </ContextMenuContent>
        </ContextMenu>
    );
}
