/**
 * The state of a DataTable: which rows it shows, in what order, and which are
 * chosen. The table and the controls around it are drawn from it.
 */

import { useState, type ReactNode } from "react";
import { moveItem } from "@sgx4u/array";
import { arrangeRows } from "../core/table-rows.js";
import type {
    CellValueType,
    RowFilterType,
    SortType,
} from "../core/table-rows.js";
import type { DataTablePinType } from "../core/data-table-definition.js";

/**
 * How a column is filtered in `DataTableFilters`: by words it holds, by the smallest
 * number, or by checkboxes, one for each value of the column.
 */
export type DataTableFilterKindType = "text" | "number" | "choice";

/** One column of a DataTable. */
export type DataTableColumnType<Row> = {
    /** Its id, different from every other. */
    readonly id: string;
    /** Its name, which stands above it. */
    readonly header: string;
    /**
     * Gives what a row holds in it, which is sorted and searched. Without it the
     * column is neither, as one with buttons. A `Date` is written as a day in the
     * time zone it is drawn in, which on a server may be another one than the
     * reader's. React then draws the table a second time in the browser; a
     * `text` with a fixed time zone keeps both the same. A day without a time is
     * better a string, such as `"2026-12-26"`.
     */
    readonly value?: ((row: Row) => CellValueType) | undefined;
    /** Gives the words of a cell, which are searched in place of the value. */
    readonly text?: ((row: Row) => string) | undefined;
    /** Draws a cell. Without it the cell shows its words, or else its value. */
    readonly draw?: ((row: Row) => ReactNode) | undefined;
    /**
     * Whether its cells stand at the end, as numbers do.
     *
     * @defaultValue `false`
     */
    readonly alignEnd?: boolean | undefined;
    /**
     * How `DataTableFilters` filters it: `text` has a field for words, `number`
     * a field for the smallest number, with buttons to go up and down, and `choice` a
     * checkbox for each value, also for a chosen one that no row holds. Give `choice`
     * to a column with few values.
     *
     * @defaultValue `"text"`
     */
    readonly filter?: DataTableFilterKindType | undefined;
    /** Its width, in pixels, or as wide as what it holds. */
    readonly width?: number | undefined;
    /**
     * The side it stands at, and stays at while the others scroll. Several on one
     * side stand beside each other.
     */
    readonly pin?: DataTablePinType | undefined;
};

/** What `useDataTable` starts with. */
export type DataTableInputType<Row> = {
    /** The rows. */
    readonly rows: readonly Row[];
    /** The columns, in order. */
    readonly columns: readonly DataTableColumnType<Row>[];
    /** Gives the id of a row, different from every other. */
    readonly idOf: (row: Row) => string;
    /** How many rows one page has. All rows are on one page without it. */
    readonly pageSize?: number | undefined;
    /**
     * The columns the rows are ordered by at first.
     *
     * @defaultValue `[]`
     */
    readonly defaultSort?: readonly SortType[] | undefined;
    /**
     * The ids of the columns that are hidden at first.
     *
     * @defaultValue `[]`
     */
    readonly defaultHidden?: readonly string[] | undefined;
};

/** The state of a DataTable, and what changes it. */
export type DataTableType<Row> = {
    /** Every column, in the order it stands in. */
    readonly columns: readonly DataTableColumnType<Row>[];
    /** Moves a column to the place of another one, both by their ids. */
    readonly moveColumn: (column: string, to: string) => void;
    /**
     * Unpins a pinned column, which goes back to its place, or pins another one:
     * to `side`, or else to the side of its `pin`, or else to the start.
     */
    readonly togglePin: (column: string, side?: DataTablePinType) => void;
    /** The columns that are shown. */
    readonly shownColumns: readonly DataTableColumnType<Row>[];
    /** Every row, with no regard to the search and the filters. */
    readonly allRows: readonly Row[];
    /** The rows that fit the search and the filters, in order. */
    readonly found: readonly Row[];
    /** The rows of the current page. */
    readonly rows: readonly Row[];
    /** Gives the id of a row. */
    readonly idOf: (row: Row) => string;
    /** The columns the rows are ordered by. */
    readonly sort: readonly SortType[];
    /**
     * Orders by a column: first up, then down, then not at all. With `add` the
     * other columns still count, before it.
     */
    readonly sortBy: (column: string, add: boolean) => void;
    /** The words of the search. */
    readonly search: string;
    /** Changes the search, and goes to the first page. */
    readonly setSearch: (search: string) => void;
    /**
     * The filter of each column, by its id: words its cells have to hold, a
     * list of values of which they have to be one, or the smallest number.
     */
    readonly filters: Readonly<Record<string, RowFilterType>>;
    /** Changes the filter of a column, and goes to the first page. */
    readonly setFilter: (column: string, filter: RowFilterType) => void;
    /** The ids of the hidden columns. */
    readonly hidden: readonly string[];
    /** Shows or hides columns. */
    readonly setHidden: (hidden: readonly string[]) => void;
    /** The current page, from 1. */
    readonly page: number;
    /** How many pages there are, at least 1. */
    readonly pageCount: number;
    /** Goes to a page. */
    readonly setPage: (page: number) => void;
    /** The ids of the chosen rows, also of those that are not shown. */
    readonly picked: readonly string[];
    /** Chooses rows. */
    readonly setPicked: (picked: readonly string[]) => void;
};

/**
 * Holds the state of a DataTable. The parts of it are drawn from what it returns:
 * the table, the search, the choice of columns and the pages.
 *
 * @example
 * const table = useDataTable({
 *     rows: people,
 *     idOf: (person) => person.email,
 *     columns: [
 *         { id: "name", header: "Name", value: (person) => person.name },
 *     ],
 *     pageSize: 20,
 * });
 *
 * return (
 *     <>
 *         <DataTableSearch table={table} />
 *         <DataTable caption="People" table={table} />
 *         <DataTablePages table={table} />
 *     </>
 * );
 */
export function useDataTable<Row>(
    input: DataTableInputType<Row>,
): DataTableType<Row> {
    const { idOf, defaultSort = [], defaultHidden = [] } = input;
    const { pageSize = Infinity } = input;
    const [sort, setSort] = useState(defaultSort);
    const [search, setSearch] = useState("");
    const [filters, setFilters] = useState<
        Readonly<Record<string, RowFilterType>>
    >({});
    const [hidden, setHidden] = useState(defaultHidden);
    const [order, setOrder] = useState<readonly string[]>([]);
    const [pins, setPins] = useState<
        Readonly<Record<string, DataTablePinType | undefined>>
    >({});
    const [asked, setPage] = useState(1);
    const [picked, setPicked] = useState<readonly string[]>([]);

    /** Puts the columns in an order. A new one comes after those that were moved. */
    const inOrder = (
        places: readonly string[],
    ): readonly DataTableColumnType<Row>[] => {
        const placeOf = ({ id }: DataTableColumnType<Row>): number =>
            places.includes(id) ? places.indexOf(id) : places.length;

        return [...input.columns].sort(
            (one, other) => placeOf(one) - placeOf(other),
        );
    };
    const columns = inOrder(order)
        .map((column) =>
            Object.hasOwn(pins, column.id)
                ? { ...column, pin: pins[column.id] }
                : column,
        )
        .sort((one, other) => sideOf(one) - sideOf(other));
    const byId = new Map(columns.map((column) => [column.id, column]));
    const found = arrangeRows({
        rows: input.rows,
        columns: columns
            .filter((column) => column.value !== undefined)
            .map((column) => column.id),
        valueOf: (row, column) => byId.get(column)?.value?.(row),
        textOf: (row, column) =>
            cellText(byId.get(column) as DataTableColumnType<Row>, row),
        search,
        // The filter of a column that is gone would hide rows with no way back.
        filters: Object.fromEntries(
            Object.entries(filters).filter(([column]) => byId.has(column)),
        ),
        sort,
    });
    const pageCount = Math.max(1, Math.ceil(found.length / pageSize));
    // A search or fewer rows can leave the page that was asked for empty.
    const page = Math.min(asked, pageCount);

    return {
        columns,
        moveColumn(column, to) {
            setOrder((now) => {
                const ids = inOrder(now).map(({ id }) => id);

                return moveItem({
                    array: ids,
                    from: ids.indexOf(column),
                    to: ids.indexOf(to),
                });
            });
        },
        togglePin(id, side) {
            const own = input.columns.find((column) => column.id === id)?.pin;
            setPins((now) => {
                const pin = Object.hasOwn(now, id) ? now[id] : own;

                return {
                    ...now,
                    [id]:
                        pin === undefined
                            ? (side ?? own ?? "start")
                            : undefined,
                };
            });
        },
        shownColumns: columns.filter((column) => !hidden.includes(column.id)),
        allRows: input.rows,
        found,
        rows:
            pageSize === Infinity
                ? found
                : found.slice((page - 1) * pageSize, page * pageSize),
        idOf,
        sort,
        sortBy(column, add) {
            setSort((now) => {
                const old = now.find((one) => one.column === column);
                const others = add
                    ? now.filter((one) => one.column !== column)
                    : [];

                return old?.descending === true
                    ? others
                    : [...others, { column, descending: old !== undefined }];
            });
        },
        search,
        setSearch(next) {
            setSearch(next);
            setPage(1);
        },
        filters,
        setFilter(column, filter) {
            setFilters((now) => ({ ...now, [column]: filter }));
            setPage(1);
        },
        hidden,
        setHidden,
        page,
        pageCount,
        setPage,
        picked,
        setPicked,
    };
}

/** Orders the columns by where they stand: at the start, between, at the end. */
function sideOf({
    pin,
}: {
    readonly pin?: DataTablePinType | undefined;
}): number {
    return pin === undefined ? 0 : pin === "start" ? -1 : 1;
}

/** Gives the words of a cell: its `text`, or else its value. */
export function cellText<Row>(
    { text, value }: DataTableColumnType<Row>,
    row: Row,
): string {
    if (text !== undefined) return text(row);

    const held = value?.(row);

    return held instanceof Date
        ? held.toLocaleDateString("en")
        : (held?.toString() ?? "");
}
