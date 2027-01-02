/** The RelativeTime's Definition: how far away a moment is, in words. */

import { defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** How long the words of a RelativeTime are. */
export type RelativeTimeStyleType = "long" | "short" | "narrow";

/** The Props of the RelativeTime: the source of their values and defaults. */
export const relativeTimeProps = {
    date: { type: "text", format: "date-time", required: true },
    textStyle: {
        type: "enum",
        values: ["long", "short", "narrow"] as readonly RelativeTimeStyleType[],
        default: "long",
    },
    locale: { type: "text", format: "locale", default: "en" },
    tooltip: { type: "boolean", default: true },
} as const;

/** The RelativeTime: how long ago or how soon a moment is, kept up to date. */
export const relativeTimeDefinition: ComponentDefinitionType<
    typeof relativeTimeProps
> = /* @__PURE__ */ defineComponent({
    name: "RelativeTime",
    description: "How long ago or how soon a moment is.",
    pattern: "static",
    parts: { root: { element: "time" } },
    children: [],
    props: relativeTimeProps,
    classes: {},
});

/**
 * Gives the classes of the words that take focus for their tooltip.
 *
 * @example
 * relativeTimeFocusClassName();
 * @see {@link relativeTimeDefinition} The Definition of the RelativeTime.
 */
export function relativeTimeFocusClassName(): string {
    return "rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
}
