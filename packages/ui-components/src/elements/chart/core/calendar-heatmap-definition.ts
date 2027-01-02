/** The CalendarHeatmap's Definition: the days of a year as small cells. */

import { defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** The Props of the CalendarHeatmap: the source of their values and defaults. */
export const calendarHeatmapProps = {
    label: { type: "text", required: true },
    dates: { type: "text-list", format: "date", required: true },
    values: { type: "text-list", required: true },
    start: { type: "text", format: "date" },
    end: { type: "text", format: "date" },
    weekStart: { type: "number", min: 1, max: 7, whole: true, default: 1 },
    locale: { type: "text", format: "locale", default: "en" },
    valueName: { type: "text", default: "" },
    labelHidden: { type: "boolean", default: false },
} as const;

/**
 * The CalendarHeatmap: a number for each day, drawn as the weeks of a calendar.
 * In a Page document the days are two lists that go together by place.
 */
export const calendarHeatmapDefinition: ComponentDefinitionType<
    typeof calendarHeatmapProps
> = /* @__PURE__ */ defineComponent({
    name: "CalendarHeatmap",
    description: "A number for each day as the weeks of a calendar. A date is 2027-01-04.",
    pattern: "static",
    parts: { root: { element: "figure", nameRequired: true } },
    children: [],
    props: calendarHeatmapProps,
    nameProp: "label",
    classes: { base: "" },
});
