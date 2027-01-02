/** The Heatmap's Definition: a table whose cells are a number and a color. */

import { defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** The Props of the Heatmap: the source of their values and defaults. */
export const heatmapProps = {
    label: { type: "text", required: true },
    columns: { type: "text-list", required: true },
    rows: { type: "text-list", required: true },
    showValues: { type: "boolean", default: false },
    valueName: { type: "text", default: "" },
    labelHidden: { type: "boolean", default: false },
} as const;

/**
 * The Heatmap: numbers in rows and columns, each a cell with a deeper color the
 * higher it is. In a Page document its `columns` and `rows` are those of a Chart.
 */
export const heatmapDefinition: ComponentDefinitionType<typeof heatmapProps> =
    /* @__PURE__ */ defineComponent({
        name: "Heatmap",
        description: "Numbers of rows and columns as cells of a color. Its rows are those of a Chart.",
        pattern: "static",
        parts: { root: { element: "figure", nameRequired: true } },
        children: [],
        props: heatmapProps,
        nameProp: "label",
        classes: { base: "" },
    });
