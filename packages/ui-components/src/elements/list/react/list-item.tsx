/**
 * The styled ListItem. Markup and classes only.
 */

import type { ComponentPropsWithRef, ReactElement } from "react";
import { cn } from "linen-ui";
import {
    listItemClassName,
    listItemProps,
} from "../core/list-item-definition.js";
import { type TextColorType } from "../../text/core/text-definition.js";
import { textBefore } from "linen-ui/react";

/** The props of ListItem: its words and color, and every one of an `li`. */
export type ListItemPropsType = Omit<ComponentPropsWithRef<"li">, "color"> & {
    /** The words of the entry, before its children. */
    readonly text?: string | undefined;
    /**
     * The color of the words: `primary`, `secondary`, `success`, `warn`, `danger`
     * or `muted`. With `default` it is that of what is around them.
     * @defaultValue `"default"`
     */
    readonly color?: TextColorType | undefined;
};

/**
 * Renders one entry of a List in an `li` element.
 *
 * Its content is `text`, then the children. With neither, the
 * entry is empty.
 *
 * @example
 * <ListItem text="First" />
 * @see {@link List} The list that holds the entries.
 */
export function ListItem({
    text,
    color = listItemProps.color.default,
    className,
    children,
    ...props
}: ListItemPropsType): ReactElement {
    return (
        <li
            data-slot="list-item"
            {...props}
            className={cn(listItemClassName(color), className)}
        >
            {textBefore(text, children)}
        </li>
    );
}
