/**
 * Timer's Definition. The moment is text in the `date-time` format, because a
 * Prop has no date type. The digits take the look of the text around them.
 */

import { defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** The Props of the Timer: the source of their values and defaults. */
export const timerProps = {
    endsAt: { type: "text", format: "date-time", required: true },
    label: { type: "text", default: "Time remaining" },
} as const;

/**
 * The Timer: counts down to the moment in `endsAt`, a date and time with a zone,
 * and is named by its `label` Prop.
 */
export const timerDefinition: ComponentDefinitionType<typeof timerProps> =
    /* @__PURE__ */ defineComponent({
        name: "Timer",
        description: "Counts down to a moment in days, hours, minutes and seconds.",
        pattern: "static",
        parts: { root: { element: "div", role: "timer", nameRequired: true } },
        children: [],
        props: timerProps,
        nameProp: "label",
        classes: {},
    });
