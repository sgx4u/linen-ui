/**
 * Calls back on a press outside its child, on Escape, or when focus moves
 * outside it, through the Dismiss Behavior.
 */

import { useLayoutEffect, useRef, useState } from "react";
import type { ReactElement, ReactNode } from "react";
import { createChangePipeline, dismiss } from "linen-ui";
import { layerStack, listenOnPage } from "linen-ui/react";
import { Slot } from "../../slot/react/slot.js";

/** The Props of a ClickAwayListener. */
export type ClickAwayListenerPropsType = {
    /**
     * Runs on a press outside the child, on Escape, or when focus moves to an
     * element outside it. Left out, the child goes away.
     */
    readonly onClickAway?: (() => void) | undefined;
    /**
     * The ref of the button that opens and closes the child. A press on it, and
     * focus that moves to it, do not call back, so the button closes the child
     * itself.
     */
    readonly opener?: { readonly current: Element | null };
    /**
     * The one element to listen around. It has to pass a `ref` on to its DOM
     * element; text and a fragment are drawn but not listened around.
     */
    readonly children?: ReactNode;
};

/**
 * Calls `onClickAway` when the user leaves its one child, and draws no
 * element of its own.
 *
 * It draws the child as it is, so the name and role are the child's. It
 * listens to the page for a press outside, Escape and focus moving outside,
 * and keeps listening after a call. Only the top layer of the page reacts, so
 * a listener around an open Dialog, or around another listener, stays quiet.
 * With no element as its child it never calls back.
 *
 * Draw it only while its child is open. It is the top layer for as long as it is
 * drawn, so one that stays inside a Dialog takes each Escape and each press that
 * would close the Dialog.
 *
 * Pass the button that opens and closes the child as `opener` when it is outside
 * the child. Without it, its press calls `onClickAway` first, and the button then
 * opens the child again.
 *
 * @example
 * {open && (
 *     <ClickAwayListener onClickAway={() => setOpen(false)}>
 *         <div>Filters</div>
 *     </ClickAwayListener>
 * )}
 */
export function ClickAwayListener({
    onClickAway,
    opener,
    children,
}: ClickAwayListenerPropsType): ReactElement | null {
    const [gone, setGone] = useState(false);
    // Kept in state, so a child that is replaced is bound in its turn.
    const [layer, setLayer] = useState<HTMLElement | null>(null);
    const [calls, setCalls] = useState(0);
    // Read through a ref, so a new inline callback does not take the
    // layer off the stack and put it back on top.
    const latest = useRef({ onClickAway, opener });
    useLayoutEffect(() => {
        latest.current = { onClickAway, opener };
    });

    // Dismiss lets go of the layer as it calls back. This holds its place, so a
    // Dialog that opens at that moment is on top of it.
    useLayoutEffect(() => {
        if (layer === null) return undefined;

        const place = {};
        layerStack.add(layer, place);

        return () => {
            layerStack.remove(layer, place);
        };
    }, [layer]);

    useLayoutEffect(() => {
        if (layer === null) return undefined;

        const bindings = dismiss({
            stack: layerStack,
            pipeline: createChangePipeline({ open: true }),
            layer,
            open: true,
            onDismiss() {
                // Dismiss is done after one call, so bind it again.
                setCalls((count) => count + 1);
                const { onClickAway: call } = latest.current;
                if (call === undefined) setGone(true);
                else call();
            },
        });
        const release = listenOnPage(
            bindings,
            () => latest.current.opener?.current,
        );

        return () => {
            release();
            bindings.stop();
        };
    }, [layer, calls]);

    if (gone) return null;

    return <Slot ref={setLayer}>{children}</Slot>;
}
