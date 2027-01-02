/** The OverflowList's Definition. */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** A value of the OverflowList's `gap` Prop. */
export type OverflowListGapType = keyof typeof gapClasses;
/** A value of the OverflowList's `collapseFrom` Prop. */
export type OverflowListCollapseType = "start" | "end";
/** The name of a Part inside an OverflowList. */
export type OverflowListPartType = keyof typeof partClasses;

const gapClasses = {
    xs: "gap-1",
    sm: "gap-1.5",
    md: "gap-2",
    lg: "gap-3",
    xl: "gap-4",
} as const;

const overflowListClasses = {
    // The padding keeps the focus outline of an item from being cut off. Only the
    // start sticks out of the box around it, because no page scrolls to there.
    base: "-ms-1 flex min-w-0 flex-nowrap items-center overflow-x-clip px-1",
    variants: { gap: gapClasses },
};

const partClasses = {
    item: "flex min-w-0 items-center",
    more: "flex shrink-0 items-center",
    // Both counts are in one place, so the button keeps the width of the longest.
    count: "grid tabular-nums *:col-start-1 *:row-start-1",
    panel: "max-h-72 w-max max-w-72 min-w-32 overflow-y-auto rounded-xl p-4",
    list: "flex flex-col items-start gap-2",
} as const;

/** The Props of the OverflowList: the source of their values and defaults. */
export const overflowListProps = {
    collapseFrom: {
        type: "enum",
        values: ["start", "end"] as OverflowListCollapseType[],
        default: "end",
    },
    minVisible: { type: "number", min: 0, whole: true, default: 0 },
    gap: {
        type: "enum",
        values: Object.keys(gapClasses) as OverflowListGapType[],
        default: "md",
    },
} as const;

/**
 * The OverflowList: one line that shows what fits. In a Page document each
 * child is an item.
 */
export const overflowListDefinition: ComponentDefinitionType<
    typeof overflowListProps
> = /* @__PURE__ */ defineComponent({
    name: "OverflowList",
    description: "A row that shows what fits and puts the rest behind a count.",
    pattern: "static",
    parts: { root: { element: "div" }, more: { element: "button" } },
    children: "any",
    props: overflowListProps,
    classes: overflowListClasses,
});

/**
 * Gives the classes of the line.
 *
 * @example
 * overflowListClassName({ gap: "md" });
 * @see {@link overflowListDefinition} The Definition of the OverflowList.
 */
export function overflowListClassName(input: {
    /** The space between two items. */
    readonly gap: OverflowListGapType;
}): string {
    return classNameOf(overflowListClasses, input);
}

/**
 * Gives the classes of one Part inside an OverflowList.
 *
 * @example
 * overflowListPartClassName("item");
 * @see {@link overflowListDefinition} The Definition of the OverflowList.
 */
export function overflowListPartClassName(part: OverflowListPartType): string {
    return partClasses[part];
}
