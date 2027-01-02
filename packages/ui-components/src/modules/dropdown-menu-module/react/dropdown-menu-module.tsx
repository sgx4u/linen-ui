/**
 * The module of the DropdownMenu: its Parts, arranged from a list of actions. A
 * DropdownMenu Node in a Page document renders through it.
 */

import type { MenuEffectType } from "../../../elements/dropdown-menu/core/dropdown-menu-definition.js";
import { Fragment, type ReactElement, type ReactNode } from "react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
    type DropdownMenuContentPropsType,
    type DropdownMenuPropsType,
    type DropdownMenuTriggerPropsType,
} from "../../../elements/dropdown-menu/react/dropdown-menu.js";
import {
    DropdownMenuItem,
    type DropdownMenuItemPropsType,
} from "../../../elements/dropdown-menu/react/dropdown-menu-item.js";
import {
    DropdownMenuGroup,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    type DropdownMenuLabelPropsType,
    type DropdownMenuSeparatorPropsType,
} from "../../../elements/dropdown-menu/react/menu-items.js";

/**
 * One entry of a `DropdownMenuModule`: an action, the words above a group, or
 * the line between groups. Each takes the Props of its Part.
 */
export type DropdownMenuModuleItemType = {
    /** Tells the entry from the others. */
    readonly value: string;
} & (
    | (Omit<DropdownMenuItemPropsType, "children" | "label" | "content"> & {
          /** An action or a link, which needs no `type`. */
          readonly type?: "item" | undefined;
          /** What the item shows. */
          readonly content: ReactNode;
      })
    | (Omit<DropdownMenuLabelPropsType, "children" | "content"> & {
          /** The words above a group. */
          readonly type: "label";
          /** The words. */
          readonly content: ReactNode;
      })
    | (DropdownMenuSeparatorPropsType & {
          /** The line between two groups. */
          readonly type: "separator";
      })
);

/**
 * The Props of a `DropdownMenuModule`: those of a `DropdownMenu`, the words of
 * its button, and its entries.
 */
export type DropdownMenuModulePropsType = DropdownMenuPropsType & {
    /** The words of the button, which name the menu too. */
    readonly label: string;
    /** The entries, in order. `children` come after them. */
    readonly items?: readonly DropdownMenuModuleItemType[] | undefined;
    /**
     * What the menu does on top of growing out of the press. `stagger` lets
     * the items come in one after another.
     */
    readonly effects?: readonly MenuEffectType[] | undefined;
    /** More Props for the button. */
    readonly triggerProps?: DropdownMenuTriggerPropsType | undefined;
    /** More Props for the menu, such as its `align`. */
    readonly contentProps?: DropdownMenuContentPropsType | undefined;
};

/** Draws one entry with the Part of its `type`. */
function Entry(entry: DropdownMenuModuleItemType): ReactElement {
    if (entry.type === "separator") {
        const { type, value, ...props } = entry;

        return <DropdownMenuSeparator {...props} />;
    }
    if (entry.type === "label") {
        const { type, value, content, ...props } = entry;

        return <DropdownMenuLabel {...props}>{content}</DropdownMenuLabel>;
    }
    const { type, value, content, ...props } = entry;

    return <DropdownMenuItem {...props}>{content}</DropdownMenuItem>;
}

/** One item or more. */
type EntriesType = [
    DropdownMenuModuleItemType,
    ...(readonly DropdownMenuModuleItemType[]),
];

/** The items in runs: a label or a separator starts a new one. */
function groupsOf(
    items: readonly DropdownMenuModuleItemType[],
): readonly EntriesType[] {
    const groups: EntriesType[] = [];
    for (const item of items) {
        const last = groups.at(-1);
        const starts = item.type === "label" || item.type === "separator";
        if (last === undefined || starts) groups.push([item]);
        else last.push(item);
    }

    return groups;
}

/**
 * Renders a button and the menu it opens, from a list of entries.
 *
 * @example
 * <DropdownMenuModule
 *     label="Actions"
 *     items={[
 *         { value: "copy", content: "Copy", onSelect: copy },
 *         { value: "line", type: "separator" },
 *         { value: "docs", content: "Docs", href: "/docs" },
 *     ]}
 * />
 * @see {@link DropdownMenu} Composes the Parts by hand.
 */
export function DropdownMenuModule({
    label,
    items = [],
    effects,
    triggerProps,
    contentProps,
    children,
    ...root
}: DropdownMenuModulePropsType): ReactElement {
    return (
        <DropdownMenu {...root}>
            <DropdownMenuTrigger variant="outline" {...triggerProps}>
                {label}
            </DropdownMenuTrigger>
            <DropdownMenuContent effects={effects} {...contentProps}>
                {groupsOf(items).map((group) => {
                    const [first] = group;
                    const Group =
                        first.type === "label" ? DropdownMenuGroup : Fragment;

                    return (
                        <Group key={first.value}>
                            {group.map((item) => (
                                <Entry key={item.value} {...item} />
                            ))}
                        </Group>
                    );
                })}
                {children}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
