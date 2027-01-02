/**
 * The styled DataTable's Definition.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** The side of a DataTable a column stays at while the others scroll. */
export type DataTablePinType = keyof typeof dataTablePinnedSideClasses;

const dataTableClasses = {
    base: "relative w-full overflow-auto rounded-xl border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
};

const dataTableSortClasses = {
    base: "inline-flex cursor-pointer items-center gap-1 rounded-md font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
};

const dataTableMovableClasses = {
    // The clip leaves the line between two rows free, so the table's own shows.
    base: "data-[state=dragging]:relative data-[state=dragging]:z-10 data-[state=dragging]:cursor-grabbing data-[state=dragging]:bg-glass data-[state=dragging]:backdrop-blur-[3px] data-[state=dragging]:[clip-path:inset(1px_0)]",
};

const dataTableLiftClasses = {
    // An outline is around the cells, and does not make the table wider.
    base: "pointer-events-none absolute z-5 shadow-2xl outline outline-muted",
};

const dataTableSlotClasses = {
    base: "pointer-events-none absolute border border-dashed border-primary bg-muted-accent transition-transform duration-normal ease-appear motion-reduce:transition-none",
};

const dataTableGripClasses = {
    base: "-ms-1 me-0.5 inline-flex cursor-grab rounded-md align-middle text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
};

// Several on one side are put beside each other by a style of the cell.
const dataTablePinnedSideClasses = {
    start: "inset-s-0",
    end: "inset-e-0",
} as const;

const dataTablePinnedClasses = {
    base: "sticky z-10 bg-background",
    variants: { side: dataTablePinnedSideClasses },
};

/** The fill of a row, by what it is. Every second row of a striped table is `even`. */
const dataTableRowClasses = {
    plain: "",
    even: "bg-muted-accent",
    picked: "bg-muted-light",
} as const;

/** The Props of the DataTable: the source of their values and defaults. */
export const dataTableProps = {
    caption: { type: "text", required: true },
    columns: { type: "text-list", required: true },
    rows: { type: "text-list", required: true },
    pageSize: { type: "number", min: 1, whole: true },
    striped: { type: "boolean", default: false },
    scrollHint: { type: "boolean", default: false },
} as const;

/**
 * The DataTable: a Table with rows that are sorted, searched and shown page by
 * page.
 */
export const dataTableDefinition: ComponentDefinitionType<
    typeof dataTableProps
> = /* @__PURE__ */ defineComponent({
    name: "DataTable",
    description: "Rows to sort, search and go through page by page.",
    pattern: "static",
    parts: { root: { element: "table" }, sort: { element: "button" } },
    props: dataTableProps,
    classes: dataTableClasses,
});

/**
 * Gives the classes of the box a DataTable scrolls in.
 *
 * @example
 * dataTableClassName();
 * @see {@link dataTableDefinition} The Definition of the DataTable.
 */
export function dataTableClassName(): string {
    return classNameOf(dataTableClasses);
}

/**
 * Gives the classes of the name of a column that can be sorted.
 *
 * @example
 * dataTableSortClassName();
 * @see {@link dataTableDefinition} The Definition of the DataTable.
 */
export function dataTableSortClassName(): string {
    return classNameOf(dataTableSortClasses);
}

/**
 * Gives the classes of the cells of a column that stays in view.
 *
 * @example
 * dataTablePinnedClassName("start");
 * @see {@link dataTableDefinition} The Definition of the DataTable.
 */
export function dataTablePinnedClassName(side: DataTablePinType): string {
    return classNameOf(dataTablePinnedClasses, { side });
}

/**
 * Gives the classes of the cells of a column that can be dragged: how they look
 * while they are.
 *
 * @example
 * dataTableMovableClassName();
 * @see {@link dataTableDefinition} The Definition of the DataTable.
 */
export function dataTableMovableClassName(): string {
    return classNameOf(dataTableMovableClasses);
}

/**
 * Gives the classes of the small handle before the name of a column.
 *
 * @example
 * dataTableGripClassName();
 * @see {@link dataTableDefinition} The Definition of the DataTable.
 */
export function dataTableGripClassName(): string {
    return classNameOf(dataTableGripClasses);
}

/**
 * Gives the classes of the sheet under a column that is dragged, which lifts it
 * off the table with a shadow.
 *
 * @example
 * dataTableLiftClassName();
 * @see {@link dataTableDefinition} The Definition of the DataTable.
 */
export function dataTableLiftClassName(): string {
    return classNameOf(dataTableLiftClasses);
}

/**
 * Gives the classes of the slot a dragged column lands in.
 *
 * @example
 * dataTableSlotClassName();
 * @see {@link dataTableDefinition} The Definition of the DataTable.
 */
export function dataTableSlotClassName(): string {
    return classNameOf(dataTableSlotClasses);
}

/**
 * Gives the classes of the fill of a row: `even` for every second one of a striped
 * table, `picked` for one that is chosen, and `plain` for the others.
 *
 * @example
 * dataTableRowClassName("even");
 * @see {@link dataTableClassName} Gives those of the box around the table.
 */
export function dataTableRowClassName(
    fill: keyof typeof dataTableRowClasses,
): string {
    return dataTableRowClasses[fill];
}
