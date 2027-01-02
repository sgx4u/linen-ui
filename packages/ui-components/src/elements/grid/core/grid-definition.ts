/**
 * The styled Grid's Definition. `columns` is the number on a wide page;
 * a narrow page has fewer.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/**
 * A value of the Grid's `columns` Prop: the number of columns on a wide page.
 * A narrow page has fewer.
 */
export type GridColumnsType = keyof typeof columnsClasses;
/** A value of the Grid's `gap` Prop. */
export type GridGapType = keyof typeof gapClasses;

const columnsClasses = {
    "1": "grid-cols-1",
    "2": "grid-cols-1 mobile:grid-cols-2",
    "3": "grid-cols-1 mobile:grid-cols-2 laptop:grid-cols-3",
    "4": "grid-cols-1 mobile:grid-cols-2 laptop:grid-cols-4",
} as const;
const gapClasses = {
    xs: "gap-1",
    sm: "gap-2",
    md: "gap-4",
    lg: "gap-6",
    xl: "gap-8",
} as const;

const gridClasses = {
    base: "grid",
    variants: { columns: columnsClasses, gap: gapClasses },
};

/** The Props of the Grid: the source of their values and defaults. */
export const gridProps = {
    columns: {
        type: "enum",
        values: Object.keys(columnsClasses) as GridColumnsType[],
        default: "3",
    },
    gap: {
        type: "enum",
        values: Object.keys(gapClasses) as GridGapType[],
        default: "md",
    },
} as const;

/** The Grid: lays any children out in equal columns. */
export const gridDefinition: ComponentDefinitionType<typeof gridProps> =
    /* @__PURE__ */ defineComponent({
        name: "Grid",
        description: "Lays its children out in equal columns.",
        pattern: "static",
        parts: { root: { element: "div" } },
        children: "any",
        props: gridProps,
        classes: gridClasses,
    });

/**
 * Gives the classes of a Grid for one number of columns and one gap.
 *
 * @example
 * gridClassName({ columns: "3", gap: "md" });
 * @see {@link gridDefinition} The Definition of the Grid.
 */
export function gridClassName(input: {
    /** The columns on a wide page. */
    readonly columns: GridColumnsType;
    /** The space between cells. */
    readonly gap: GridGapType;
}): string {
    return classNameOf(gridClasses, input);
}
