/**
 * The styled Stats' Definition. The trend color
 * follows the theme tokens. The words a screen reader reads are not a
 * Prop: they come from the trend.
 */

import { classNameOf, cn, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** A value of the Stats' `trend` Prop: how the value moved. */
export type StatsTrendType = keyof typeof trendClasses;

const baseClasses = "flex flex-col wrap-anywhere text-foreground";

const trendBaseClasses = "inline-flex items-center gap-1 text-sm";

const trendClasses = {
    up: "text-success-dark",
    down: "text-danger-dark",
    neutral: "text-muted-foreground",
} as const;

const statsClasses = { base: baseClasses };

/** The Props of the Stats: the source of their values. */
const statsProps = {
    label: { type: "text", required: true },
    value: { type: "text", required: true },
    helper: { type: "text" },
    trend: {
        type: "enum",
        values: Object.keys(trendClasses) as StatsTrendType[],
    },
} as const;

/**
 * The Stats: one tile with a label, a value, a helper line and how the value
 * moved. The words a screen reader hears for the move come from `trend`, not
 * from a Prop; without `trend` the tile says nothing about a move.
 */
export const statsDefinition: ComponentDefinitionType<typeof statsProps> =
    /* @__PURE__ */ defineComponent({
        name: "Stats",
        description: "A label, a value, a helper line, and how that value moved.",
        pattern: "static",
        parts: {
            root: { element: "div" },
        },
        children: [],
        props: statsProps,
        classes: statsClasses,
    });

/**
 * Gives the classes of the Stats tile.
 *
 * @example
 * statsClassName();
 * @see {@link statsDefinition} The Definition of the Stats.
 * @see {@link statsTrendClassName} Gives the classes of the trend mark for one
 * trend.
 */
export function statsClassName(): string {
    return classNameOf(statsClasses);
}

/**
 * Gives the classes of the trend mark for one trend.
 *
 * @example
 * statsTrendClassName("up");
 * @see {@link statsDefinition} The Definition of the Stats.
 * @see {@link statsClassName} Gives the classes of the Stats tile.
 */
export function statsTrendClassName(trend: StatsTrendType): string {
    return cn(trendBaseClasses, trendClasses[trend]);
}
