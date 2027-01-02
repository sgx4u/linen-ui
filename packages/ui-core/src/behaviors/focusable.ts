/**
 * Which elements take focus with Tab, and the tree walks that cross
 * open shadow roots.
 */

/** What a person can edit in place. */
export const editableSelector: string = '[contenteditable]:not([contenteditable="false" i])';

/** What may take focus, before what is disabled, hidden or inert. */
export const focusableSelector: string =
    "a[href], area[href], button, input, select, textarea, summary, iframe, " +
    "object[data], audio[controls], video[controls], " +
    `[tabindex], ${editableSelector}`;

/**
 * The controls with Tab stops inside that only the browser can reach. HTML
 * compares a `type` with no regard to upper case.
 */
export const controlsWithStopsSelector: string =
    "input:is([type=date], [type=datetime-local], [type=month], [type=time], " +
    "[type=week]), audio[controls], video[controls]";

const xlinkNamespace = "http://www.w3.org/1999/xlink";

/** More than any `tabindex`, which is a 32-bit number. */
const afterPositive = 2 ** 31;

/**
 * True for a shadow root. Nodes are told by their shape, never by
 * `instanceof`: a node of an iframe is not an instance of this window's
 * classes.
 *
 * @example
 * const root = element.getRootNode();
 * const host = isShadowRoot(root) ? root.host : null;
 */
export function isShadowRoot(node: Node): node is ShadowRoot {
    return node.nodeType === 11 && "host" in node;
}

const htmlNamespace = "http://www.w3.org/1999/xhtml";

/** True for an HTML element, and with `name` only for that tag. */
function isHtmlElement(node: Element, name?: string): node is HTMLElement {
    return (
        node.namespaceURI === htmlNamespace &&
        (name === undefined || node.localName === name)
    );
}

/**
 * What holds the node where it is drawn: the slot it is assigned to, else its
 * parent, else for a shadow root its host.
 *
 * @example
 * // Every node around `element`, across shadow roots.
 * let around = flattenedParent(element);
 * while (around !== null) around = flattenedParent(around);
 */
export function flattenedParent(node: Node): Node | null {
    return (
        (node as Element).assignedSlot ??
        node.parentNode ??
        (isShadowRoot(node) ? node.host : null)
    );
}

/** True when `node` is `root` or is drawn inside it, across shadow roots. */
export function composedContains(root: Node, node: Node | null): boolean {
    let current: Node | null = node;

    while (current !== null) {
        if (current === root) return true;
        current = flattenedParent(current);
    }

    return false;
}

/**
 * True when the element or an ancestor in the flattened tree is `inert`. What
 * is around a modal `dialog` does not make it inert.
 */
function isInertInFlattenedTree(element: Element): boolean {
    let current: Node | null = element;

    while (current !== null) {
        if ((current as Element).hasAttribute?.("inert")) return true;
        if ((current as Element).matches?.("dialog:modal")) return false;

        current = flattenedParent(current);
    }

    return false;
}

/**
 * True when the element is drawn and not hidden by `visibility`. Without
 * `checkVisibility`, true when it has a box.
 *
 * @example
 * const shown = [...list.children].filter(isDrawn);
 */
export function isDrawn(element: Element): boolean {
    if (typeof element.checkVisibility === "function") {
        return element.checkVisibility({ visibilityProperty: true });
    }

    return element.getClientRects().length > 0;
}

/**
 * An `area` is never drawn itself: the browser hides it. It counts as
 * drawn when an image of the same tree, that is not inert, names its
 * map with `usemap` and is drawn.
 */
function isAreaDrawn(area: Element): boolean {
    const name = area.closest("map")?.getAttribute("name");
    if (!name) return false;

    const root = area.getRootNode() as ParentNode;

    return [...root.querySelectorAll("img[usemap]")].some(
        (image) =>
            image.getAttribute("usemap") === `#${name}` &&
            !isInertInFlattenedTree(image) &&
            isDrawn(image),
    );
}

/**
 * Whether an element can be a stop at all, before the checks that leave
 * it out. An HTML element must match the list of what Tab reaches. An
 * SVG or MathML element is a stop only with a `tabindex`, or as an SVG
 * `a` with `href` or `xlink:href`. Of the `summary` children of a
 * `details`, only the first is a stop, unless it has a `tabindex`.
 */
function mayTakeFocus(element: Element): boolean {
    if (!isHtmlElement(element)) {
        return (
            element.hasAttribute("tabindex") ||
            (element.localName === "a" &&
                (element.hasAttribute("href") ||
                    element.hasAttributeNS(xlinkNamespace, "href")))
        );
    }

    if (!element.matches(focusableSelector)) return false;
    if (element.localName !== "summary" || element.hasAttribute("tabindex")) {
        return true;
    }

    return (
        element.parentElement?.localName === "details" &&
        element.parentElement.querySelector(":scope > summary") === element
    );
}

/**
 * True when Tab can reach the element: a link with `href`, an enabled
 * form control, the first `summary` of a `details`, an editable element,
 * media with controls, an `iframe`, an `object` with `data`, or anything
 * with a `tabindex` that is not negative, in SVG and MathML too (and an
 * SVG `a` with `href`). A control that `:disabled` matches (also inside
 * a disabled fieldset), an inert element (also one under an inert node
 * of the flattened tree, such as a slotted element under an inert node
 * of the shadow tree), and one that is not drawn are left out; a
 * `disabled` attribute on anything else changes nothing. Whether an
 * element is drawn is asked of the browser, so a `[hidden]` element that
 * the page's CSS displays counts, and so does an element in a
 * `content-visibility: auto` section that is off screen, as Tab reaches
 * it. An `area[href]` counts when an image of the same tree that is
 * drawn names its map with `usemap`.
 */
export function isFocusable(element: Element): boolean {
    return (
        mayTakeFocus(element) &&
        !element.matches(":disabled") &&
        !hasNegativeTabindex(element) &&
        !isInertInFlattenedTree(element) &&
        (isHtmlElement(element, "area")
            ? isAreaDrawn(element)
            : isDrawn(element))
    );
}

/** True for an element whose own `tabindex` is negative. */
function hasNegativeTabindex(element: Element): boolean {
    return (
        element.hasAttribute("tabindex") &&
        (element as HTMLElement).tabIndex < 0
    );
}

/** Adds each child and what it holds, in tree order. */
function collectChildren(parent: ParentNode, found: HTMLElement[]): void {
    for (const node of parent.children) collectElement(node, found);
}

/**
 * Adds the element and what it holds. A host that delegates focus is not a
 * stop itself, and a scroll box is one when it holds no other.
 */
function collectElement(node: Element, found: HTMLElement[]): void {
    if (isFocusable(node) && node.shadowRoot?.delegatesFocus !== true) {
        found.push(node as HTMLElement);
    }

    const before = found.length;
    collectContents(node, found);
    if (found.length === before && isScrollBox(node)) found.push(node);
}

/**
 * True for a box that Tab reaches in Chromium and Firefox only to scroll it:
 * an HTML element without a `tabindex`, whose content is larger than it is.
 * Safari gives it no focus.
 */
function isScrollBox(element: Element): element is HTMLElement {
    return (
        // The sizes come first, because the styles are slower to read.
        (element.scrollHeight > element.clientHeight ||
            element.scrollWidth > element.clientWidth) &&
        isHtmlElement(element) &&
        !mayTakeFocus(element) &&
        /auto|scroll/.test(getComputedStyle(element).overflow) &&
        isDrawn(element) &&
        !isInertInFlattenedTree(element)
    );
}

/**
 * Adds what the element holds in the flattened tree: a shadow host shows its
 * shadow tree, and a slot what is assigned to it, or its own children when
 * nothing is.
 */
function collectContents(node: Element, found: HTMLElement[]): void {
    if (node.shadowRoot !== null) {
        // Tab passes over the whole tree of a host with a negative `tabindex`.
        if (!hasNegativeTabindex(node)) collectChildren(node.shadowRoot, found);
        return;
    }

    if (isHtmlElement(node, "slot")) {
        const slot = node as HTMLSlotElement;
        const assigned = slot.assignedElements();
        if (assigned.length > 0) {
            for (const element of assigned) collectElement(element, found);
            return;
        }
    }

    collectChildren(node, found);
}

/**
 * Keeps one Tab stop per radio group, as the browser does. A group is
 * the radios of one name and one form owner. The checked radio is its
 * stop; with none checked the first and the last stay, so the first
 * and the last Tab stop of a layer are right in both directions.
 */
function keepOnePerRadioGroup(items: readonly HTMLElement[]): HTMLElement[] {
    return items.filter((item) => {
        if (!isNamedRadio(item)) return true;

        const group = items.filter((other): other is HTMLInputElement =>
            isSameRadioGroup(other, item),
        );
        const checked = group.find((radio) => radio.checked);

        return checked === undefined
            ? item === group[0] || item === group.at(-1)
            : item === checked;
    });
}

/** What holds a radio's group: its form, or the tree it is in. */
function radioGroupOwner(radio: HTMLInputElement): Node {
    return radio.form ?? radio.getRootNode();
}

/** True when both are radios of one group: one name and one form owner. */
export function isSameRadioGroup(one: Element | null, other: Element): boolean {
    return (
        one !== null &&
        isNamedRadio(one) &&
        isNamedRadio(other) &&
        one.name === other.name &&
        radioGroupOwner(one) === radioGroupOwner(other)
    );
}

/** True for a radio input with a name, which is one of a group. */
function isNamedRadio(element: Element): element is HTMLInputElement {
    return (
        isHtmlElement(element, "input") &&
        (element as HTMLInputElement).type === "radio" &&
        (element as HTMLInputElement).name !== ""
    );
}

/**
 * The elements inside `root` that Tab reaches, in Tab order: positive
 * `tabindex` values first, from the smallest, then the rest in
 * document order. A box that scrolls and holds no other stop counts, though
 * Safari gives it no focus. It descends into open shadow roots, also the one of
 * `root` itself, and follows slots. Of each named radio group it keeps
 * the checked radio, or the first and the last when none is checked.
 */
export function findTabStops(root: Element): HTMLElement[] {
    const found: HTMLElement[] = [];
    collectChildren(root.shadowRoot ?? root, found);

    /** The sort key: a positive `tabindex`, or after all of those. */
    const rank = (element: HTMLElement): number =>
        element.tabIndex > 0 ? element.tabIndex : afterPositive;

    return keepOnePerRadioGroup(
        found.sort((one, other) => rank(one) - rank(other)),
    );
}

/** The Tab stops inside `layer` that are controls, and no box that only scrolls. */
export function findControls(layer: Element): HTMLElement[] {
    return findTabStops(layer).filter(isFocusable);
}

/**
 * The focused element of a document, descending into open shadow roots.
 */
export function deepActiveElement(from: Document): Element | null {
    let active: Element | null = from.activeElement;

    while (active?.shadowRoot?.activeElement) {
        active = active.shadowRoot.activeElement;
    }

    return active;
}
