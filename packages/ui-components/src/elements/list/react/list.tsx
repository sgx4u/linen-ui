/**
 * The styled List. Markup and classes only.
 */

import {
    createElement,
    type ComponentPropsWithRef,
    type ReactElement,
    type Ref,
} from "react";
import { cn } from "linen-ui";
import {
    listClassName,
    type ListKindType,
    listProps,
} from "../core/list-definition.js";

/** The props of List: its kind, and those of an `ol` or a `ul` but `type`. */
export type ListPropsType = Omit<
    ComponentPropsWithRef<"ol">,
    "ref" | "type"
> & {
    /**
     * `ul` for a bulleted list, `ol` for a numbered one.
     *
     * @defaultValue `"ul"`
     */
    readonly as?: ListKindType | undefined;
    /** The list element. */
    readonly ref?: Ref<HTMLElement> | undefined;
};

/**
 * Renders a bulleted list (`ul`) or a numbered one (`ol`).
 *
 * Put `ListItem`s inside it. In a Page document a List Node holds
 * ListItem Nodes. The list has no accessible name of its own, and with no
 * children it is empty. A class gives another marker, such as
 * `list-[lower-alpha]` for letters.
 *
 * @example
 * <List as="ol">
 *     <ListItem>First</ListItem>
 * </List>
 * @see {@link ListItem} One entry of the list.
 */
export function List({
    as: kind = listProps.as.default,
    className,
    ...props
}: ListPropsType): ReactElement {
    return createElement(kind, {
        "data-slot": "list",
        ...props,
        className: cn(listClassName(kind), className),
    });
}
