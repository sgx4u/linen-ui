/**
 * FocusTrap's Definition. The trap itself is the Focus trap Behavior.
 */

import { defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** The Props of the FocusTrap: the source of their values and defaults. */
export const focusTrapProps = {
    active: { type: "boolean", default: true },
} as const;

/**
 * The FocusTrap: keeps focus inside while `active`, using the Focus trap
 * Behavior.
 */
export const focusTrapDefinition: ComponentDefinitionType<
    typeof focusTrapProps
> = /* @__PURE__ */ defineComponent({
    name: "FocusTrap",
    description: "Keeps focus inside while it is active, and returns it when it stops.",
    pattern: "static",
    parts: { root: { element: "div" } },
    children: "any",
    props: focusTrapProps,
    classes: {},
});
