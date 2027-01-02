/**
 * Portal draws its children in another element.
 */

import { useSyncExternalStore, type ReactNode, type ReactPortal } from "react";
import { createPortal } from "react-dom";
import { directionProviderClassName } from "../../direction-provider/core/direction-provider-definition.js";
import { useDirection } from "../../direction-provider/react/direction-provider.js";

/** The props of Portal. */
export type PortalPropsType = {
    /**
     * The element the children are drawn in.
     *
     * @defaultValue `document.body`
     */
    readonly container?: HTMLElement;
    /** What is drawn in the container. */
    readonly children?: ReactNode;
};

/**
 * Subscribes to nothing, so `useSyncExternalStore` is used only for its
 * separate server and client values.
 */
function neverChanges(): () => void {
    return () => undefined;
}

/**
 * Renders the children in `container`, or in the body of the page.
 *
 * It adds no element, role or name of its own, except in a `DirectionProvider`:
 * there a box without a size carries the direction. The server renders
 * nothing, and neither does the first render of a page that came from the
 * server. The body is behind an open modal Dialog and takes no press there, so
 * in one give a `container` inside it.
 *
 * @example
 * <Portal>
 *     <p>Drawn at the end of the body</p>
 * </Portal>
 */
export function Portal({
    container,
    children,
}: PortalPropsType): ReactPortal | null {
    const target = useSyncExternalStore(
        neverChanges,
        () => container ?? document.body,
        () => null,
    );

    const direction = useDirection();

    return (
        target &&
        createPortal(
            direction === undefined ? (
                children
            ) : (
                <div dir={direction} className={directionProviderClassName()}>
                    {children}
                </div>
            ),
            target,
        )
    );
}
