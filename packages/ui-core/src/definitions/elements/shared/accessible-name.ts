/**
 * Whether an element has an accessible name. A control such as a button is
 * named by `aria-labelledby`, `aria-label`, its `label` elements or its own
 * content. A container such as a dialog is never named by its content.
 * Shared by the pattern checks.
 *
 * This is a deliberate subset of the accessible name computation, not a
 * full implementation. It covers `aria-label`, `aria-labelledby`
 * (looked up in the element's own tree: a document, a shadow root, or a
 * detached subtree), the text content, the `alt` of an `img`,
 * `area` or `input type=image`, the `value` of an `input` of type button,
 * submit, or reset, and the `aria-label` of a descendant. Content skips
 * `script`, `style`, `template`, `select` and `textarea`, and any element with
 * `aria-hidden="true"` or the `hidden` attribute. It does not read computed
 * styles, CSS content, `title` except on an `iframe`, `placeholder`,
 * `aria-describedby`, or the value of a text field.
 *
 * Text with no visible character is no name, by the rule the Page document
 * applies to a name Prop.
 */

import { isBlankName } from "../../prop-rules.js";
import { isAriaTrue } from "./conformance-helpers.js";

/** Whether a label or its own content names `element`. */
export function hasName(element: Element): boolean {
    return hasLabel(element) || hasText(element);
}

/**
 * Whether `aria-labelledby`, `aria-label`, a `label` or the `title` of an
 * `iframe` names `element`.
 */
export function hasLabel(element: Element): boolean {
    if (!isBlankName(element.getAttribute("aria-label") ?? "")) return true;
    if (
        element.matches("iframe") &&
        !isBlankName((element as HTMLElement).title)
    ) {
        return true;
    }

    const ids = element.getAttribute("aria-labelledby")?.match(/\S+/g) ?? [];
    if (
        ids.some((id) => {
            const target = elementById(element, id);
            return target !== null && hasText(target);
        })
    ) {
        return true;
    }

    // Only a form control has `labels`, and only in a document. A hidden
    // `label` gives no name, unlike a hidden target of `aria-labelledby`.
    return [...((element as Partial<HTMLInputElement>).labels ?? [])].some(
        (label) => !isHidden(label) && hasText(label),
    );
}

/**
 * Looks `id` up in the tree that holds `element` and nowhere else: a
 * shadow root does not see the document, nor a document a shadow root.
 */
function elementById(element: Element, id: string): Element | null {
    // The root of a detached subtree may be the element itself.
    const root = element.getRootNode() as Element;
    const candidates = [root, ...root.querySelectorAll("[id]")];

    return candidates.find((candidate) => candidate.id === id) ?? null;
}

/** Tags whose text is no name: it is never shown, or it is a value. */
const tagsWithoutNameText: ReadonlySet<string> = new Set([
    "script",
    "select",
    "style",
    "template",
    "textarea",
]);
const inputTypesNamedByValue: ReadonlySet<string> = new Set([
    "button",
    "submit",
    "reset",
]);

/**
 * Whether a node shows a visible character. The node itself is read even when
 * hidden; a hidden node inside it is skipped.
 */
function hasText(node: Node): boolean {
    if (node.nodeType === 3) return !isBlankName((node as Text).data);
    if (node.nodeType !== 1) return false;

    const element = node as Element;
    const own = replacementText(element);
    if (own !== undefined) return !isBlankName(own);

    return shownChildren(element).some(
        (child) =>
            (child.nodeType !== 1 || !isHidden(child as Element)) &&
            hasText(child),
    );
}

/** The text an element gives without its children, else `undefined`. */
function replacementText(element: Element): string | undefined {
    const tag = element.localName;
    if (tagsWithoutNameText.has(tag)) return "";

    const label = element.getAttribute("aria-label") ?? "";
    if (!isBlankName(label)) return label;

    if (tag === "img" || tag === "area") {
        return element.getAttribute("alt") ?? "";
    }

    if (tag === "input") {
        const type = (element.getAttribute("type") ?? "").toLowerCase();
        if (type === "image") return element.getAttribute("alt") ?? "";
        if (inputTypesNamedByValue.has(type))
            return element.getAttribute("value") ?? "";

        return "";
    }

    return undefined;
}

/**
 * What an element shows as its content: the nodes a `slot` is given,
 * else its own; for a host of an open shadow root, the shadow tree.
 */
function shownChildren(element: Element): readonly Node[] {
    if (element.localName === "slot") {
        const assigned = (element as HTMLSlotElement).assignedNodes();
        if (assigned.length > 0) return assigned;
    }

    return [...(element.shadowRoot ?? element).childNodes];
}

/** True for `aria-hidden="true"` or the `hidden` attribute. */
function isHidden(element: Element): boolean {
    return isAriaTrue(element, "aria-hidden") || element.hasAttribute("hidden");
}
