/**
 * Conformance checks for the link pattern. `conformanceOf` runs
 * them on markup a test has rendered. This module does not render anything.
 */

import type {
    ComponentDefinitionType,
    ConformanceFindingType,
    ConformanceInputType,
} from "../../definition.type.js";
import { hasName } from "../shared/accessible-name.js";
import {
    isDisabledControl,
    isTabbable,
    missingControlFinding,
    missingNameFinding,
    elementsIn,
    explicitRoleOf,
    wrongRoleFinding,
} from "../shared/conformance-helpers.js";

/**
 * Reports a missing control, a wrong role, a missing name, a disabled link
 * still in the tab order or an enabled one out of it.
 */
export function checkLink(
    { name: componentName }: ComponentDefinitionType,
    { root }: ConformanceInputType,
): readonly ConformanceFindingType[] {
    const elements = elementsIn(root);
    // A native link is the Part; a role-only element is the fallback.
    const control =
        elements.find(isNativeLink) ??
        elements.find((element) => explicitRoleOf(element) === "link");
    if (control === undefined) {
        return [missingControlFinding(componentName, root, "link")];
    }

    const findings: ConformanceFindingType[] = [];
    const role = explicitRoleOf(control);

    if (role !== null && role !== "link") {
        findings.push(wrongRoleFinding(componentName, role, "link"));
    }

    if (!hasName(control)) {
        findings.push(missingNameFinding(componentName));
    }

    const inTabOrder = isTabbable(control);

    if (isDisabledControl(control)) {
        if (inTabOrder) {
            findings.push({
                code: "bad-state",
                message: `${componentName}: a disabled link must leave the tab order.`,
            });
        }
    } else if (!inTabOrder) {
        findings.push({
            code: "not-keyboard",
            message: `${componentName}: an enabled link must be reachable with the keyboard.`,
        });
    }

    return findings;
}

/** True for an anchor with an `href`. */
function isNativeLink(element: Element): boolean {
    return element.tagName === "A" && element.hasAttribute("href");
}
