/**
 * Pieces the pattern checks share: listing the elements of a subtree,
 * reading a role, the tab order and states, and building the findings
 * several patterns report.
 */

import type { ConformanceFindingType } from "../../definition.type.js";

/**
 * `root`, when it is an element, and every element in it, in tree order. The
 * open shadow tree of an element comes right after the element, before its
 * light children; a closed one is not seen.
 */
export function elementsIn(root: ParentNode): readonly Element[] {
    const elements = [...root.querySelectorAll("*")];
    // An element from another window, such as an iframe, is no `Element` here.
    if (root.nodeType === 1) elements.unshift(root as Element);

    return elements.flatMap((element) =>
        element.shadowRoot === null
            ? [element]
            : [element, ...elementsIn(element.shadowRoot)],
    );
}

/**
 * The role an element's `role` attribute gives: its first token, in
 * lower case. An empty or blank attribute is no role, so `null`.
 */
export function explicitRoleOf(element: Element): string | null {
    const first = (element.getAttribute("role") ?? "")
        .trim()
        .replace(/\s.*$/s, "")
        .toLowerCase();

    return first === "" ? null : first;
}

/**
 * The finding for a pattern whose control was not found: a
 * `wrong-role` when something else has a role, else `missing-control`.
 * `expected` is the role the control should have.
 */
export function missingControlFinding(
    componentName: string,
    root: ParentNode,
    expected: string,
): ConformanceFindingType {
    const role = elementsIn(root)
        .map(explicitRoleOf)
        .find((found) => found !== null);
    if (role !== undefined)
        return wrongRoleFinding(componentName, role, expected);

    return {
        code: "missing-control",
        message: `${componentName}: no ${expected} Part was found.`,
    };
}

/**
 * Builds the `wrong-role` finding for a control that has `role` where
 * `expectedRole` belongs.
 */
export function wrongRoleFinding(
    componentName: string,
    role: string,
    expectedRole: string,
): ConformanceFindingType {
    return {
        code: "wrong-role",
        message: `${componentName}: role is "${role}", not "${expectedRole}".`,
    };
}

/** Builds the `missing-name` finding for a control with no accessible name. */
export function missingNameFinding(
    componentName: string,
): ConformanceFindingType {
    return {
        code: "missing-name",
        message: `${componentName}: an accessible name is required.`,
    };
}

/**
 * True when the element is in the tab order. One that the browser disables is
 * out. Else a valid `tabindex` decides: 0 or more is in, below 0 is out.
 * Without one, a `button`, an `input` that is not hidden, a `select`, a
 * `textarea`, a link and a `summary` are in.
 */
export function isTabbable(element: Element): boolean {
    if (element.matches(":disabled")) return false;

    const tabIndex = Number.parseInt(
        element.getAttribute("tabindex") ?? "",
        10,
    );
    if (!Number.isNaN(tabIndex)) return tabIndex >= 0;

    return element.matches('button, input:not([type="hidden" i]), select, textarea, a[href], area[href], summary');
}

/**
 * True when the true/false state `name` is `true`. Chromium reads
 * `TRUE` and `FALSE` as the tokens, so the match ignores ASCII case.
 */
export function isAriaTrue(element: Element, name: string): boolean {
    return /^true$/i.test(element.getAttribute(name) ?? "");
}

/** True when `value` is `true` or `false`, in any ASCII case. */
export function isAriaBoolean(value: string): boolean {
    return /^(true|false)$/i.test(value);
}

/**
 * True when the element is disabled. The browser says whether a native
 * form control is, which includes a control inside a disabled
 * `fieldset`; any other element is disabled by `aria-disabled="true"`,
 * which a native control may also use.
 */
export function isDisabledControl(element: Element): boolean {
    return element.matches(":disabled") || isAriaTrue(element, "aria-disabled");
}
