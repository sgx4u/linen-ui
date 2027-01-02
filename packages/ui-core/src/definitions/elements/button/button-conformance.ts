/**
 * Conformance checks for the button pattern. `conformanceOf` runs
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
    isAriaBoolean,
    explicitRoleOf,
    wrongRoleFinding,
} from "../shared/conformance-helpers.js";

/**
 * Reports a missing control, a wrong role, a missing name, an invalid
 * `aria-disabled` or an enabled button out of the tab order.
 */
export function checkButton(
    { name: componentName }: ComponentDefinitionType,
    { root }: ConformanceInputType,
): readonly ConformanceFindingType[] {
    const control = elementsIn(root).find(isButtonControl);
    if (control === undefined) {
        return [missingControlFinding(componentName, root, "button")];
    }

    const findings: ConformanceFindingType[] = [];
    const role = explicitRoleOf(control);

    if (role !== null && role !== "button") {
        findings.push(wrongRoleFinding(componentName, role, "button"));
    }

    if (!hasName(control)) {
        findings.push(missingNameFinding(componentName));
    }

    const ariaDisabled = control.getAttribute("aria-disabled");

    if (ariaDisabled !== null && !isAriaBoolean(ariaDisabled)) {
        findings.push({
            code: "bad-state",
            message: `${componentName}: aria-disabled is "${ariaDisabled}", not true or false.`,
        });
    }

    if (!isDisabledControl(control) && !isTabbable(control)) {
        findings.push({
            code: "not-keyboard",
            message: `${componentName}: an enabled button must be reachable with the keyboard.`,
        });
    }

    return findings;
}

/** True for a `button` element or one with the role `button`. */
function isButtonControl(element: Element): boolean {
    return element.tagName === "BUTTON" || explicitRoleOf(element) === "button";
}
