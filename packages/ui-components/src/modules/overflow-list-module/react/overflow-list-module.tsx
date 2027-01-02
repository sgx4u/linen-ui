/**
 * The module of the OverflowList: its items, from its children. An OverflowList
 * Node in a Page document renders through it.
 */

import {
    Children,
    isValidElement,
    type ReactElement,
    type ReactNode,
} from "react";
import {
    OverflowList,
    type OverflowListPropsType,
} from "../../../elements/overflow-list/react/overflow-list.js";

/** The Props of an `OverflowListModule`: those of an `OverflowList`, with its items as children. */
export type OverflowListModulePropsType = Omit<
    OverflowListPropsType<ReactNode>,
    "items" | "renderItem" | "getKey" | "renderOverflow"
> & {
    /** The items, in order. */
    readonly children?: ReactNode;
};

/**
 * Renders its children in one line and puts those that do not fit behind a
 * count.
 *
 * @example
 * <OverflowListModule>
 *     <Badge>React</Badge>
 *     <Badge>Tailwind</Badge>
 * </OverflowListModule>
 * @see {@link OverflowList} Draws the items of a list of data.
 */
export function OverflowListModule({
    children,
    ...props
}: OverflowListModulePropsType): ReactElement {
    return (
        <OverflowList
            {...props}
            items={Children.toArray(children)}
            // By its own key an item stays when one before it leaves.
            getKey={(item, index) =>
                (isValidElement(item) ? item.key : null) ?? index
            }
            renderItem={(item) => item}
        />
    );
}
