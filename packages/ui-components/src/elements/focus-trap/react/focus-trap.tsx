/**
 * Keeps focus inside its element while `active`, through the Focus trap
 * Behavior.
 */

import {
    useImperativeHandle,
    useLayoutEffect,
    useRef,
    useState,
    type ComponentPropsWithRef,
    type ReactElement,
    type ReactNode,
} from "react";
import { focusTrap } from "linen-ui";
import { focusTrapProps } from "../core/focus-trap-definition.js";
import {
    focusedElement,
    layerStack,
    listenOnPage,
    lockScroll,
} from "linen-ui/react";

/** The Props of a FocusTrap: its own, and every one of a `div`. */
export type FocusTrapPropsType = ComponentPropsWithRef<"div"> & {
    /**
     * Whether focus is kept inside.
     * @defaultValue `true`
     */
    readonly active?: boolean;
    /** What focus is kept in. */
    readonly children?: ReactNode;
};

/**
 * Renders a `div` and keeps focus inside it while `active` is not false.
 *
 * As it starts, focus moves to the first control inside, unless it is inside
 * already, as on a child with `autoFocus`. The `div` has no role and no
 * accessible name. While it is active the page
 * behind does not scroll. When it stops, or leaves the page, focus returns to
 * where it was. Only the top trap of the page keeps Tab, so a trap inside
 * this one takes over while it is active. It holds the page also while it cannot
 * be seen, as inside a closed Dialog, so keep it active only while it shows. An
 * open modal Dialog needs none, because it keeps focus inside itself.
 *
 * @example
 * <FocusTrap active={open}>
 *     <button type="button">Close</button>
 * </FocusTrap>
 */
export function FocusTrap({
    active = focusTrapProps.active.default,
    ref: appRef,
    ...props
}: FocusTrapPropsType): ReactElement {
    const ref = useRef<HTMLDivElement>(null);
    useImperativeHandle(appRef, () => ref.current as HTMLDivElement, []);
    const trapped = useRef(false);
    const initial = useRef<HTMLElement>(null);
    // Read while rendering: a child with `autoFocus` takes focus before the
    // effect below runs.
    const [start, setStart] = useState<{
        readonly active: boolean;
        readonly opener: HTMLElement | null;
    }>({ active: false, opener: null });
    if (start.active !== active) {
        const inBrowser = typeof document !== "undefined";
        setStart({ active, opener: inBrowser ? focusedElement() : null });
    }

    useLayoutEffect(() => {
        if (!active) return undefined;

        const layer = ref.current as HTMLDivElement;
        // The effect runs only in a browser, where rendering read an element.
        const opener = start.opener as HTMLElement;
        const bindings = focusTrap({
            stack: layerStack,
            layer,
            opener,
            open: true,
            // Focus that is inside already stays where it is. StrictMode runs
            // this twice, and focus has left by the second time.
            initial: (initial.current ??= focusedElement()),
        });
        const release = listenOnPage(bindings);
        const unlock = lockScroll(layer.ownerDocument);
        trapped.current = true;

        return () => {
            trapped.current = false;
            unlock();
            release();
            bindings.stop();
            // `stop()` has already returned focus. When the layer stays in
            // the page, React puts focus back on the element it had before
            // the commit, which is inside the layer. Once the commit is
            // done, send it on again, but only from inside this layer and
            // only if it is not trapped again (StrictMode), so a layer that
            // took focus in the meantime keeps it.
            queueMicrotask(() => {
                if (trapped.current) return;
                initial.current = null;
                const focused = document.activeElement;
                // A trap inside this one that leaves with it returns focus to
                // an element that leaves too, which ends at the page.
                const lost = !layer.isConnected && focused === document.body;
                if (lost || layer.contains(focused)) opener.focus();
            });
        };
    }, [active, start.opener]);

    return <div data-slot="focus-trap" {...props} ref={ref} />;
}
