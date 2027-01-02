/**
 * What every layer on the page shares: one stack, so only the top layer
 * reacts to Escape and to a press outside, and the wiring of a layer's
 * Behaviors.
 */

import { createLayerStack } from "@linen-ui/core";
import type { LayerStackType, PartBindingsType } from "@linen-ui/core";

/**
 * The one layer stack of the page, so only the top layer reacts to Escape
 * and to a press outside, and a nested layer stays above the layer around
 * it.
 */
export const layerStack: LayerStackType = /* @__PURE__ */ createLayerStack();

/**
 * Adds the listeners of `bindings` to the document, each under its event
 * type, and returns how to remove them.
 *
 * The attributes of `bindings` are not applied, and `stop` is not called.
 * `opener` gives the button that opens and closes the layer, read at each
 * event. A press on it or on a `label` of it, and focus that moves to it, are not
 * passed on: the press would close the layer, and the click that follows, which
 * a label sends on to its button, would open it again. The document is that of
 * the page itself, so a layer drawn into an iframe is not heard. `hears` tells
 * for each event, by its type, whether to pass it on.
 *
 * @decision An `opener` inside a shadow root is not told apart, so a press on it
 * is passed on. The listeners are on the document, which sees only the host of
 * that root, and the Components draw their layers and openers in the page.
 * @example
 * const release = listenOnPage(bindings);
 * // When the layer closes:
 * release();
 * bindings.stop();
 *
 * @see {@link layerStack}
 */
export function listenOnPage(
    bindings: PartBindingsType,
    opener?: () => Element | null | undefined,
    hears?: (type: string) => boolean,
): () => void {
    const listening = new AbortController();

    for (const [type, listener] of Object.entries(bindings.listeners)) {
        document.addEventListener(
            type,
            (event) => {
                const target =
                    type === "pointerdown"
                        ? event.target
                        : type === "focusout"
                          ? (event as FocusEvent).relatedTarget
                          : null;
                const button = opener?.() as HTMLButtonElement | null;
                // Only a control has labels.
                const isOnOpener = [button, ...(button?.labels ?? [])].some(
                    (one) => one?.contains(target as Node | null),
                );
                if (!isOnOpener && hears?.(type) !== false) listener(event);
            },
            { signal: listening.signal },
        );
    }

    return () => {
        listening.abort();
    };
}

/**
 * Reads the element that has focus in the document.
 *
 * With nothing focused, or a focused element that is not an HTML element,
 * such as an SVG one, the body is returned. For focus inside a shadow root it is
 * the host of that root. It reads `document`, so call it in the browser only.
 *
 * @example
 * const opener = focusedElement();
 * // After the layer closes:
 * opener.focus();
 */
export function focusedElement(): HTMLElement {
    const focused = document.activeElement;

    return focused instanceof HTMLElement ? focused : document.body;
}
