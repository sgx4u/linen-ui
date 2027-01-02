import { expect, test } from "vitest";
import {
    arrangeRows,
    type CellValueType,
    type SortType,
} from "../table-rows.js";

type RowType = Record<string, CellValueType>;

type OptionsType = Pick<
    Parameters<typeof arrangeRows<RowType>>[0],
    "search" | "filters" | "sort"
>;

const rows: RowType[] = [
    { id: 1, name: "item 10", team: "Red", age: 30 },
    { id: 2, name: "item 2", team: "blue", age: -5 },
    { id: 3, name: "Item 1", team: "red", age: null },
    { id: 4, name: "other", team: "", age: 30 },
    { id: 5, name: undefined, team: "Blue", age: 0 },
];

/** The ids of the rows, arranged. */
function ids(options: OptionsType): CellValueType[] {
    return arrangeRows<RowType>({
        rows,
        columns: ["name", "team"],
        valueOf: (row, column) => row[column],
        ...options,
    }).map((row) => row["id"]);
}

test.each<[OptionsType, number[]]>([
    [{}, [1, 2, 3, 4, 5]],
    [{ search: "   " }, [1, 2, 3, 4, 5]],
    [{ search: " RED " }, [1, 3]],
    [{ search: "item" }, [1, 2, 3]],
    // The search does not look in a column it was not given.
    [{ search: "30" }, []],
    [{ filters: { age: "30" } }, [1, 4]],
    [{ filters: { age: " " } }, [1, 2, 3, 4, 5]],
    [{ filters: { team: "blue" }, search: "item" }, [2]],
    [{ filters: { team: "blue", age: "0" } }, [5]],
    // A list asks for the whole value, and for its case.
    [{ filters: { team: [] } }, [1, 2, 3, 4, 5]],
    [{ filters: { team: ["red"] } }, [3]],
    [{ filters: { team: ["red", "Red"] } }, [1, 3]],
    [{ filters: { age: ["0"] } }, [5]],
])("%o keeps the rows %j", (options, result) => {
    expect(ids(options)).toEqual(result);
});

test.each<[SortType[], number[]]>([
    [[{ column: "name", descending: false }], [3, 2, 1, 4, 5]],
    [[{ column: "name", descending: true }], [4, 1, 2, 3, 5]],
    [[{ column: "age", descending: false }], [2, 5, 1, 4, 3]],
    [[{ column: "age", descending: true }], [1, 4, 5, 2, 3]],
    [
        [
            { column: "team", descending: false },
            { column: "age", descending: true },
        ],
        [5, 2, 1, 3, 4],
    ],
    // Cells that are both empty leave the order to the next column.
    [
        [
            { column: "nothing", descending: false },
            { column: "age", descending: false },
        ],
        [2, 5, 1, 4, 3],
    ],
])("the order %j gives the rows %j", (sort, result) => {
    expect(ids({ sort })).toEqual(result);
});

test("a smallest number keeps that one and those above it, and no cell without a number", () => {
    const sizes: RowType[] = [{ size: 9 }, { size: 10 }, { size: "11" }, {}];

    expect(
        arrangeRows<RowType>({
            rows: sizes,
            columns: [],
            valueOf: (row, id) => row[id],
            filters: { size: { min: 10 } },
        }),
    ).toEqual([{ size: 10 }]);
});

test("dates, yes or no and mixed numbers and words are in order, and the rows given stay", () => {
    const mixed: RowType[] = [
        { when: new Date(2027, 0, 1), done: true, size: "10" },
        { when: new Date(2026, 0, 1), done: false, size: 9 },
    ];
    for (const column of ["when", "done", "size"]) {
        const sorted = arrangeRows<RowType>({
            rows: mixed,
            columns: [],
            valueOf: (row, id) => row[id],
            sort: [{ column, descending: false }],
        });

        expect(sorted).toEqual([mixed[1], mixed[0]]);
    }
    expect(mixed[0]?.["size"]).toBe("10");
});
