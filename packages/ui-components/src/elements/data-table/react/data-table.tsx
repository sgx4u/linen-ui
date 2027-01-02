/**
 * The rows of the styled DataTable: those of `useDataTable`, with names that sort and boxes
 * that choose.
 */

import {
    Fragment,
    useEffect,
    useId,
    useLayoutEffect,
    useRef,
    useState,
    type ComponentPropsWithRef,
    type CSSProperties,
    type ReactElement,
} from "react";
import {
    ArrowDown,
    ArrowUp,
    ChevronsUpDown,
    GripVertical,
    Pin,
    PinOff,
} from "lucide-react";
import { cn, isRtl, visibleWindow } from "linen-ui";
import { Slot, useOverflow } from "linen-ui/react";
import { dragColumn } from "../core/column-drag.js";
import {
    dataTableClassName,
    dataTableGripClassName,
    dataTableMovableClassName,
    dataTablePinnedClassName,
    dataTableProps,
    dataTableRowClassName,
    dataTableSortClassName,
    type DataTablePinType,
} from "../core/data-table-definition.js";
import {
    tableClassName,
    tableHintClassName,
    tablePartClassName,
    type TableDensityType,
} from "../../table/core/table-definition.js";
import { Button } from "../../button/react/button.js";
import { Checkbox } from "../../checkbox/react/checkbox.js";
import { Loader } from "../../loader/react/loader.js";
import { ScrollAreaHints } from "../../scroll-area/react/scroll-area.js";
import { VisuallyHidden } from "../../visually-hidden/react/visually-hidden.js";
import { cellText } from "./use-data-table.js";
import type { DataTableColumnType, DataTableType } from "./use-data-table.js";

/** The Props of a `DataTable`, and every other one of a `div`. */
export type DataTablePropsType<Row> = Omit<
    ComponentPropsWithRef<"div">,
    "children"
> & {
    /** The state, from `useDataTable`. */
    readonly table: DataTableType<Row>;
    /** The accessible name of the table. */
    readonly caption: string;
    /**
     * The text size and the space in a cell: `spacious`, `comfortable`
     * or `compact`.
     * @defaultValue `"comfortable"`
     */
    readonly density?: TableDensityType | undefined;
    /**
     * Whether every second row has a fill, so a long row is easy to follow.
     * @defaultValue `false`
     */
    readonly striped?: boolean | undefined;
    /**
     * Fades the edges that hide columns, in place of the scrollbar at the
     * bottom. A click of the mouse on a fade scrolls toward it, and a finger
     * goes through it. A pinned column has no fade over it. Then `className`
     * and `style` go to the box around both.
     * @defaultValue `false`
     */
    readonly scrollHint?: boolean | undefined;
    /**
     * Whether each row has a box to choose it.
     * @defaultValue `false`
     */
    readonly pickable?: boolean | undefined;
    /**
     * Whether the columns can be put in another order: by dragging the name of a
     * column, or with the left and right arrow keys on the handle before it. A
     * column with a `pin` stays, and the others stay on their side of it.
     * @defaultValue `false`
     */
    readonly reorderable?: boolean | undefined;
    /**
     * Whether each column has a button that pins it to a side of the table, and
     * unpins it.
     * @defaultValue `false`
     */
    readonly pinnable?: boolean | undefined;
    /**
     * The height the rows scroll in, in pixels. The names of the columns stay in
     * view then.
     */
    readonly height?: number | undefined;
    /**
     * The height of every row, in pixels. With a `height` too, only the rows in
     * view are drawn, which keeps thousands of them fast.
     */
    readonly rowHeight?: number | undefined;
    /**
     * Runs when the last row comes into view, to load more. While it stays in
     * view it runs again after each load that brought rows, also when the search
     * or a filter hides them, so a word that no row holds can load everything.
     * It stops at a load that brought none, and at a full page with another one
     * after it. Set `loading` during a load, so it does not run then.
     */
    readonly onEndReached?: (() => void) | undefined;
    /**
     * Whether more rows are on their way.
     * @defaultValue `false`
     */
    readonly loading?: boolean | undefined;
    /**
     * What shows when there are no rows.
     * @defaultValue `"Nothing to show"`
     */
    readonly empty?: string | undefined;
    /** The words only a screen reader hears, for another language. */
    readonly labels?: Partial<DataTableLabelsType> | undefined;
};

/** The words of a DataTable that only a screen reader hears. */
export type DataTableLabelsType = {
    /** Says that more rows are coming. */
    readonly loading: string;
    /** Names the box that chooses every row. */
    readonly chooseAll: string;
    /** Names the box that chooses a row, before the first cell of the row. */
    readonly chooseRow: string;
    /** Names the handle of a column, before the name of the column. */
    readonly move: string;
    /** Names the button that pins a column, before the name of the column. */
    readonly pin: string;
    /** Names the button that unpins a column. */
    readonly unpin: string;
};

const english: DataTableLabelsType = {
    loading: "Loading rows",
    chooseAll: "Choose all rows",
    chooseRow: "Choose the row",
    move: "Move the column",
    pin: "Pin the column",
    unpin: "Unpin the column",
};

/** What the attribute says about the order of a column. */
const orders = { up: "ascending", down: "descending" } as const;

/**
 * Renders the rows of a table.
 *
 * A press on the name of a column sorts by it: up, then down, then not at all.
 * With Shift the columns pressed before still count. The box above the boxes of
 * the rows chooses every row that fits the search. The box of a row is named by
 * its first cell too, so tell the rows apart there.
 *
 * @example
 * <>
 *     <DataTableSearch table={table} />
 *     <DataTableFilters table={table} />
 *     <DataTableColumns table={table} />
 *     <DataTable caption="People" table={table} pickable />
 *     <DataTablePages table={table} />
 * </>
 * @see {@link useDataTable} Holds the state.
 * @see DataTableModule, the whole of it from text.
 */
export function DataTable<Row>({
    table,
    caption,
    density = "comfortable",
    striped = dataTableProps.striped.default,
    scrollHint = dataTableProps.scrollHint.default,
    pickable = false,
    reorderable = false,
    pinnable = false,
    height,
    rowHeight,
    onEndReached,
    loading = false,
    empty = "Nothing to show",
    labels,
    className,
    style,
    onScroll,
    ...props
}: DataTablePropsType<Row>): ReactElement {
    const { shownColumns, allRows, rows, idOf, picked, setPicked } = table;
    const tableId = useId();
    const words = { ...english, ...labels };
    const { ref: watch, overflows } = useOverflow();
    const region = useRef<HTMLDivElement>(null);
    const [offset, setOffset] = useState(0);
    // The row that had the focus last stays when it is scrolled out of view.
    const [held, setHeld] = useState<string>();
    // Where a column went, for a screen reader.
    const [moved, setMoved] = useState("");
    const isWindowed = height !== undefined && rowHeight !== undefined;
    // It can be scrolled before the page is ready to hear it.
    useLayoutEffect(() => {
        if (isWindowed) setOffset((region.current as HTMLElement).scrollTop);
        // The box of the fades draws the table anew.
    }, [isWindowed, scrollHint]);
    const { start, end } = isWindowed
        ? visibleWindow({
              count: rows.length,
              itemSize: rowHeight,
              scrollOffset: offset,
              viewSize: height,
              overscan: 5,
          })
        : { start: 0, end: rows.length };
    const heldAt =
        isWindowed && held !== undefined
            ? rows.findIndex((row) => idOf(row) === held)
            : -1;
    const places = Array.from({ length: end - start }, (_, at) => start + at);
    if (heldAt !== -1 && heldAt < start) places.unshift(heldAt);
    if (heldAt >= end) places.push(heldAt);
    const width = shownColumns.length + Number(pickable);
    const ids = table.found.map(idOf);
    const chosen = new Set(picked);
    const all = ids.length > 0 && ids.every((id) => chosen.has(id));
    // Rows that come behind a full page do not show on it.
    const isLastPage = table.page === table.pageCount;
    // How many rows there were when more were asked for, while the end is in view.
    const askedAt = useRef<number>(undefined);
    // How wide the pinned columns are drawn, for those that stand beside them.
    const [pinWidths, setPinWidths] = useState<
        Readonly<Record<string, number>>
    >({});
    /** Gives how wide some pinned columns are together. */
    const widthOf = (columns: readonly DataTableColumnType<Row>[]): number =>
        columns.reduce(
            (total, column) =>
                total + (pinWidths[column.id] ?? column.width ?? 0),
            0,
        );
    /** Gives the columns that stay at a side. */
    const pinnedAt = (
        side: DataTablePinType,
    ): readonly DataTableColumnType<Row>[] =>
        shownColumns.filter((column) => column.pin === side);
    /** Gives how far from its side a pinned column stays: past those before it. */
    const pinStyle = ({ id, pin }: DataTableColumnType<Row>): CSSProperties => {
        if (pin === undefined) return {};

        const same = pinnedAt(pin);
        const at = same.findIndex((column) => column.id === id);
        const before = pin === "start" ? same.slice(0, at) : same.slice(at + 1);
        const offset = widthOf(before);

        return pin === "start"
            ? { insetInlineStart: offset }
            : { insetInlineEnd: offset };
    };
    /** Moves a shown column to the place of another one, and tells of it. */
    const move = (from: number, to: number): void => {
        const column = shownColumns[from] as DataTableColumnType<Row>;
        table.moveColumn(
            column.id,
            (shownColumns[to] as DataTableColumnType<Row>).id,
        );
        setMoved(
            `${column.header}, ${String(to + 1)} / ${String(shownColumns.length)}`,
        );
    };
    /** A row that holds the place of rows that are not drawn. */
    const space = (count: number): ReactElement | null =>
        count === 0 ? null : (
            <tr
                aria-hidden="true"
                style={{ height: count * (rowHeight as number) }}
            >
                <td data-slot="data-table-space" colSpan={width} />
            </tr>
        );

    const box = (
        <Slot ref={region}>
            <Slot ref={watch}>
                <div
                    data-slot="data-table"
                    role="region"
                    aria-label={caption}
                    // Safari gives a box that scrolls no tab stop of its own.
                    tabIndex={overflows ? 0 : undefined}
                    {...props}
                    className={cn(
                        dataTableClassName(),
                        scrollHint
                            ? [
                                  tableHintClassName(
                                      "region",
                                      height !== undefined,
                                  ),
                                  "border-0",
                              ]
                            : className,
                    )}
                    style={{
                        maxHeight: height,
                        // What gets the focus scrolls out from under a pinned column.
                        scrollPaddingInlineStart: widthOf(pinnedAt("start")),
                        scrollPaddingInlineEnd: widthOf(pinnedAt("end")),
                        ...(!scrollHint && style),
                    }}
                    onScroll={(event) => {
                        onScroll?.(event);
                        if (isWindowed)
                            setOffset(event.currentTarget.scrollTop);
                    }}
                >
                    <table
                        data-slot="data-table-table"
                        className={cn(tableClassName(density), "min-w-max")}
                        aria-rowcount={isWindowed ? rows.length + 1 : undefined}
                        aria-busy={loading || undefined}
                    >
                        <caption className="sr-only">{caption}</caption>
                        <thead
                            data-slot="data-table-header"
                            className={cn(
                                tablePartClassName("header", density),
                                height !== undefined &&
                                    "sticky top-0 z-20 bg-background",
                            )}
                        >
                            <tr
                                data-slot="data-table-row"
                                aria-rowindex={isWindowed ? 1 : undefined}
                                className={tablePartClassName("row", density)}
                            >
                                {pickable && (
                                    <th
                                        data-slot="data-table-head"
                                        scope="col"
                                        className={cn(
                                            tablePartClassName("head", density),
                                            "w-10",
                                        )}
                                    >
                                        <Checkbox
                                            aria-label={words.chooseAll}
                                            checked={all}
                                            indeterminate={
                                                !all &&
                                                ids.some((id) => chosen.has(id))
                                            }
                                            onCheckedChange={(checked) => {
                                                const found = new Set(ids);
                                                const others = picked.filter(
                                                    (id) => !found.has(id),
                                                );
                                                setPicked(
                                                    checked
                                                        ? [...others, ...ids]
                                                        : others,
                                                );
                                            }}
                                        />
                                    </th>
                                )}
                                {shownColumns.map((column, at) => (
                                    <DataTableHead
                                        key={column.id}
                                        column={column}
                                        table={table}
                                        density={density}
                                        pinStyle={pinStyle(column)}
                                        onPinWidth={(pinWidth) => {
                                            setPinWidths((now) => ({
                                                ...now,
                                                [column.id]: pinWidth,
                                            }));
                                        }}
                                        pinLabel={
                                            pinnable
                                                ? `${column.pin === undefined ? words.pin : words.unpin} ${column.header}`
                                                : undefined
                                        }
                                        moving={
                                            reorderable &&
                                            column.pin === undefined
                                                ? {
                                                      label: `${words.move} ${column.header}`,
                                                      at,
                                                      cellsBefore:
                                                          Number(pickable),
                                                      onMove: move,
                                                  }
                                                : undefined
                                        }
                                    />
                                ))}
                            </tr>
                        </thead>
                        <tbody
                            data-slot="data-table-body"
                            className={tablePartClassName("body", density)}
                        >
                            {places.map((place, at) => {
                                const row = rows[place] as Row;
                                const id = idOf(row);
                                const before =
                                    at === 0
                                        ? 0
                                        : (places[at - 1] as number) + 1;
                                const isPicked = chosen.has(id);
                                const fill = isPicked
                                    ? "picked"
                                    : striped && place % 2 === 1
                                      ? "even"
                                      : "plain";
                                // The id of a row may hold a space, which this cannot.
                                const name = `${tableId}-${String(place)}`;

                                return (
                                    <Fragment key={id}>
                                        {space(place - before)}
                                        <tr
                                            data-slot="data-table-row"
                                            data-state={
                                                isPicked
                                                    ? "selected"
                                                    : undefined
                                            }
                                            aria-rowindex={
                                                isWindowed
                                                    ? place + 2
                                                    : undefined
                                            }
                                            onFocus={() => {
                                                if (isWindowed) setHeld(id);
                                            }}
                                            className={cn(
                                                tablePartClassName(
                                                    "row",
                                                    density,
                                                ),
                                                dataTableRowClassName(fill),
                                            )}
                                            style={{ height: rowHeight }}
                                        >
                                            {pickable && (
                                                <td
                                                    data-slot="data-table-cell"
                                                    className={tablePartClassName(
                                                        "cell",
                                                        density,
                                                    )}
                                                >
                                                    <Checkbox
                                                        id={`${name}-box`}
                                                        aria-label={
                                                            words.chooseRow
                                                        }
                                                        aria-labelledby={`${name}-box ${name}-cell`}
                                                        checked={isPicked}
                                                        onCheckedChange={(
                                                            checked,
                                                        ) => {
                                                            setPicked(
                                                                checked
                                                                    ? [
                                                                          ...picked,
                                                                          id,
                                                                      ]
                                                                    : picked.filter(
                                                                          (
                                                                              one,
                                                                          ) =>
                                                                              one !==
                                                                              id,
                                                                      ),
                                                            );
                                                        }}
                                                    />
                                                </td>
                                            )}
                                            {shownColumns.map(
                                                (column, columnAt) => (
                                                    <td
                                                        data-slot="data-table-cell"
                                                        key={column.id}
                                                        id={
                                                            columnAt === 0
                                                                ? `${name}-cell`
                                                                : undefined
                                                        }
                                                        className={cn(
                                                            tablePartClassName(
                                                                "cell",
                                                                density,
                                                            ),
                                                            column.pin !==
                                                                undefined && [
                                                                dataTablePinnedClassName(
                                                                    column.pin,
                                                                ),
                                                                dataTableRowClassName(
                                                                    fill,
                                                                ),
                                                            ],
                                                            reorderable &&
                                                                dataTableMovableClassName(),
                                                            column.alignEnd ===
                                                                true &&
                                                                "text-end tabular-nums",
                                                        )}
                                                        style={pinStyle(column)}
                                                    >
                                                        {drawCell(column, row)}
                                                    </td>
                                                ),
                                            )}
                                        </tr>
                                    </Fragment>
                                );
                            })}
                            {space(rows.length - Math.max(end, heldAt + 1))}
                            {rows.length === 0 && !loading && (
                                <tr>
                                    <td
                                        data-slot="data-table-empty"
                                        colSpan={width}
                                        className="py-10 text-center text-muted-foreground"
                                    >
                                        {empty}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                    {loading && (
                        <div
                            data-slot="data-table-loader"
                            className="flex justify-center p-4"
                            aria-hidden="true"
                        >
                            <Loader />
                        </div>
                    )}
                    {/* It is there before its words, or they would not be heard. */}
                    <VisuallyHidden role="status">
                        {loading
                            ? words.loading
                            : rows.length === 0
                              ? empty
                              : ""}
                    </VisuallyHidden>
                    {reorderable && (
                        <VisuallyHidden role="status">{moved}</VisuallyHidden>
                    )}
                    {onEndReached !== undefined && !loading && (
                        // A new one for each length, so it tells again after each load,
                        // and when the last page comes or goes.
                        <EndMark
                            key={`${String(allRows.length)} ${String(isLastPage)}`}
                            onChange={(isSeen) => {
                                if (!isSeen) {
                                    askedAt.current = undefined;
                                } else if (
                                    askedAt.current === undefined ||
                                    // A load that brought nothing is not asked again.
                                    (isLastPage &&
                                        askedAt.current !== allRows.length)
                                ) {
                                    askedAt.current = allRows.length;
                                    onEndReached();
                                }
                            }}
                        />
                    )}
                </div>
            </Slot>
        </Slot>
    );
    if (!scrollHint) return box;

    return (
        <div
            data-slot="data-table-frame"
            className={cn(
                dataTableClassName(),
                tableHintClassName("frame"),
                className,
            )}
            style={style}
        >
            {box}
            <ScrollAreaHints
                region={region}
                orientation="horizontal"
                behavior="smooth"
                hintProps={(edge) => ({
                    className: tableHintClassName(
                        edge === "left" ? "left" : "right",
                    ),
                })}
                // A pinned column hides nothing.
                style={{
                    marginInlineStart: widthOf(pinnedAt("start")),
                    marginInlineEnd: widthOf(pinnedAt("end")),
                }}
            />
        </div>
    );
}

/** Draws a cell, or writes what the row holds. */
function drawCell<Row>(
    column: DataTableColumnType<Row>,
    row: Row,
): ReturnType<NonNullable<DataTableColumnType<Row>["draw"]>> {
    return column.draw === undefined ? cellText(column, row) : column.draw(row);
}

/** The name of a column, which sorts by it when it holds values. */
function DataTableHead<Row>({
    column,
    table,
    density,
    pinStyle,
    onPinWidth,
    pinLabel,
    moving,
}: {
    /** The column. */
    readonly column: DataTableColumnType<Row>;
    /** The state of the table. */
    readonly table: DataTableType<Row>;
    /** The space in a cell. */
    readonly density: TableDensityType;
    /** Where it stays while the others scroll. */
    readonly pinStyle: CSSProperties;
    /** Runs with its width while it is pinned, and when that changes. */
    readonly onPinWidth: (width: number) => void;
    /** The accessible name of the button that pins it, when there is one. */
    readonly pinLabel: string | undefined;
    /** How the column is moved, when it can be. */
    readonly moving:
        | {
              /** The accessible name of its handle. */
              readonly label: string;
              /** Its place among the shown columns. */
              readonly at: number;
              /** How many cells come before the first column. */
              readonly cellsBefore: number;
              /** Moves a column to the place of another one. */
              readonly onMove: (from: number, to: number) => void;
          }
        | undefined;
}): ReactElement {
    const { id, header, value, width, pin } = column;
    const cell = useRef<HTMLTableCellElement>(null);
    const latest = useRef(onPinWidth);
    useEffect(() => {
        latest.current = onPinWidth;
    });
    useEffect(() => {
        if (pin === undefined) return;

        const head = cell.current as HTMLTableCellElement;
        const watch = new ResizeObserver(() => {
            // Not the rounded width: a gap would show what scrolls behind.
            latest.current(head.getBoundingClientRect().width);
        });
        watch.observe(head);

        return () => {
            watch.disconnect();
        };
    }, [pin]);
    /** The last column it can go to on one side, before one that is pinned. */
    const limit = (at: number, step: 1 | -1): number => {
        const next = table.shownColumns[at + step];

        return next === undefined || next.pin !== undefined
            ? at
            : limit(at + step, step);
    };
    const sorted = table.sort.find((one) => one.column === id);
    const order = sorted && (sorted.descending ? "down" : "up");
    const Arrow =
        order === undefined
            ? ChevronsUpDown
            : order === "up"
              ? ArrowUp
              : ArrowDown;

    return (
        <th
            ref={cell}
            data-slot="data-table-head"
            scope="col"
            aria-sort={order && orders[order]}
            // The names of its buttons are not a part of its own.
            aria-label={moving || pinLabel !== undefined ? header : undefined}
            className={cn(
                tablePartClassName("head", density),
                moving && [
                    "cursor-grab touch-pan-y select-none",
                    dataTableMovableClassName(),
                ],
                column.pin !== undefined &&
                    dataTablePinnedClassName(column.pin),
                column.alignEnd === true && "text-end tabular-nums",
            )}
            style={{ width, minWidth: width, ...pinStyle }}
            onPointerDown={
                moving &&
                ((event) => {
                    const { at, cellsBefore, onMove } = moving;
                    dragColumn({
                        head: event.currentTarget,
                        event: event.nativeEvent,
                        first: limit(at, -1) + cellsBefore,
                        last: limit(at, 1) + cellsBefore,
                        onMove(to) {
                            onMove(at, to - cellsBefore);
                        },
                    });
                })
            }
        >
            {moving && (
                <button
                    data-slot="data-table-grip"
                    type="button"
                    aria-label={moving.label}
                    aria-keyshortcuts="ArrowLeft ArrowRight"
                    className={dataTableGripClassName()}
                    onKeyDown={(event) => {
                        const { key, currentTarget } = event;
                        if (event.altKey || event.ctrlKey || event.metaKey)
                            return;
                        if (key !== "ArrowLeft" && key !== "ArrowRight") return;

                        event.preventDefault();
                        const step =
                            (key === "ArrowRight") === isRtl(currentTarget)
                                ? -1
                                : 1;
                        const { at, onMove } = moving;
                        if (limit(at, step) !== at) onMove(at, at + step);
                    }}
                >
                    <GripVertical className="size-3.5" aria-hidden="true" />
                </button>
            )}
            {value === undefined ? (
                header
            ) : (
                <button
                    data-slot="data-table-sort"
                    type="button"
                    className={dataTableSortClassName()}
                    onClick={(event) => {
                        table.sortBy(id, event.shiftKey);
                    }}
                >
                    {header}
                    <Arrow className="size-3.5" aria-hidden="true" />
                </button>
            )}
            {pinLabel !== undefined && (
                <Button
                    data-slot="data-table-pin"
                    variant="muted-ghost"
                    size="icon-xs"
                    className="-my-1 ms-1 size-6 align-middle"
                    aria-label={pinLabel}
                    onClick={() => {
                        table.togglePin(id);
                    }}
                >
                    {pin === undefined ? (
                        <Pin aria-hidden="true" />
                    ) : (
                        <PinOff aria-hidden="true" />
                    )}
                </Button>
            )}
        </th>
    );
}

/** A line below the rows that tells when it comes into view and leaves it. */
function EndMark({
    onChange,
}: {
    /** Runs with whether it is in view, at first and at each change. */
    readonly onChange: (isSeen: boolean) => void;
}): ReactElement {
    const mark = useRef<HTMLDivElement>(null);
    const latest = useRef(onChange);
    useEffect(() => {
        latest.current = onChange;
    });
    useEffect(() => {
        const watch = new IntersectionObserver((entries) => {
            latest.current(entries.some((entry) => entry.isIntersecting));
        });
        watch.observe(mark.current as HTMLElement);

        return () => {
            watch.disconnect();
        };
    }, []);

    return <div ref={mark} className="h-px" />;
}
