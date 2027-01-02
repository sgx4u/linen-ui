/**
 * The TraceItem's Definition: one line of a Trace. Its classes are with those of the
 * Trace.
 */

import { defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";
import { tracePartClassName } from "./trace-definition.js";

/** The Props of the TraceItem: the source of their values and defaults. */
export const traceItemProps = {
    title: { type: "text", required: true },
    description: { type: "text" },
    status: {
        type: "enum",
        values: ["done", "running", "error", "pending"],
        default: "done",
    },
    href: { type: "text", format: "url" },
    defaultOpen: { type: "boolean", default: false },
    openWhileRunning: { type: "boolean", default: false },
} as const;

/** The TraceItem: one line of a Trace, which opens what is inside it. */
export const traceItemDefinition: ComponentDefinitionType<
    typeof traceItemProps
> = /* @__PURE__ */ defineComponent({
    name: "TraceItem",
    description: "One line of a Trace.",
    pattern: "static",
    parts: {
        root: { element: "li" },
        trigger: { element: "button", role: "button" },
        link: { element: "a" },
    },
    children: "any",
    props: traceItemProps,
    classes: { base: tracePartClassName("item") },
});
