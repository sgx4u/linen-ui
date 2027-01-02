/**
 * Focus trap keeps focus inside the top modal layer. Tab and Shift+Tab
 * wrap. On close, focus returns to the opener element itself, so the
 * opener can have moved in the page and still receive focus.
 *
 * The page behind the layer is marked `inert`. Scroll lock is an attribute
 * on the layer, for the caller's styles: the Behavior does not write page
 * styles. Attach the Tab listener to `document`.
 */

import {
    defineBehavior,
    type BehaviorType,
    type ConnectedBindingsType,
} from "./define-behavior.js";
import { isComposingKey } from "./events.js";
import {
    composedContains,
    deepActiveElement,
    findControls,
    isShadowRoot,
    isSameRadioGroup,
    findTabStops,
    controlsWithStopsSelector,
} from "./focusable.js";
import {
    stackedLayers,
    trapOwner,
    type LayerStackType,
} from "./layer-stack.js";

/** What Focus trap needs to bind one layer. */
export type FocusTrapInputType = {
    /** The open layers, shared with the other layers and Dismiss. */
    readonly stack: LayerStackType;
    /** The element focus stays inside. */
    readonly layer: HTMLElement;
    /** Takes focus back when the layer closes, if it is still in the page. */
    readonly opener: HTMLElement;
    /** Whether the layer is open. False closes the trap. */
    readonly open: boolean;
    /**
     * The element inside the layer to focus on open. When it is left out, is
     * outside the layer or takes no focus, the first Tab stop that is not only
     * a scroll box is focused, or the layer itself when it has none.
     */
    readonly initial?: HTMLElement;
};

/** The layer attributes this trap may set, and so restores. */
const trapAttributeNames = [
    "tabindex",
    "aria-modal",
    "data-scroll-lock",
] as const;

/** What one open layer holds: what it did to its own attributes. */
type OpenTrapType = {
    /** The open layer. */
    readonly layer: HTMLElement;
    /** The stack that orders the layer. */
    readonly stack: LayerStackType;
    /** The layer's own value of each attribute before this trap touched it. */
    readonly originals: ReadonlyMap<string, string | null>;
    /** The shadow roots around the layer when it was last in the page. */
    homes: readonly ShadowRoot[];
    /** Where focus returns when the layer closes. */
    readonly opener: HTMLElement;
    /** The opener of a layer around the `opener` that closed before this one. */
    outerOpener: HTMLElement | undefined;
};

/** The inert marks the library keeps in one document. */
type DocumentMarksType = {
    /** The elements this library made `inert`, and so the only ones it lifts. */
    readonly marked: Set<Element>;
    /** Works the marks out again when the watched page changes. */
    readonly observer: MutationObserver;
};

/**
 * The open layers, in the order they opened: binding one again keeps its
 * place. Created at load, filled only while a layer is open.
 */
const openTraps = new Map<HTMLElement, OpenTrapType>();

/** The marks per document. Holds a document only while it has open layers. */
const documentMarks = new Map<Document, DocumentMarksType>();

/**
 * Keeps focus inside the top modal layer, and returns it on close.
 *
 * On the server the result is attributes
 * only: nothing is focused and nothing is marked inert.
 *
 * Only the top open layer of a document is live, and everything beside
 * it and its ancestors is `inert`, across shadow roots. Whenever a layer
 * opens or closes, the marks of that document are worked out again from
 * the top layer, so layers can close in any order, and focus ends at the
 * opener of the outermost one that closed. What is added to the
 * page later is marked too, and so is what the page stops making `inert`. An
 * element the page made `inert` itself, before or while a layer is open, is
 * never lifted by the library. So a menu opened from the layer goes
 * inside it, or has a Focus trap of its own. Closing, or `stop`, returns
 * focus to the opener, but only for a layer that was open: a layer that
 * starts closed does not move focus. An opener that opens the layer on
 * `pointerdown` or `mousedown` prevents that event, or the browser moves focus
 * out of the layer again.
 *
 * Tab in a date or time field or in a player belongs to the browser, which
 * moves through the parts of it and then on. When that is the last stop of the
 * layer, Tab goes to the browser's own controls next, as in a native modal
 * `dialog`, because the page beside the layer is `inert`.
 *
 * @example
 * const bindings = focusTrap({
 *     stack: createLayerStack(),
 *     layer,
 *     opener,
 *     open: true,
 * });
 * for (const [type, listener] of Object.entries(bindings.listeners)) {
 *     document.addEventListener(type, listener);
 * }
 * // On close:
 * bindings.stop();
 * @see {@link dismiss} Closes the same layer.
 * @see {@link createLayerStack} Makes the stack.
 */
export const focusTrap: BehaviorType<FocusTrapInputType> =
    /* @__PURE__ */ defineBehavior(
        /** Engages an open layer, or closes the trap of a closed one. */
        (
            input: FocusTrapInputType & { readonly server: boolean },
        ): ConnectedBindingsType => {
            if (!input.open) {
                closeTrap(input);
                return { attributes: {}, listeners: {} };
            }

            const attributes = trapAttributes(input.layer);
            if (input.server) return { attributes, listeners: {} };

            const trap = openTrap(input, attributes);

            return {
                attributes,
                listeners: trapListeners(input),
                /** Closes the trap, unless the layer was bound again. */
                stop(): void {
                    if (openTraps.get(input.layer) !== trap) return;

                    closeTrap(input);
                },
            };
        },
    );

/**
 * True for a `dialog` element or a dialog role. `aria-modal` belongs on
 * these, not on a plain trap.
 */
function isDialogLayer(layer: HTMLElement | null | undefined): boolean {
    // A server render has no element yet.
    if (layer?.localName === "dialog") return true;

    const role = layer?.getAttribute?.("role");

    return role === "dialog" || role === "alertdialog";
}

/**
 * Gives the attributes of an open layer: focusable, scroll lock, and
 * `aria-modal` for a dialog.
 */
function trapAttributes(layer: HTMLElement): Readonly<Record<string, string>> {
    const attributes: Record<string, string> = {
        tabindex: "-1",
        "data-scroll-lock": "true",
    };

    if (isDialogLayer(layer)) attributes["aria-modal"] = "true";

    return attributes;
}

/**
 * Sets the layer's attributes, stacks it and works the marks out again.
 * Focus moves into the layer only when it was not open before and is on top.
 */
function openTrap(
    input: FocusTrapInputType,
    attributes: Readonly<Record<string, string>>,
): OpenTrapType {
    const previous = openTraps.get(input.layer);
    const originals = previous?.originals ?? readAttributes(input.layer);
    writeAttributes(input.layer, Object.entries(attributes));

    input.stack.add(input.layer, trapOwner);
    const trap: OpenTrapType = {
        layer: input.layer,
        stack: input.stack,
        originals,
        homes: previous?.homes ?? [],
        opener: input.opener,
        outerOpener: previous?.outerOpener,
    };
    openTraps.set(input.layer, trap);
    refreshInertMarks(input.layer.ownerDocument);
    // A layer around one that is open already, as React binds them, leaves the
    // focus in the inner one.
    const top = findTopLayer(openTrapsOf(input.layer.ownerDocument));
    if (previous === undefined && top === input.layer) focusInitial(input);

    return trap;
}

/** Reads the layer's own values, `null` for an attribute it lacks. */
function readAttributes(layer: HTMLElement): Map<string, string | null> {
    return new Map(
        trapAttributeNames.map((name) => [name, layer.getAttribute(name)]),
    );
}

/** Sets each attribute of the layer, removing those that are `null`. */
function writeAttributes(
    layer: HTMLElement,
    values: Iterable<readonly [string, string | null]>,
): void {
    for (const [name, value] of values) {
        if (value === null) layer.removeAttribute(name);
        else layer.setAttribute(name, value);
    }
}

/**
 * Lets go of the layer in the stack. Of an open layer it also restores the
 * attributes, works the marks out again and returns focus to the opener, which
 * takes none when it is no longer in the page.
 *
 * Under a layer that was opened from inside this one, the opener is `inert`
 * still, so it is handed on: that layer returns focus to it when it closes.
 */
function closeTrap({ stack, layer, opener }: FocusTrapInputType): void {
    stack.remove(layer, trapOwner);
    const trap = openTraps.get(layer);
    if (trap === undefined) return;

    writeAttributes(layer, trap.originals);
    openTraps.delete(layer);
    refreshInertMarks(layer.ownerDocument);

    const target = trap.outerOpener ?? opener;
    for (const other of openTraps.values()) {
        // A dialog that stops being modal names itself, to keep focus in it.
        if (
            !composedContains(layer, target) &&
            composedContains(layer, other.outerOpener ?? other.opener)
        ) {
            other.outerOpener = target;
        }
    }

    // The outer opener takes no focus while a layer around this one is open.
    opener.focus();
    trap.outerOpener?.focus();
}

/** The shadow roots around a node, from the nearest one outwards. */
function shadowRootsAround(node: Node): ShadowRoot[] {
    const roots: ShadowRoot[] = [];

    for (
        let root = node.getRootNode();
        isShadowRoot(root);
        root = root.host.getRootNode()
    ) {
        roots.push(root);
    }

    return roots;
}

/** The open layers whose own document is `document`, in the order they opened. */
function openTrapsOf(document: Document): OpenTrapType[] {
    return [...openTraps.values()].filter(
        (trap) => trap.layer.ownerDocument === document,
    );
}

/**
 * The top open layer of a document: the top-most one in its stack's
 * order, and of two stacks, the one that opened last. A layer that is
 * not in the page cannot be live there, so it never counts.
 */
function findTopLayer(open: readonly OpenTrapType[]): HTMLElement | undefined {
    /** The place of a layer in its stack, or when it opened. */
    const rank = (trap: OpenTrapType): number =>
        stackedLayers(trap.stack)?.indexOf(trap.layer) ?? open.indexOf(trap);
    const tops = new Map<LayerStackType, OpenTrapType>();

    for (const trap of open) {
        if (!trap.layer.isConnected) continue;

        const top = tops.get(trap.stack);
        if (top === undefined || rank(trap) > rank(top)) {
            tops.set(trap.stack, trap);
        }
    }

    return open.filter((trap) => tops.get(trap.stack) === trap).at(-1)?.layer;
}

/**
 * What must be inert while `layer` is the top layer: every sibling of the
 * layer and of each of its ancestors up to the body, in the flattened
 * tree. A node that is assigned to a slot goes on from that slot, so the
 * content of the shadow tree beside the slot is marked too, and a shadow
 * root goes on from its host.
 */
function findInertMarks(
    layer: HTMLElement,
    body: HTMLElement | null,
): {
    /** The elements to make `inert`. */
    wanted: Set<Element>;
    /** The parents to watch for added elements. */
    containers: ParentNode[];
} {
    const wanted = new Set<Element>();
    const containers: ParentNode[] = [];
    let current: Element = layer;

    for (;;) {
        const container = current.parentNode as ParentNode;
        if (container.nodeType === 9) break;

        for (const sibling of container.children) {
            if (sibling !== current) wanted.add(sibling);
        }
        containers.push(container);

        if (container === body) break;
        if (current.assignedSlot !== null) current = current.assignedSlot;
        else if (container.nodeType === 11) {
            current = (container as ShadowRoot).host;
        } else current = container as Element;
    }

    return { wanted, containers };
}

/**
 * Works the marks of one document out again from its top open layer.
 * `records` is what the observer saw. It never sees the marks set here, so an
 * `inert` it saw change is the page's own from then on.
 * While a layer is open but not in the page (it was taken out, or not put
 * in yet) nothing is live, the marks are lifted, and the whole document
 * is watched to work them out again when the layer is back. A mutation
 * inside a shadow root is not seen from the document, so the shadow roots
 * the layer was last in are watched too.
 */
function refreshInertMarks(
    document: Document,
    records: readonly MutationRecord[] = [],
): void {
    const open = openTrapsOf(document);
    const top = findTopLayer(open);
    const away = open.filter((trap) => !trap.layer.isConnected);
    for (const trap of open) {
        if (trap.layer.isConnected) {
            trap.homes = shadowRootsAround(trap.layer);
        }
    }
    const state = documentMarks.get(document) ?? {
        marked: new Set<Element>(),
        observer: new MutationObserver((seen) =>
            refreshInertMarks(document, seen),
        ),
    };
    for (const { type, target } of [
        ...records,
        ...state.observer.takeRecords(),
    ]) {
        if (type === "attributes") state.marked.delete(target as Element);
    }

    if (open.length > 0) documentMarks.set(document, state);
    else documentMarks.delete(document);

    const { wanted, containers } =
        top === undefined
            ? { wanted: new Set<Element>(), containers: [] }
            : findInertMarks(top, document.body);

    for (const element of state.marked) {
        if (wanted.has(element)) continue;

        element.removeAttribute("inert");
        state.marked.delete(element);
    }
    for (const element of wanted) {
        // Marked already, or made inert by the page, which is not ours to lift.
        if (element.hasAttribute("inert")) continue;

        element.setAttribute("inert", "");
        state.marked.add(element);
    }

    state.observer.disconnect();
    for (const container of containers) {
        state.observer.observe(container, { childList: true });
    }
    for (const element of wanted) {
        state.observer.observe(element, { attributeFilter: ["inert"] });
    }
    if (away.length === 0) return;

    // Observing a container again only widens what is watched in it.
    for (const node of [document, ...away.flatMap((trap) => trap.homes)]) {
        state.observer.observe(node, { childList: true, subtree: true });
    }
}

/**
 * Focuses `initial`, else the first Tab stop that is not only a scroll box,
 * else the layer.
 */
function focusInitial(input: FocusTrapInputType): void {
    const chosen = input.initial;

    if (chosen !== undefined && composedContains(input.layer, chosen)) {
        chosen.focus();
        // A chosen element that takes no focus, such as a disabled
        // button, must not leave focus on the page behind the layer.
        if (
            composedContains(
                chosen,
                deepActiveElement(input.layer.ownerDocument),
            )
        ) {
            return;
        }
    }

    (findControls(input.layer)[0] ?? input.layer).focus();
}

/** Makes the document listener that handles Tab for one layer. */
function trapListeners(
    input: FocusTrapInputType,
): Readonly<Record<string, (event: Event) => void>> {
    return {
        /** Moves focus to the next stop when this layer is on top. */
        keydown(event: Event): void {
            const press = event as KeyboardEvent;
            // In a composition Tab moves through the words of the input method.
            if (press.key !== "Tab" || isComposingKey(press)) return;
            // A Tab that a widget in the layer used is prevented, and
            // Tab with Control, Alt or Command belongs to the browser.
            if (event.defaultPrevented || press.ctrlKey) return;
            if (press.altKey || press.metaKey) return;
            // A layer without a trap, such as a menu, may be open on top. The
            // live layer still takes the Tab, of one stack or of two.
            const page = input.layer.ownerDocument;
            if (findTopLayer(openTrapsOf(page)) !== input.layer) return;

            const active = deepActiveElement(page);
            if (active?.matches(controlsWithStopsSelector)) return;

            const items = findTabStops(input.layer);

            while (items.length > 0) {
                const stop = findNextStop({
                    items,
                    active,
                    back: press.shiftKey,
                });
                // Only the browser goes back into such a control at its last part.
                if (
                    press.shiftKey &&
                    stop.matches(controlsWithStopsSelector) &&
                    items.indexOf(stop) < items.indexOf(active as HTMLElement)
                ) {
                    return;
                }
                event.preventDefault();
                stop.focus();
                // A stop that takes no focus, as a scroll box in Safari, is
                // passed over.
                if (stop === active || deepActiveElement(page) !== active) {
                    return;
                }
                items.splice(items.indexOf(stop), 1);
            }

            event.preventDefault();
            input.layer.focus();
        },
    };
}

/**
 * The stop Tab moves to, wrapping at the ends. From an element that is
 * not a stop itself, such as an item with `tabindex="-1"`, it is the
 * nearest stop after it in the page, or before it with Shift, as in the
 * browser. A radio of the focused radio's own group is passed over,
 * because Tab leaves a group.
 */
function findNextStop(input: {
    /** The Tab stops of the layer, in Tab order; not empty. */
    readonly items: readonly HTMLElement[];
    /** The focused element, or `null` when none is. */
    readonly active: Element | null;
    /** True for Shift+Tab. */
    readonly back: boolean;
}): HTMLElement {
    const { items, active, back } = input;
    const count = items.length;
    const step = back ? -1 : 1;
    const from = items.indexOf(active as HTMLElement);
    let at = from + step;

    if (from === -1) {
        const side = items.filter((item) => isOnSide(active, item, back));
        const nearest = back ? side[side.length - 1] : side[0];
        at = nearest === undefined ? (back ? -1 : 0) : items.indexOf(nearest);
    }

    for (let tried = 0; tried < count; tried += 1) {
        const stop = items[
            (((at + step * tried) % count) + count) % count
        ] as HTMLElement;
        if (!isSameRadioGroup(active, stop)) return stop;
    }

    return items[back ? count - 1 : 0] as HTMLElement;
}

/**
 * Whether `item` comes after `active` in the page, or before it. Of two in
 * different trees, the shadow hosts around them that share a tree are compared.
 */
function isOnSide(
    active: Element | null,
    item: Element,
    back: boolean,
): boolean {
    if (active === null) return false;

    const places = new Map(
        withHostsAround(item).map((place) => [place.getRootNode(), place]),
    );
    // Both are in one page, so at the latest its document holds a pair.
    const one = withHostsAround(active).find((place) =>
        places.has(place.getRootNode()),
    ) as Element;
    const other = places.get(one.getRootNode()) as Element;
    // One is the host around the other, and a host comes first.
    if (one === other) return back === (one !== active);

    return (one.compareDocumentPosition(other) & (back ? 2 : 4)) !== 0;
}

/** The element, then the shadow hosts around it from the nearest one. */
function withHostsAround(element: Element): Element[] {
    return [element, ...shadowRootsAround(element).map((root) => root.host)];
}
