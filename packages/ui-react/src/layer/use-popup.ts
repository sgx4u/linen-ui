/**
 * What every small layer beside a control needs: the native `popover`, its
 * place, how it closes and where focus goes. Popover, Select and the menus are
 * drawn on it.
 */

import { useLayoutEffect, useRef, useState } from "react";
import { createChangePipeline, dismiss, followAnchor } from "@linen-ui/core";
import type { LayerPositionType } from "@linen-ui/core";
import { focusedElement, layerStack, listenOnPage } from "./layers.js";
import { lockScroll } from "./scroll-lock.js";
import { usePressPoint } from "./use-press-point.js";

/** What `usePopup` needs to show one layer. */
export type PopupInputType = LayerPositionType & {
    /** Whether the layer is shown. */
    readonly open: boolean;
    /** The element the layer is beside, or `null` before it is drawn. */
    readonly anchor: Element | null;
    /**
     * The bar the anchor is in. A layer above or below keeps its `gap` from the
     * bar, so all the layers of a bar are as far from it.
     *
     * @defaultValue `anchor`
     */
    readonly bar?: Element | null | undefined;
    /**
     * Asks the parent to close the layer, on Escape, a press outside, or focus
     * leaving it. Without it the layer does not close by itself, as for a hint
     * or a menu inside another.
     */
    readonly onClose?: (() => void) | undefined;
    /**
     * Whether Escape asks to close it.
     *
     * @defaultValue `true`
     */
    readonly closeOnEscape?: boolean | undefined;
    /**
     * Whether a press outside, or focus that leaves it, asks to close it.
     *
     * @defaultValue `true`
     */
    readonly closeOnClickOutside?: boolean | undefined;
    /**
     * Whether the page, and the boxes around the anchor that scroll, stay still
     * while it is shown.
     *
     * @defaultValue `false`
     */
    readonly locksScroll?: boolean | undefined;
    /**
     * The control that opens and closes the layer. A press on it or on its
     * `label` does not count as outside, and it gets focus back.
     *
     * @defaultValue `anchor`
     */
    readonly opener?: HTMLElement | null | undefined;
    /**
     * Runs once the layer is shown and in its place, to move focus into it. With
     * none, focus stays where it is.
     */
    readonly onShow?: ((layer: HTMLElement) => void) | undefined;
};

/** What does something of its own on a click, or passes it on to one that does. */
const takesClick = "button, input, select, textarea, a[href], label, summary";

/**
 * Keeps a click in a layer from being one on what is around it, such as a label,
 * which would click the opener in the label too.
 */
function keepClickInside(click: MouseEvent): void {
    const taker = (click.target as Element).closest(takesClick);
    if (taker?.contains(click.currentTarget as Element) !== true) return;

    // Only on the window, because the handlers of the page read whether a click
    // is prevented. It is another click when the page stopped this one.
    const stop = (event: MouseEvent): void => {
        if (event === click) event.preventDefault();
    };
    addEventListener("click", stop);
    setTimeout(() => {
        removeEventListener("click", stop);
    });
}

/** Gives the control that opens and closes the layer. */
function openerOf({
    anchor,
    opener = anchor as HTMLElement | null,
}: PopupInputType): HTMLElement | null {
    return opener;
}

/** What `usePopup` gives to the element of the layer. */
export type PopupType = {
    /**
     * Whether to draw the layer. It stays true while the layer fades out.
     */
    readonly mounted: boolean;
    /** The attributes of the layer, its `ref` included. */
    readonly props: {
        /** Makes the element a native popover that closes only when told to. */
        readonly popover: "manual";
        /** `closed` while the layer fades out. */
        readonly "data-state": "open" | "closed";
        /** Takes the element. */
        readonly ref: (node: HTMLElement | null) => void;
    };
    /** The element of the layer, or `null` while it is not drawn. */
    readonly layer: HTMLElement | null;
};

/**
 * Shows a layer above the page beside its anchor, and closes it.
 *
 * The layer is a native `popover`, so it is above everything, a modal Dialog
 * included, wherever it is drawn. It has to be `position: fixed` and follows the
 * anchor. Only the top layer of the page closes on Escape or a press outside.
 * When it closes and focus is inside, focus returns to the control that opened
 * it. It is drawn only while it is shown. When its own element moves in the
 * page, as in a row of a sorted list, it stays shown and keeps the focus. One
 * that was opened in an open modal Dialog, and has the focus, closes when it moves
 * together with that Dialog.
 * Inside a `label` or a link, a click in the layer does not activate it, unless
 * a handler stops the click, and a label, a link or a control in the layer works
 * as anywhere.
 *
 * With the class `origin-(--origin)` a layer that changes its `scale` grows out
 * of the point of the anchor that was pressed, and back into it. For the keys, or
 * a layer that opens by itself, the point is the middle of the anchor.
 *
 * @example
 * const [button, setButton] = useState<HTMLElement | null>(null);
 * const popup = usePopup({
 *     open,
 *     anchor: button,
 *     onClose: () => setOpen(false),
 * });
 *
 * return popup.mounted ? <div {...popup.props}>Filters</div> : null;
 *
 * @see {@link layerStack} The layers of the page that close one by one.
 */
export function usePopup(input: PopupInputType): PopupType {
    const { open, anchor, bar, side, align, gap, locksScroll = false } = input;
    const closes = input.onClose !== undefined;
    const [layer, setLayer] = useState<HTMLElement | null>(null);
    const [leaving, setLeaving] = useState(false);
    const [requests, setRequests] = useState(0);
    if (open && !leaving) setLeaving(true);

    // Read through a ref, so a new callback does not show the layer again.
    const latest = useRef(input);
    useLayoutEffect(() => {
        latest.current = input;
    });

    const pressed = usePressPoint(anchor);

    // Before the effect that shows the layer, so Dismiss is let go of first and
    // does not take the focus that a close returns for the user leaving.
    useLayoutEffect(() => {
        if (!open || !layer || !closes) return undefined;

        const bindings = dismiss({
            stack: layerStack,
            pipeline: createChangePipeline({ open: true }),
            layer,
            open: true,
            onDismiss() {
                // Dismiss is done after one call. This binds it again for a
                // parent that keeps the layer open.
                setRequests((count) => count + 1);
                latest.current.onClose?.();
            },
        });
        const release = listenOnPage(
            bindings,
            () => openerOf(latest.current),
            // Of the keys, Dismiss closes only on Escape.
            (type) =>
                latest.current[
                    type === "keydown" ? "closeOnEscape" : "closeOnClickOutside"
                ] !== false,
        );

        return () => {
            release();
            bindings.stop();
        };
    }, [closes, layer, open, requests]);

    useLayoutEffect(() => {
        if (!locksScroll || !open || !layer) return undefined;

        return lockScroll(layer.ownerDocument, anchor);
    }, [anchor, layer, locksScroll, open]);

    useLayoutEffect(() => {
        if (!open || !layer) return undefined;

        const before = focusedElement();
        layer.showPopover();
        // It leaves the page with the layer, and adding it again does nothing.
        layer.addEventListener("click", keepClickInside);
        // After the effect that places the layer, so focus does not scroll there.
        queueMicrotask(() => {
            if (layer.matches(":popover-open")) latest.current.onShow?.(layer);
        });
        let focused: HTMLElement | undefined;
        // A layer that the browser hides loses the focus.
        layer.addEventListener("focusin", () => {
            focused = focusedElement();
        });
        // The browser hides a popover that moves in the page, as with its row.
        const moves = new MutationObserver(() => {
            if (!layer.isConnected || layer.matches(":popover-open")) return;

            layer.showPopover();
            // `followAnchor` places it again on a scroll.
            layer.dispatchEvent(new Event("scroll"));
            if (focusedElement() === document.body) {
                focused?.focus({ preventScroll: true });
            }
        });
        moves.observe(document, { childList: true, subtree: true });

        return () => {
            moves.disconnect();
            pressed.current = undefined;
            const hadFocus = layer.contains(document.activeElement);
            if (layer.isConnected) layer.hidePopover();
            if (hadFocus) {
                (openerOf(latest.current) ?? before).focus({
                    preventScroll: true,
                });
            }
            // The layer leaves the page when it has faded out.
            void Promise.allSettled(
                layer.getAnimations().map(({ finished }) => finished),
            ).then(() => {
                setLeaving(false);
            });
        };
    }, [layer, open, pressed]);

    useLayoutEffect(() => {
        if (!open || !layer || anchor === null) return undefined;

        return followAnchor({
            anchor,
            layer,
            bar,
            side,
            align,
            gap,
            pressed: pressed.current,
        });
    }, [align, anchor, bar, gap, layer, open, pressed, side]);

    return {
        mounted: open || leaving,
        props: {
            popover: "manual",
            "data-state": open ? "open" : "closed",
            ref: setLayer,
        },
        layer,
    };
}
