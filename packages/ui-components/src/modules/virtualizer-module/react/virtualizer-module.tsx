/**
 * The module of the Virtualizer: its items, from its children. A Virtualizer
 * Node in a Page document renders through it.
 */

import { Children, type ReactElement, type ReactNode } from "react";
import { virtualizerProps } from "../../../elements/virtualizer/core/virtualizer-definition.js";
import {
    Virtualizer,
    type VirtualizerPropsType,
} from "../../../elements/virtualizer/react/virtualizer.js";

/** The Props of a `VirtualizerModule`: those of a `Virtualizer`, with its items as children. */
export type VirtualizerModulePropsType = Omit<
    VirtualizerPropsType,
    "count" | "children"
> & {
    /**
     * The height of the box that scrolls, in pixels.
     * @defaultValue `320`
     */
    readonly height?: number | undefined;
    /** The items, each as high as `itemSize`. */
    readonly children?: ReactNode;
};

/**
 * Renders the children that are near the view, in a box that scrolls.
 *
 * @example
 * <VirtualizerModule itemSize={40}>
 *     {names.map((name) => <p key={name}>{name}</p>)}
 * </VirtualizerModule>
 * @see {@link Virtualizer} Draws an item only when it is needed.
 */
export function VirtualizerModule({
    height = virtualizerProps.height.default,
    children,
    style,
    ...props
}: VirtualizerModulePropsType): ReactElement {
    const items = Children.toArray(children);

    return (
        <Virtualizer
            {...props}
            count={items.length}
            style={{ height, ...style }}
        >
            {(index) => items[index]}
        </Virtualizer>
    );
}
