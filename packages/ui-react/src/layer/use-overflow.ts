/** Whether a box has more in it than it shows, so it can scroll. */

import { useLayoutEffect, useState } from "react";

/** What `useOverflow` gives. */
export type OverflowType = {
    /** The `ref` of the box. */
    readonly ref: (box: HTMLElement | null) => void;
    /** Whether the box can scroll. It is `false` until it is drawn. */
    readonly overflows: boolean;
};

/**
 * Tells whether a box can scroll, and tells again when the box, or one of its
 * children, gets another size, and when words or elements in it change. A Node of
 * a Page document in it counts as a child.
 *
 * A box that scrolls needs a tab stop, because Safari gives it none, and so its
 * end could not be reached with the keys. A box that does not scroll needs none.
 *
 * @example
 * const { ref, overflows } = useOverflow();
 *
 * return (
 *     <div ref={ref} tabIndex={overflows ? 0 : undefined}>
 *         {rows}
 *     </div>
 * );
 * @see {@link scrollInside} Shows an item of a box that scrolls.
 */
export function useOverflow(): OverflowType {
    const [box, setBox] = useState<HTMLElement | null>(null);
    const [overflows, setOverflows] = useState(false);

    useLayoutEffect(() => {
        if (box === null) return;

        // It runs once for each element it starts to watch.
        const sizes = new ResizeObserver(() => {
            // The sizes are rounded, so one pixel more is not yet too much.
            setOverflows(
                box.scrollWidth - box.clientWidth > 1 ||
                    box.scrollHeight - box.clientHeight > 1,
            );
        });
        // Bare words and a `span` have no size to watch. What is watched anew is
        // measured again, also when its size is the same. The element that
        // `renderPage` puts around a Node has no box, so what is in it is watched.
        const watch = (): void => {
            for (const part of [
                box,
                ...box.querySelectorAll(":scope > *, [data-ui-node] > *"),
            ]) {
                sizes.unobserve(part);
                sizes.observe(part);
            }
        };
        const changes = new MutationObserver(watch);
        watch();
        changes.observe(box, {
            childList: true,
            characterData: true,
            subtree: true,
        });

        return () => {
            sizes.disconnect();
            changes.disconnect();
        };
    }, [box]);

    return { ref: setBox, overflows };
}
