/**
 * The module of the Table: its Parts, arranged from a caption, the columns and
 * the cells. A Table Node in a Page document renders through it.
 */

import type { ReactElement } from "react";
import { isDrawn } from "linen-ui/react";
import { chunk } from "@sgx4u/array";
import {
    Table,
    TableBody,
    TableCaption,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
    type TableCaptionPropsType,
    type TablePartPropsType,
    type TablePropsType,
    type TableRowPropsType,
} from "../../../elements/table/react/table.js";

/** The Props of a `TableModule`: those of a `Table`, and what its Parts show. */
export type TableModulePropsType = Omit<TablePropsType, "children"> & {
    /** The accessible name of the table, shown below the rows. */
    readonly caption?: string | undefined;
    /**
     * The column headers, in order.
     *
     * @defaultValue `[]`
     */
    readonly columns?: readonly string[] | undefined;
    /**
     * The body cells in order, row after row, as one flat list.
     *
     * @defaultValue `[]`
     */
    readonly rows?: readonly string[] | undefined;
    /** More Props for the caption. */
    readonly captionProps?: TableCaptionPropsType | undefined;
    /** More Props for the header row group. */
    readonly headerProps?: TablePartPropsType | undefined;
    /** More Props for the body row group. */
    readonly bodyProps?: TablePartPropsType | undefined;
    /** More Props for each body row. */
    readonly rowProps?: TableRowPropsType | undefined;
};

/**
 * Renders a whole Table: a caption, one header row and the body rows.
 *
 * `caption` is the accessible name; without it, give an `aria-label`. Each
 * body row takes as many cells from `rows` as there are `columns`, so a
 * short last row keeps the cells it has; with no columns, each value is
 * its own row. No header row is drawn without columns, and no body
 * without rows. A footer is left out: compose `TableFooter` by hand when a
 * totals row is needed.
 *
 * @example
 * <TableModule
 *     caption="Prices"
 *     columns={["Item", "Price"]}
 *     rows={["Tea", "2", "Coffee", "3"]}
 * />
 * @see {@link Table} Composes the Parts by hand.
 */
export function TableModule({
    caption,
    columns = [],
    rows = [],
    captionProps,
    headerProps,
    bodyProps,
    rowProps,
    ...root
}: TableModulePropsType): ReactElement {
    const body = chunk({ array: rows, size: columns.length || 1 });

    return (
        <Table {...root}>
            {isDrawn(caption) && (
                <TableCaption {...captionProps}>{caption}</TableCaption>
            )}
            {columns.length === 0 ? null : (
                <TableHeader {...headerProps}>
                    <TableRow>
                        {columns.map((column, index) => (
                            <TableHead key={index}>{column}</TableHead>
                        ))}
                    </TableRow>
                </TableHeader>
            )}
            {body.length === 0 ? null : (
                <TableBody {...bodyProps}>
                    {body.map((row, rowIndex) => (
                        <TableRow key={rowIndex} {...rowProps}>
                            {row.map((cell, cellIndex) => (
                                <TableCell key={cellIndex}>{cell}</TableCell>
                            ))}
                        </TableRow>
                    ))}
                </TableBody>
            )}
        </Table>
    );
}
