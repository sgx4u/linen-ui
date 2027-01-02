/** What the heatmap and the calendar heatmap share: the table and its keys. */

import {
    useEffect,
    useState,
    type ComponentPropsWithRef,
    type CSSProperties,
    type ReactElement,
    type ReactNode,
} from "react";
import { cn, isRtl } from "linen-ui";
import { chartClassName } from "../core/chart-definition.js";
import { heatmapColor, heatmapPartClassName } from "../core/heatmap-classes.js";
import { ChartTooltip } from "./chart-plot.js";
import type { ChartBasePropsType } from "./chart-frame.js";

/** The words a heatmap writes itself. */
export type HeatmapLabelsType = {
    /** Beside the faint end of the legend. */
    readonly less: string;
    /** Beside the strong end of the legend. */
    readonly more: string;
    /** Said for a cell with no number. */
    readonly empty: string;
};

/** The Props every heatmap has, and the id and description of its `figure`. */
export type HeatmapBasePropsType = Omit<
    ChartBasePropsType,
    "animate" | "empty" | "showLegend"
> & {
    /**
     * The words shown when there is no cell to draw: no rows, no columns, or no
     * days and no range of them.
     * @defaultValue `"No data"`
     */
    readonly empty?: ReactNode;
    /**
     * Whether to show the legend from less to more.
     * @defaultValue `true`
     */
    readonly showLegend?: boolean | undefined;
    /**
     * The hue of the cells, as a CSS value.
     * @defaultValue `"var(--tone-2-dark)"`
     */
    readonly color?: string | undefined;
    /**
     * What a number counts, such as `edits`, said after it and shown in the
     * tooltip.
     * @defaultValue `""`
     */
    readonly valueName?: string | undefined;
    /**
     * The words for the legend and for a cell with no number.
     * @defaultValue `{ less: "Less", more: "More", empty: "No data" }`
     */
    readonly labels?: Partial<HeatmapLabelsType> | undefined;
};

/** One cell of a heatmap. */
export type HeatmapCellType = {
    /** From 1 to 4; 0 is a day with nothing, and `null` has no number. */
    readonly level: number | null;
    /** The number as it is shown in the tooltip. */
    readonly value: string;
    /** What the tooltip says first. */
    readonly title: string;
    /** What a screen reader reads in the cell, when it shows no number. */
    readonly name: string;
    /** Whether the number is written in the cell. */
    readonly shown: boolean;
};

/** One row of a heatmap. */
export type HeatmapLineType = {
    /** What the row header holds. */
    readonly header: ReactNode;
    /** The cells; `null` is a place with no cell. */
    readonly cells: readonly (HeatmapCellType | null)[];
};

/** The Props of `HeatmapFrame`. */
export type HeatmapFramePropsType = Omit<HeatmapBasePropsType, "formatValue"> &
    Omit<
        ComponentPropsWithRef<"figure">,
        "className" | "children" | "color"
    > & {
        /** Whether it is a calendar: small square cells that are not stretched. */
        readonly calendar: boolean;
        /** The header row. */
        readonly head: ReactNode;
        /** The rows of cells. */
        readonly lines: readonly HeatmapLineType[];
    };

/** The place of a cell, and where its tooltip points. */
type TipType = {
    readonly row: number;
    readonly column: number;
    readonly x: number;
    readonly y: number;
    readonly width: number;
    readonly height: number;
};

/**
 * Shows the latest days of a calendar that is wider than its place, once it has a
 * size.
 */
function scrollToEnd(node: HTMLDivElement): () => void {
    /** Goes to the end of the weeks. */
    const scroll = (): void => {
        node.scrollLeft = node.scrollWidth * (isRtl(node) ? -1 : 1);
    };
    scroll();
    // One in a closed Collapsible has no size to scroll in until it is shown.
    const observer = new ResizeObserver(() => {
        observer.disconnect();
        scroll();
    });
    observer.observe(node);

    return () => {
        observer.disconnect();
    };
}

/**
 * Renders the frame and the table of a heatmap, with one Tab stop, the arrow keys
 * between the cells and a tooltip on the one in use.
 *
 * @example
 * <HeatmapFrame label="Edits" calendar={false} head={<tr />} lines={[]} />
 * @see Heatmap
 * @see CalendarHeatmap
 */
export function HeatmapFrame({
    label,
    labelHidden = false,
    showLegend = true,
    color = "var(--tone-2-dark)",
    valueName = "",
    labels,
    empty = "No data",
    calendar,
    head,
    lines,
    className,
    style,
    ...props
}: HeatmapFramePropsType): ReactElement {
    const words = { less: "Less", more: "More", empty: "No data", ...labels };
    const [stop, setStop] = useState({ row: 0, column: 0 });
    const [tip, setTip] = useState<TipType | null>(null);
    const first = lines.findIndex((line) => line.cells.some(Boolean));
    // The numbers can change while a cell is in use.
    const at = lines[stop.row]?.cells[stop.column]
        ? stop
        : {
              row: first,
              column: lines[first]?.cells.findIndex(Boolean) ?? 0,
          };
    const cell = tip === null ? null : lines[tip.row]?.cells[tip.column];
    // A cell that is gone sends no event as the pointer or the focus leaves it.
    if (tip !== null && !cell) setTip(null);

    // The pointer opens it without the focus, so the page hears Escape.
    const isOpen = tip !== null;
    useEffect(() => {
        if (!isOpen) return;

        /** Takes the tooltip away, and not the layer around the heatmap. */
        const close = (event: KeyboardEvent): void => {
            if (event.key !== "Escape") return;

            event.preventDefault();
            event.stopPropagation();
            setTip(null);
        };
        // On the window, so it runs before the layer hears the key.
        window.addEventListener("keydown", close, { capture: true });
        return () => {
            window.removeEventListener("keydown", close, { capture: true });
        };
    }, [isOpen]);

    /** Shows the tooltip over a cell. */
    const show = (node: HTMLElement, row: number, column: number): void => {
        const box = (
            node.closest("[data-heatmap-box]") as HTMLElement
        ).getBoundingClientRect();
        const place = node.getBoundingClientRect();
        setTip({
            row,
            column,
            x: place.left - box.left + place.width / 2,
            y: place.top - box.top,
            width: box.width,
            height: box.height,
        });
    };

    return (
        <figure
            data-slot="heatmap-frame"
            aria-label={label}
            {...props}
            className={cn(chartClassName(), className)}
            style={{ "--heat": color, ...style } as CSSProperties}
        >
            <figcaption
                data-slot="heatmap-label"
                className={labelHidden ? "sr-only" : "text-sm font-semibold"}
            >
                {label}
            </figcaption>
            {first === -1 ? (
                <p
                    data-slot="heatmap-empty"
                    className="rounded-md border border-dashed py-12 text-center text-sm text-muted-foreground"
                >
                    {empty}
                </p>
            ) : (
                <div data-heatmap-box="" className="relative min-w-0">
                    <div
                        ref={calendar ? scrollToEnd : undefined}
                        data-slot="heatmap-scroll"
                        className={heatmapPartClassName("scroll")}
                        onScroll={(event) => {
                            // The focus scrolls its cell into view, with its numbers.
                            const box =
                                event.currentTarget.getBoundingClientRect();
                            const cell =
                                event.currentTarget.querySelector<HTMLElement>("[data-row]:focus");
                            const place = cell?.getBoundingClientRect();
                            if (
                                isOpen &&
                                cell &&
                                place &&
                                place.right > box.left &&
                                place.left < box.right
                            ) {
                                show(
                                    cell,
                                    Number(cell.dataset["row"]),
                                    Number(cell.dataset["column"]),
                                );
                            } else setTip(null);
                        }}
                    >
                        <table
                            data-slot="heatmap-grid"
                            role="grid"
                            aria-label={label}
                            aria-readonly="true"
                            className={heatmapPartClassName(
                                calendar ? "calendarTable" : "gridTable",
                            )}
                            onPointerLeave={() => {
                                setTip(null);
                            }}
                            onBlur={() => {
                                setTip(null);
                            }}
                            onKeyDown={(event) => {
                                // Those with one of these are of the browser, but
                                // not Home and End with Control or Command.
                                const isWhole = event.ctrlKey || event.metaKey;
                                if (
                                    event.altKey ||
                                    (isWhole && event.key.startsWith("Arrow"))
                                )
                                    return;

                                const from = event.target as HTMLElement;
                                const row = Number(from.dataset["row"]);
                                const column = Number(from.dataset["column"]);
                                const side = isRtl(event.currentTarget)
                                    ? -1
                                    : 1;
                                const all = [
                                    ...event.currentTarget.querySelectorAll<HTMLElement>("[data-row]"),
                                ];
                                const line = all.filter(
                                    (node) =>
                                        Number(node.dataset["row"]) === row,
                                );
                                /** Finds the cell at a place. */
                                const find = (
                                    r: number,
                                    c: number,
                                ): HTMLElement | undefined =>
                                    all.find(
                                        (node) =>
                                            node.dataset["row"] === String(r) &&
                                            node.dataset["column"] ===
                                                String(c),
                                    );
                                const moves: Record<
                                    string,
                                    () => HTMLElement | undefined
                                > = {
                                    ArrowRight: () => find(row, column + side),
                                    ArrowLeft: () => find(row, column - side),
                                    ArrowDown: () => find(row + 1, column),
                                    ArrowUp: () => find(row - 1, column),
                                    Home: () => (isWhole ? all[0] : line[0]),
                                    End: () =>
                                        isWhole ? all.at(-1) : line.at(-1),
                                };
                                const move = moves[event.key];
                                if (move === undefined) return;

                                event.preventDefault();
                                move()?.focus();
                            }}
                        >
                            <thead>{head}</thead>
                            <tbody>
                                {lines.map(({ header, cells }, row) => (
                                    <tr data-slot="heatmap-row" key={row}>
                                        <th
                                            data-slot="heatmap-row-header"
                                            scope="row"
                                            className={heatmapPartClassName("rowHeader")}
                                        >
                                            {header}
                                        </th>
                                        {cells.map((item, column) =>
                                            item === null ? (
                                                <td
                                                    data-slot="heatmap-empty-cell"
                                                    key={column}
                                                />
                                            ) : (
                                                <td
                                                    data-slot="heatmap-cell"
                                                    data-level={
                                                        item.level ?? undefined
                                                    }
                                                    data-row={row}
                                                    data-column={column}
                                                    key={column}
                                                    tabIndex={
                                                        at.row === row &&
                                                        at.column === column
                                                            ? 0
                                                            : -1
                                                    }
                                                    className={cn(
                                                        heatmapPartClassName(
                                                            calendar
                                                                ? "day"
                                                                : "cell",
                                                        ),
                                                        item.level === null &&
                                                            heatmapPartClassName("blank"),
                                                        item.level === 0 &&
                                                            heatmapPartClassName("none"),
                                                        item.level === 4 &&
                                                            heatmapPartClassName("strong"),
                                                    )}
                                                    style={
                                                        item.level
                                                            ? {
                                                                  backgroundColor:
                                                                      heatmapColor(
                                                                          item.level,
                                                                      ),
                                                              }
                                                            : undefined
                                                    }
                                                    onFocus={(event) => {
                                                        setStop({
                                                            row,
                                                            column,
                                                        });
                                                        show(
                                                            event.currentTarget,
                                                            row,
                                                            column,
                                                        );
                                                    }}
                                                    onPointerEnter={(event) => {
                                                        show(
                                                            event.currentTarget,
                                                            row,
                                                            column,
                                                        );
                                                    }}
                                                >
                                                    {item.shown ? (
                                                        <>
                                                            {/* Or right-to-left text draws a minus after the number. */}
                                                            <bdi>
                                                                {item.value}
                                                            </bdi>
                                                            {valueName !==
                                                                "" && (
                                                                <span className="sr-only">
                                                                    {` ${valueName}`}
                                                                </span>
                                                            )}
                                                        </>
                                                    ) : (
                                                        <span className="sr-only">
                                                            {item.name}
                                                        </span>
                                                    )}
                                                </td>
                                            ),
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {/* The cell itself is read, so the box is not. */}
                    {tip !== null && cell && (
                        <ChartTooltip
                            aria-hidden="true"
                            width={tip.width}
                            height={tip.height}
                            tip={{
                                x: tip.x,
                                y: tip.y,
                                title: cell.title,
                                values: [
                                    {
                                        name: valueName,
                                        value:
                                            cell.level === null
                                                ? words.empty
                                                : cell.value,
                                        color: cell.level
                                            ? heatmapColor(cell.level)
                                            : "var(--muted)",
                                    },
                                ],
                            }}
                        />
                    )}
                </div>
            )}
            {showLegend && first !== -1 && (
                <p
                    data-slot="heatmap-legend"
                    className={heatmapPartClassName("legend")}
                >
                    <span className="me-1">{words.less}</span>
                    {[1, 2, 3, 4].map((level) => (
                        <span
                            key={level}
                            aria-hidden="true"
                            className={heatmapPartClassName("swatch")}
                            style={{ backgroundColor: heatmapColor(level) }}
                        />
                    ))}
                    <span className="ms-1">{words.more}</span>
                </p>
            )}
        </figure>
    );
}
