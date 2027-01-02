/**
 * Conformance checks for the dialog pattern. `conformanceOf` runs
 * them on markup a test has rendered. Given the pipeline and the opener of an
 * open dialog, they also send Escape, and to an alert dialog a press outside
 * it. This module does not render anything.
 */

import type {
    ChangePipelineType,
    ChangeType,
} from "../../../behaviors/change-pipeline.js";
import type {
    ComponentDefinitionType,
    ConformanceFindingType,
    ConformanceInputType,
    DialogRunType,
    PartType,
} from "../../definition.type.js";
import { hasLabel } from "../shared/accessible-name.js";
import {
    missingControlFinding,
    elementsIn,
    isAriaTrue,
    explicitRoleOf,
    wrongRoleFinding,
} from "../shared/conformance-helpers.js";
import { dialogPartRule } from "./dialog-pattern.js";

/**
 * Reports a missing control, a role other than the one of the Definition's
 * dialog Part, a missing title, a dialog that is not modal and, with `dialog`,
 * a faulty close or an alert dialog that is dismissed.
 */
export function checkDialog(
    { name: componentName, parts }: ComponentDefinitionType,
    { root, dialog }: ConformanceInputType,
): readonly ConformanceFindingType[] {
    // A Definition of this pattern always has such a Part, and it has a role.
    const part = parts.find(dialogPartRule.matches) as PartType;
    const expectedRole = part.role as string;
    const control = elementsIn(root).find(isDialog);
    if (control === undefined) {
        return [missingControlFinding(componentName, root, expectedRole)];
    }

    const findings: ConformanceFindingType[] = [];
    // With no role stated, the control is a `dialog` element.
    const role = explicitRoleOf(control) ?? "dialog";

    if (role !== expectedRole) {
        findings.push(wrongRoleFinding(componentName, role, expectedRole));
    }

    if (!hasLabel(control)) {
        findings.push({
            code: "missing-title",
            message: `${componentName}: a title is required.`,
        });
    }

    if (!isModal(control)) {
        findings.push({
            code: "not-modal",
            message: `${componentName}: a modal dialog sets aria-modal to true.`,
        });
    }

    if (dialog !== undefined) {
        findings.push(
            ...(expectedRole === "alertdialog"
                ? checkNotDismissed(componentName, control, dialog)
                : checkEscapeCloses(componentName, root, dialog)),
        );
    }

    return findings;
}

/**
 * Sends Escape to the document and reports the first fault: no new record, a
 * record without the user Origin, or focus not back on the opener. A cancelled
 * close needs no focus move.
 */
function checkEscapeCloses(
    componentName: string,
    root: ParentNode,
    dialog: DialogRunType,
): readonly ConformanceFindingType[] {
    const record = recordAfter(
        root.ownerDocument ?? root,
        dialog.pipeline,
        escapePress(),
    );
    if (record === undefined) {
        return [
            {
                code: "close-not-recorded",
                message: `${componentName}: Escape did not record a close.`,
            },
        ];
    }

    if (record.origin !== "user") {
        return [
            {
                code: "wrong-origin",
                message: `${componentName}: Escape must carry the user Origin.`,
            },
        ];
    }

    if (record.cancelled) return [];

    // In a shadow root, the document names only the host as active.
    const tree = dialog.opener.getRootNode() as Document | ShadowRoot;
    if (tree.activeElement !== dialog.opener) {
        return [
            {
                code: "focus-not-returned",
                message: `${componentName}: focus must return to the opener.`,
            },
        ];
    }

    return [];
}

/**
 * Sends Escape, then a press outside, to an alert dialog and reports the first
 * one that closes it. A cancelled close keeps it open, so it is no fault.
 */
function checkNotDismissed(
    componentName: string,
    control: Element,
    { pipeline }: DialogRunType,
): readonly ConformanceFindingType[] {
    // The browser closes an open native dialog itself, with no record, but does
    // so only for a real key or press. What it would do is worked out here.
    const isNative = control.matches("dialog:modal");
    const { closedBy } = control as HTMLDialogElement;

    for (const [cause, target, event, closesNatively] of [
        ["Escape", control, escapePress(), isNative && closedBy !== "none"],
        [
            "a press outside",
            control.ownerDocument,
            // Not cancelable, because preventing it does not stop the browser.
            new PointerEvent("pointerdown", { bubbles: true }),
            isNative && closedBy === "any",
        ],
    ] as const) {
        const cancel = new Event("cancel", { cancelable: true });
        const records = [recordAfter(target, pipeline, event)];
        const asksNatively = closesNatively && !event.defaultPrevented;
        if (asksNatively) records.push(recordAfter(control, pipeline, cancel));

        if (
            (asksNatively && !cancel.defaultPrevented) ||
            records.some((record) => record?.cancelled === false)
        ) {
            return [
                {
                    code: "dismissed",
                    message: `${componentName}: ${cause} must not close an alert dialog.`,
                },
            ];
        }
    }

    return [];
}

/** Makes the event of a press on the Escape key. */
function escapePress(): KeyboardEvent {
    return new KeyboardEvent("keydown", {
        key: "Escape",
        bubbles: true,
        cancelable: true,
        composed: true,
    });
}

/**
 * Sends `event` to `target` and returns the record it added to the pipeline,
 * or `undefined`. The latest records are compared, not their count, because a
 * full log drops its oldest record for each new one.
 */
function recordAfter(
    target: EventTarget,
    pipeline: ChangePipelineType,
    event: Event,
): ChangeType | undefined {
    const before = pipeline.records().at(-1);
    target.dispatchEvent(event);
    const after = pipeline.records().at(-1);

    return after === before ? undefined : after;
}

/** Modal by `aria-modal`, or a native dialog that is open as a modal. */
function isModal(control: Element): boolean {
    return (
        isAriaTrue(control, "aria-modal") ||
        (control.tagName === "DIALOG" && control.matches(":modal"))
    );
}

/** True for a `dialog` element or the role `dialog` or `alertdialog`. */
function isDialog(element: Element): boolean {
    const role = explicitRoleOf(element);
    if (role === "dialog" || role === "alertdialog") return true;

    return element.tagName === "DIALOG";
}
