/**
 * The module of the DataTable: its Parts, arranged as a search, a table of text
 * and its pages. A DataTable Node in a Page document renders through it.
 */

import type { ComponentPropsWithRef, ReactElement } from "react";
import { chunk } from "@sgx4u/array";
import { cn } from "linen-ui";
import { numberIn } from "linen-ui/react";
import {
    DataTablePages,
    DataTableSearch,
    rowCountText,
    type DataTablePagesPropsType,
    type DataTableSearchPropsType,
} from "../../../elements/data-table/react/data-table-controls.js";
import {
    DataTable,
    type DataTablePropsType,
} from "../../../elements/data-table/react/data-table.js";
import { VisuallyHidden } from "../../../elements/visually-hidden/react/visually-hidden.js";
import { useDataTable } from "../../../elements/data-table/react/use-data-table.js";

/**
 * The Props of a `DataTableModule`: its text, what its Parts show, and every other
 * one of the `div` around them.
 */
export type DataTableModulePropsType = Omit<
    ComponentPropsWithRef<"div">,
    "children"
> & {
    /** The accessible name of the table. */
    readonly caption: string;
    /** The names of the columns, in order. */
    readonly columns: readonly string[];
    /** The cells in order, row after row, as one flat list. */
    readonly rows: readonly string[];
    /** How many rows one page has. All rows are on one page without it. */
    readonly pageSize?: number | undefined;
    /**
     * Whether every second row has a fill, so a long row is easy to follow.
     * @defaultValue `false`
     */
    readonly striped?: boolean | undefined;
    /**
     * Fades the edges that hide columns, in place of the scrollbar at the
     * bottom. A click of the mouse on a fade scrolls toward it, and a
     * finger goes through it.
     * @defaultValue `false`
     */
    readonly scrollHint?: boolean | undefined;
    /** More Props for the search field. */
    readonly searchProps?:
        Omit<DataTableSearchPropsType<never>, "table"> | undefined;
    /** More Props for the table. */
    readonly tableProps?:
        Omit<DataTablePropsType<never>, "table" | "caption"> | undefined;
    /** More Props for the pages, which are drawn with a `pageSize`. */
    readonly pagesProps?:
        Omit<DataTablePagesPropsType<never>, "table"> | undefined;
};

/**
 * Renders a table of text that the reader searches, sorts and goes through page by
 * page. A column with only numbers sorts as numbers and stands at the end.
 *
 * @example
 * <DataTableModule
 *     caption="Prices"
 *     columns={["Item", "Price"]}
 *     rows={["Tea", "2", "Coffee", "10"]}
 *     pageSize={20}
 * />
 * @see useDataTable, and `DataTable`, for rows and controls of your own.
 */
export function DataTableModule({
    caption,
    columns,
    rows,
    pageSize,
    striped,
    scrollHint,
    searchProps,
    tableProps,
    pagesProps,
    className,
    ...root
}: DataTableModulePropsType): ReactElement {
    const body = chunk({ array: rows, size: columns.length || 1 }).map(
        (cells, index) => ({
            id: String(index),
            cells,
        }),
    );
    const table = useDataTable<(typeof body)[number]>({
        rows: body,
        idOf: (row) => row.id,
        columns: columns.map((header, index) => {
            const textOf = ({ cells }: (typeof body)[number]): string =>
                cells[index] ?? "";
            const filled = body.map(textOf).filter((cell) => cell !== "");
            const isNumber =
                filled.length > 0 &&
                filled.every((cell) => numberIn(cell) !== undefined);

            return {
                id: String(index),
                header,
                value: (row) =>
                    isNumber ? numberIn(textOf(row)) : textOf(row),
                text: textOf,
                alignEnd: isNumber,
            };
        }),
        pageSize,
    });

    return (
        <div
            data-slot="data-table-module"
            {...root}
            className={cn("flex w-full flex-col gap-3", className)}
        >
            <DataTableSearch
                table={table}
                {...searchProps}
                className={cn("max-w-60", searchProps?.className)}
            />
            <DataTable
                table={table}
                caption={caption}
                striped={striped}
                scrollHint={scrollHint}
                {...tableProps}
            />
            {pageSize !== undefined ? (
                <DataTablePages table={table} {...pagesProps} />
            ) : (
                // Without the pages, nothing else says what a search found.
                <VisuallyHidden role="status">
                    {(pagesProps?.countText ?? rowCountText)(
                        table.found.length,
                        table.picked.length,
                    )}
                </VisuallyHidden>
            )}
        </div>
    );
}
