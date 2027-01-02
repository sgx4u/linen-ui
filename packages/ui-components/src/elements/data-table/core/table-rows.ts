/** The search, the filters and the order of the rows of a table. */

/** What a cell holds, to compare and to search. */
export type CellValueType = string | number | boolean | Date | null | undefined;

/**
 * The filter of one column: words a cell has to hold, a list of values of which it
 * has to be one, or the smallest number it can be. With no words or no values it
 * keeps every row.
 */
export type RowFilterType =
    | string
    | readonly string[]
    | {
          /** The smallest number that stays. A cell with no number does not. */
          readonly min: number;
      };

/** One column the rows are ordered by. */
export type SortType = {
    /** The id of the column. */
    readonly column: string;
    /** Whether the largest comes first. */
    readonly descending: boolean;
};

/** Numbers in words are in their order too, so `item 2` is before `item 10`. */
const words = /* @__PURE__ */ new Intl.Collator("en", {
    numeric: true,
    sensitivity: "base",
});

/** Whether a cell holds nothing. */
function isEmpty(value: CellValueType): value is null | undefined | "" {
    return value === null || value === undefined || value === "";
}

/** Whether a filter keeps every row. */
export function isFilterEmpty(filter: RowFilterType): boolean {
    if (typeof filter === "string") return filter.trim() === "";

    return "length" in filter && filter.length === 0;
}

/** Orders two cells that hold something. */
function compare(
    one: NonNullable<CellValueType>,
    other: NonNullable<CellValueType>,
): number {
    return typeof one === "string" || typeof other === "string"
        ? words.compare(String(one), String(other))
        : Number(one) - Number(other);
}

/**
 * Gives the rows that fit the search and the filters, in the order asked for.
 *
 * The search looks in every column of `columns` and a filter in its own, both with
 * no regard to upper case. A later column of `sort` orders the rows that are equal
 * in the earlier ones, and rows equal in all keep their order. A cell with nothing
 * comes last either way. The rows given are not changed.
 *
 * @example
 * arrangeRows({
 *     rows: people,
 *     columns: ["name", "age"],
 *     valueOf: (person, column) => person[column],
 *     search: "ada",
 *     sort: [{ column: "age", descending: true }],
 * });
 */
export function arrangeRows<Row>(input: {
    /** The rows. */
    readonly rows: readonly Row[];
    /** The ids of the columns the search looks in. */
    readonly columns: readonly string[];
    /** Gives what a row holds in a column. */
    readonly valueOf: (row: Row, column: string) => CellValueType;
    /**
     * Gives what the search and the filters look at in a column, when it is not
     * the value: `1,200` for the number 1200.
     *
     * @defaultValue `valueOf`
     */
    readonly textOf?: (row: Row, column: string) => CellValueType;
    /**
     * The words a row has to hold.
     *
     * @defaultValue `""`
     */
    readonly search?: string;
    /**
     * The filter of a column, by its id.
     *
     * @defaultValue `{}`
     */
    readonly filters?: Readonly<Record<string, RowFilterType>>;
    /**
     * The columns the rows are ordered by, the most important first.
     *
     * @defaultValue `[]`
     */
    readonly sort?: readonly SortType[];
}): Row[] {
    const { rows, columns, valueOf, search = "", filters = {} } = input;
    const { textOf = valueOf, sort = [] } = input;
    /** Whether a cell holds these words. */
    const holds = (row: Row, column: string, text: string): boolean => {
        const value = textOf(row, column);

        return (
            !isEmpty(value) &&
            String(value).toLowerCase().includes(text.trim().toLowerCase())
        );
    };

    /** Whether a cell is one of these values. */
    const isOneOf = (
        row: Row,
        column: string,
        values: readonly string[],
    ): boolean => {
        const value = valueOf(row, column) ?? textOf(row, column);

        return values.some((one) => one === String(value));
    };

    /** Whether a cell fits the filter of its column. */
    const fits = (row: Row, column: string, filter: RowFilterType): boolean => {
        if (isFilterEmpty(filter)) return true;
        if (typeof filter === "string") return holds(row, column, filter);
        if ("length" in filter) return isOneOf(row, column, filter);

        const value = valueOf(row, column);

        return typeof value === "number" && value >= filter.min;
    };

    return rows
        .filter(
            (row) =>
                (search.trim() === "" ||
                    columns.some((column) => holds(row, column, search))) &&
                Object.entries(filters).every(([column, filter]) =>
                    fits(row, column, filter),
                ),
        )
        .sort((one, other) => {
            for (const { column, descending } of sort) {
                const left = valueOf(one, column);
                const right = valueOf(other, column);
                if (isEmpty(left) || isEmpty(right)) {
                    const order =
                        Number(isEmpty(left)) - Number(isEmpty(right));
                    if (order !== 0) return order;
                    continue;
                }
                const order = compare(left, right);
                if (order !== 0) return descending ? -order : order;
            }

            return 0;
        });
}
