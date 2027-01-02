/**
 * Dismiss closes the top layer on Escape, an outside press, or focus
 * landing outside that layer. A layer underneath does not react until
 * it is top. Attach the listeners to `document`: an outside press does
 * not happen on the layer itself. A closing control asks for the same
 * close through `requestDismiss`.
 */

import type { ChangePipelineType, OriginType } from "./change-pipeline.js";
import {
    defineBehavior,
    type BehaviorType,
    type ConnectedBindingsType,
} from "./define-behavior.js";
import { rethrowLater } from "./errors.js";
import {
    isComposingKey,
    isPreventedByPage,
    preventAsBehavior,
} from "./events.js";
import {
    composedContains,
    deepActiveElement,
    isShadowRoot,
} from "./focusable.js";
import type { LayerStackType } from "./layer-stack.js";

/** What Dismiss needs to bind one layer. */
export type DismissInputType = {
    /** The open layers, shared with the other layers and Focus trap. */
    readonly stack: LayerStackType;
    /**
     * Records the Change of `open` to false. A close is a Change only while its
     * `open` is true, so commit true when the layer opens again.
     */
    readonly pipeline: ChangePipelineType;
    /** The element that closes. */
    readonly layer: HTMLElement;
    /** Whether the layer is open. False lets go of it. */
    readonly open: boolean;
    /** Called after a close Change that is applied. */
    readonly onDismiss: () => void;
    /**
     * The Origin of the Change.
     *
     * @defaultValue `"user"`
     */
    readonly origin?: OriginType;
};

/**
 * Closes the top layer on Escape, an outside press, or focus leaving it.
 *
 * On the server the result has no listeners,
 * and the stack is left unchanged. `stop` lets go of the layer in the
 * stack, so a layer unmounted while open does not hold back the layer
 * beneath it. Dismiss and Focus trap may hold one layer, in either
 * order; the layer leaves the stack when both have let go. Only the
 * newest binding of a layer can let go of it, so an older `stop` never
 * undoes a newer binding.
 *
 * One event closes at most one layer, whatever the order of the bindings'
 * listeners, and none when it opened one. A cancelled Change on the top layer
 * keeps the layer beneath open too. An opener inside a shadow root opens on
 * `click` and not on `pointerdown`: the browser does not tell the page which
 * event a listener in there is handling, so the press would count as outside.
 * Any other opener that opens on `pointerdown` or `mousedown` prevents that
 * event: the browser would move focus to the opener next, out of a layer that
 * has taken it, which closes the layer.
 *
 * An `onDismiss` that throws does not stop Dismiss: the error is rethrown
 * on a microtask, so the page still reports it.
 *
 * A press on the opener is outside the layer too. A button that closes the
 * layer it opened would close it by the press and open it again by the click,
 * so do not pass on a `pointerdown` on that button, or a `focusout` that goes
 * to it. Of a layer in a shadow root Dismiss hears `focusout` itself, so there
 * that button must not take focus: prevent its `mousedown`.
 *
 * When the app closes a layer that also has a Focus trap, it stops Dismiss
 * first. The trap gives focus back to the opener as it stops, and Dismiss
 * would take that for the person leaving the layer and call `onDismiss`.
 *
 * @example
 * const bindings = dismiss({
 *     stack: createLayerStack(),
 *     pipeline: createChangePipeline({ open: true }),
 *     layer,
 *     open: true,
 *     onDismiss: () => layer.remove(),
 * });
 * for (const [type, listener] of Object.entries(bindings.listeners)) {
 *     document.addEventListener(type, listener);
 * }
 * @see {@link requestDismiss} Asks for the same close from a control.
 * @see {@link focusTrap} Keeps focus inside the same layer.
 * @see {@link createLayerStack} Makes the stack.
 */
export const dismiss: BehaviorType<DismissInputType> =
    /* @__PURE__ */ defineBehavior(
        /** Holds an open layer in the stack, or lets go of a closed one. */
        (
            input: DismissInputType & { readonly server: boolean },
        ): ConnectedBindingsType => {
            if (!input.open) {
                releaseLayer(input);
                return { attributes: {}, listeners: {} };
            }

            if (input.server) return { attributes: {}, listeners: {} };

            const before = heldLayers.get(input.layer);
            // Binding again a layer that is already held, as a new
            // render does, is not a layer that opens.
            if (before === undefined) {
                // The press that opens the layer goes on to the document.
                const opening = input.layer.ownerDocument.defaultView?.event;
                forgetRecentClose(input.stack, opening);
                if (opening) claimEvent(input.stack, opening);
            }
            before?.unlisten();

            const listeners = dismissListeners(input);
            const { focusout } = listeners as { focusout: EventListener };
            // Focus that moves inside one shadow root is not heard at
            // the document, so the root of the layer is listened to too.
            const root = input.layer.getRootNode();
            const shadow = isShadowRoot(root);
            if (shadow) root.addEventListener("focusout", focusout);

            const binding: HeldLayerType = {
                input,
                timer: before?.timer,
                /** Takes the listener off the shadow root, if it has one. */
                unlisten(): void {
                    if (shadow) root.removeEventListener("focusout", focusout);
                },
            };
            heldLayers.set(input.layer, binding);
            input.stack.add(input.layer, dismissOwner);

            return {
                attributes: {},
                listeners,
                /** Lets go of the layer, unless it was bound again. */
                stop(): void {
                    // A newer binding of the layer owns the entry now.
                    if (heldLayers.get(input.layer) !== binding) return;

                    releaseLayer(input);
                },
            };
        },
    );

/** What Dismiss holds on a layer in a stack, next to Focus trap. */
const dismissOwner = {};

/** What Dismiss keeps for a layer while it holds it open. */
type HeldLayerType = {
    /** The input of the newest binding of the layer. */
    readonly input: DismissInputType;
    /** Takes the `focusout` listener off the layer's shadow root. */
    unlisten(): void;
    /** The pending look at where focus landed. */
    timer: ReturnType<typeof setTimeout> | undefined;
};

/** The layers Dismiss holds open. */
const heldLayers = new WeakMap<HTMLElement, HeldLayerType>();

/**
 * Lets go of a layer in the stack, and forgets its timer and the listener on
 * its shadow root.
 */
function releaseLayer({ stack, layer }: DismissRequestType): void {
    stack.remove(layer, dismissOwner);
    const binding = heldLayers.get(layer);
    if (binding === undefined) return;

    clearTimeout(binding.timer);
    binding.unlisten();
    heldLayers.delete(layer);
}

/** What a close request needs: the layer and where its Change goes. */
export type DismissRequestType = Pick<
    DismissInputType,
    "stack" | "pipeline" | "layer" | "onDismiss" | "origin"
>;

/**
 * Asks Dismiss to close a layer, as a closing button does.
 *
 * It follows the rules of Escape: only the top layer closes, the `open`
 * Change carries the Origin (`user` when none is given), and a cancelled
 * Change keeps the layer open. A layer that is not in the stack, as on the
 * server, is left alone. An `onDismiss` that throws is rethrown on a
 * microtask.
 *
 * @example
 * closeButton.addEventListener("click", () => {
 *     requestDismiss({
 *         stack,
 *         pipeline,
 *         layer,
 *         onDismiss: () => layer.remove(),
 *     });
 * });
 * @see {@link dismiss} Binds the layer that is asked to close.
 */
export function requestDismiss(input: DismissRequestType): void {
    if (!input.stack.isTop(input.layer)) return;

    commitClose(input);
}

/**
 * The events a stack's Dismiss bindings have acted on. One event closes
 * at most one layer, whichever binding hears it first: a layer that
 * closes leaves the stack at once, so the one beneath would be top for
 * the next listener of the same event.
 */
const handledEvents = new WeakMap<LayerStackType, WeakSet<Event>>();

/** True the first time a stack's binding claims the event. */
function claimEvent(stack: LayerStackType, event: Event): boolean {
    let seen = handledEvents.get(stack);
    if (seen === undefined) {
        seen = new WeakSet();
        handledEvents.set(stack, seen);
    }
    if (seen.has(event)) return false;

    seen.add(event);

    return true;
}

/**
 * The stacks that have just closed a layer, or asked to and been refused,
 * and the event that did it (`null` when no event did, as for
 * `requestDismiss`). Focus that moves afterwards because of that close,
 * such as the app removing or hiding the focused layer, does not close
 * another layer of the stack, unless it lands in an iframe. It is forgotten
 * at the next `pointerdown` or `keydown` of another event, which is real
 * user input, and when a layer that Dismiss does not hold is next bound open
 * on the stack. A layer bound during the very event that closed it, as React
 * does after an update, keeps it: the browser moves the focus only after that
 * event.
 */
const recentCloses = new WeakMap<LayerStackType, Event | null>();

/** Forgets the recent close, unless this very event made it. */
function forgetRecentClose(
    stack: LayerStackType,
    event: Event | undefined,
): void {
    if (recentCloses.get(stack) !== event) recentCloses.delete(stack);
}

/**
 * The layers whose last input was a press inside them. A press on text gives the
 * focus to the nearest element around it that takes focus, which may be around
 * the layer too: the person has not left the layer.
 */
const pressedInside = new WeakSet<HTMLElement>();

/** Whether `element` took focus because of a press inside `layer`. */
function tookPressFocus(layer: HTMLElement, element: Element): boolean {
    return pressedInside.has(layer) && composedContains(element, layer);
}

/** Makes the document listeners of one open layer. */
function dismissListeners(
    input: DismissInputType,
): Readonly<Record<string, (event: Event) => void>> {
    return {
        /** Closes the top layer on Escape. */
        keydown(event: Event): void {
            forgetRecentClose(input.stack, event);
            pressedInside.delete(input.layer);
            const press = event as KeyboardEvent;
            if (press.key !== "Escape") return;
            // A widget inside the layer that used the key prevented it.
            if (isComposingKey(press) || isPreventedByPage(event)) return;
            if (!input.stack.isTop(input.layer)) return;
            if (!claimEvent(input.stack, event)) return;

            // A held key closes one layer. Its repeats are prevented too, or the
            // browser would close a native `dialog` that stays open.
            preventAsBehavior(event);
            if (!press.repeat) commitClose(input, event);
        },
        /** Closes the top layer on a press outside it. */
        pointerdown(event: Event): void {
            forgetRecentClose(input.stack, event);
            if (event.composedPath().includes(input.layer)) {
                pressedInside.add(input.layer);
                return;
            }
            pressedInside.delete(input.layer);
            if (!input.stack.isTop(input.layer)) return;
            if (!claimEvent(input.stack, event)) return;

            // Beside a layer with a Focus trap the page takes no press, so the
            // press must not take the focus either: not from the layer when it
            // stays open, and not from the opener when it closes.
            if (input.layer.hasAttribute("data-scroll-lock")) {
                event.preventDefault();
                if ((event as PointerEvent).pointerType === "touch") {
                    swallowTapClick(input.layer.ownerDocument);
                }
            }
            commitClose(input, event);
        },
        /** Closes the top layer when focus goes to an element outside it. */
        focusout(event: Event): void {
            if (!input.stack.isTop(input.layer)) return;

            const next = (event as FocusEvent).relatedTarget as Element | null;
            if (next) {
                if (recentCloses.has(input.stack)) return;
                if (composedContains(input.layer, next)) return;

                // A shadow host around the layer stands in for whatever
                // took focus inside it, which may be the layer.
                if (!next.shadowRoot || !composedContains(next, input.layer)) {
                    if (!tookPressFocus(input.layer, next)) {
                        commitClose(input, event);
                    }
                    return;
                }
            }

            checkFocusLater(input.layer);
        },
    };
}

/**
 * Takes the click of a tap whose press asked a layer to close. A mouse click
 * goes to what was under the press, but that of a tap goes to what is there
 * when it ends: the page the closed layer has uncovered. A tap that became a
 * scroll or a long press has no click, so the next press ends the wait. A click
 * by a key or a script has the `detail` 0 and is left alone.
 */
function swallowTapClick(page: Document): void {
    const waiting = new AbortController();
    const options = { capture: true, signal: waiting.signal };

    page.addEventListener("pointerdown", () => waiting.abort(), options);
    page.addEventListener(
        "click",
        (event) => {
            if (event.detail === 0) return;

            waiting.abort();
            event.preventDefault();
            event.stopImmediatePropagation();
        },
        options,
    );
}

/**
 * Looks at where focus landed once the browser has moved it, for a
 * `focusout` that does not say: focus went into an iframe, into the
 * shadow tree around the layer, or nowhere. The layer closes when
 * focus is on an element outside it. Focus that is nowhere closes
 * nothing: the focused control was removed, disabled or hidden, the
 * press was on text that takes no focus, or the window lost focus, and
 * a press outside the layer has closed it already.
 */
function checkFocusLater(layer: HTMLElement): void {
    const binding = heldLayers.get(layer);
    if (binding === undefined) return;

    clearTimeout(binding.timer);
    binding.timer = setTimeout(() => {
        // Letting go clears the timer, so the layer is still held: by
        // this binding, or by a newer one after a new render.
        const { input } = heldLayers.get(layer) as HeldLayerType;
        if (!input.stack.isTop(layer)) return;

        const page = layer.ownerDocument;
        if (!page.hasFocus()) return;

        const active = deepActiveElement(page);
        if (active === null || active === page.body) return;
        // A press in an iframe is new input that this document does not hear.
        if (recentCloses.has(input.stack) && active.localName !== "iframe") {
            return;
        }
        if (composedContains(layer, active)) return;
        if (tookPressFocus(layer, active)) return;

        commitClose(input);
    });
}

/**
 * Commits `open` false and, when applied, lets go of the layer and calls
 * `onDismiss`. The close is kept as recent even when it is cancelled.
 */
function commitClose(input: DismissRequestType, event?: Event): void {
    recentCloses.set(input.stack, event ?? null);
    const origin = input.origin ?? "user";

    const change = input.pipeline.commit({
        name: "open",
        value: false,
        origin,
    });
    if (change === undefined || change.cancelled) return;

    releaseLayer(input);

    try {
        input.onDismiss();
    } catch (error) {
        rethrowLater(error);
    }
}
