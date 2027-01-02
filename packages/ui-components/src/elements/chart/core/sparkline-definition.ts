/** The Sparkline's Definition: a trend as a small picture. */

import { defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";
import type { SparklineKindType } from "./sparkline-shapes.js";

/** The Props of the Sparkline: the source of their values and defaults. */
export const sparklineProps = {
    label: { type: "text", required: true },
    values: { type: "text-list", required: true },
    kind: {
        type: "enum",
        values: ["line", "area", "bar"] as readonly SparklineKindType[],
        default: "line",
    },
    showLast: { type: "boolean", default: false },
    showHigh: { type: "boolean", default: false },
    showLow: { type: "boolean", default: false },
} as const;

/** The Sparkline: a trend as small as a word, such as beside a number. */
export const sparklineDefinition: ComponentDefinitionType<
    typeof sparklineProps
> = /* @__PURE__ */ defineComponent({
    name: "Sparkline",
    description: "A trend of numbers as a picture the size of a word.",
    pattern: "static",
    parts: { root: { element: "span", role: "img", nameRequired: true } },
    children: [],
    props: sparklineProps,
    nameProp: "label",
    classes: { base: "" },
});
