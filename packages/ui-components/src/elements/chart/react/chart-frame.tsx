/** The frame every chart shares. */

import {
    useEffect,
    useImperativeHandle,
    useRef,
    useState,
    type ComponentPropsWithRef,
    type ReactElement,
    type ReactNode,
    type RefObject,
} from "react";
import { cn } from "linen-ui";
import {
    chartClassName,
    chartDrawingClassName,
    chartLegendClassName,
    chartPartClassName,
    chartProps,
    type ChartDrawingType,
} from "../core/chart-definition.js";

/** One color of a chart and what it stands for. */
export type ChartKeyType = {
    /** What it stands for. */
    readonly name: string;
    /** The color, as a CSS value. */
    readonly color: string;
    /**
     * The dashes of its line, as `stroke-dasharray`; an empty text is a solid
     * line. Left out, it is not a line, and its mark is a filled one.
     */
    readonly dash?: string | undefined;
};

/** The Props every chart has. */
export type ChartBasePropsType = Pick<
    ComponentPropsWithRef<"figure">,
    "id" | "aria-describedby"
> & {
    /** The name of the chart, shown over it: what the numbers are. */
    readonly label: string;
    /**
     * Whether only a screen reader reads the name.
     * @defaultValue `false`
     */
    readonly labelHidden?: boolean | undefined;
    /**
     * Whether to show what each color stands for. One series has no legend
     * unless this is `true`, because the name of the chart says it.
     */
    readonly showLegend?: boolean | undefined;
    /**
     * Whether the chart draws itself when it comes into view, above the lowest
     * quarter of the screen. It does so once, and stands still when the reader
     * scrolls away and back.
     * @defaultValue `true`
     */
    readonly animate?: boolean | undefined;
    /**
     * Turns a number into the text that is shown, such as `€12`.
     * @defaultValue `(value) => value.toLocaleString("en")`
     */
    readonly formatValue?: ((value: number) => string) | undefined;
    /**
     * The words shown when there are no numbers.
     * @defaultValue `"No data"`
     */
    readonly empty?: ReactNode;
    /** More classes. They win over those of the look. */
    readonly className?: string | undefined;
};

/** The Props of the frame of a chart, and every other one of a `figure`. */
export type ChartFramePropsType = Omit<
    ChartBasePropsType,
    "formatValue" | "showLegend"
> &
    Omit<ComponentPropsWithRef<"figure">, "className" | "children"> & {
        /** What each color stands for. An empty list shows no legend. */
        readonly legend: readonly ChartKeyType[];
        /** The names of the columns of the numbers. */
        readonly columns: readonly string[];
        /** The numbers, one row for each label. The first cell of a row is its name. */
        readonly rows: readonly (readonly string[])[];
        /** The chart itself. */
        readonly children?: ReactNode;
    };

/** The Props of a `ChartLegend`, and every other one of a `ul`. */
export type ChartLegendPropsType = Omit<
    ComponentPropsWithRef<"ul">,
    "children"
> & {
    /** What each color stands for. */
    readonly keys: readonly ChartKeyType[];
};

/**
 * Renders the mark that stands for a color: a piece of its line, or a filled
 * shape when it is not a line.
 *
 * @example
 * <ChartMark part="legendMark" color="red" dash="6 5" />
 */
export function ChartMark({
    part,
    color,
    dash,
}: Omit<ChartKeyType, "name"> & {
    /** The look of a mark that is not a line. */
    readonly part: "legendMark" | "tooltipMark";
}): ReactElement {
    if (dash === undefined) {
        return (
            <span
                data-slot="chart-mark"
                className={chartPartClassName(part)}
                style={{ backgroundColor: color }}
            />
        );
    }

    return (
        <svg
            data-slot="chart-mark"
            aria-hidden="true"
            viewBox="0 0 24 8"
            className={chartPartClassName("lineMark")}
        >
            <line
                x1="1"
                x2="23"
                y1="4"
                y2="4"
                stroke={color}
                strokeWidth="2"
                strokeLinecap="round"
                strokeDasharray={dash}
            />
        </svg>
    );
}

/**
 * Renders what each color of a chart stands for.
 *
 * @example
 * <ChartLegend keys={[{ name: "Web", color: "var(--tone-2-dark)" }]} />
 * @see {@link ChartFrame} Draws it under the chart.
 */
export function ChartLegend({
    keys,
    className,
    ...props
}: ChartLegendPropsType): ReactElement {
    return (
        <ul
            data-slot="chart-legend"
            {...props}
            className={cn(chartLegendClassName(), className)}
        >
            {keys.map(({ name, color, dash }, index) => (
                <li
                    data-slot="chart-legend-item"
                    key={index}
                    className={chartPartClassName("legendKey")}
                >
                    <ChartMark part="legendMark" color={color} dash={dash} />
                    {name}
                </li>
            ))}
        </ul>
    );
}

/**
 * Gives the text of a number with a comma between the thousands.
 *
 * @example
 * plainNumber(1200); // "1,200"
 */
export function plainNumber(value: number): string {
    return value.toLocaleString("en");
}

/** How long all the marks take to draw themselves, in milliseconds. */
const drawingTime = 1500;

/**
 * Says whether scrolling can still bring `node` higher up the screen. At the end
 * of a page, or in a dialog, it cannot.
 */
function canRise(node: HTMLElement): boolean {
    for (
        let box: HTMLElement | null = node;
        box !== null;
        box = box.parentElement
    ) {
        const { overflowY, position } = getComputedStyle(box);
        const scrolls =
            box === document.documentElement
                ? overflowY !== "hidden"
                : overflowY === "auto" || overflowY === "scroll";
        if (scrolls && box.scrollHeight - box.clientHeight - box.scrollTop > 1)
            return true;
        // The page behind it does not move it.
        if (position === "fixed") return false;
    }

    return false;
}

/**
 * Says how far a chart is with drawing itself, which starts once `frame` is above
 * the lowest quarter of the screen, or as high as it can get, and happens once.
 */
function useDrawing(
    frame: RefObject<HTMLElement | null>,
    animate: boolean,
): ChartDrawingType {
    const [drawing, setDrawing] = useState<ChartDrawingType>("waiting");

    useEffect(() => {
        if (!animate || drawing === "drawn") return undefined;

        if (drawing === "drawing") {
            const timer = setTimeout(() => {
                setDrawing("drawn");
            }, drawingTime);

            return () => {
                clearTimeout(timer);
            };
        }

        const node = frame.current as HTMLElement;
        // Of the screen, for a chart that is higher than it.
        const threshold =
            0.1 * Math.min(1, innerHeight / (node.offsetHeight || 1));
        const raised = new IntersectionObserver(
            (entries) => {
                if (entries.at(-1)?.isIntersecting) setDrawing("drawing");
            },
            { threshold, rootMargin: "0px 0px -25% 0px" },
        );
        let timer: ReturnType<typeof setInterval> | undefined;
        const seen = new IntersectionObserver(
            (entries) => {
                clearInterval(timer);
                if (!entries.at(-1)?.isIntersecting) return;

                // The room to scroll also changes without a scroll.
                timer = setInterval(() => {
                    if (!canRise(node)) setDrawing("drawing");
                }, 200);
            },
            { threshold },
        );
        raised.observe(node);
        seen.observe(node);

        return () => {
            clearInterval(timer);
            raised.disconnect();
            seen.disconnect();
        };
    }, [frame, animate, drawing]);

    return drawing;
}

/**
 * Renders the frame of a chart: its name, its legend, and its numbers as a table
 * that only a screen reader reads.
 *
 * Every chart draws itself in one, so use it for a chart of your own. Marks with a
 * class of `chartMotionClassName` wait until it is well in view.
 *
 * @example
 * <ChartFrame
 *     label="Visits"
 *     legend={[]}
 *     columns={["Day", "Visits"]}
 *     rows={[["Monday", "120"]]}
 * >
 *     <svg aria-hidden="true">…</svg>
 * </ChartFrame>
 * @see BarChart
 * @see LineChart
 */
export function ChartFrame({
    label,
    labelHidden = chartProps.labelHidden.default,
    legend,
    columns,
    rows,
    empty = "No data",
    animate = true,
    className,
    children,
    ref,
    ...props
}: ChartFramePropsType): ReactElement {
    const frame = useRef<HTMLElement>(null);
    useImperativeHandle(ref ?? null, () => frame.current as HTMLElement, []);
    const drawing = useDrawing(frame, animate);

    return (
        <figure
            data-slot="chart-frame"
            aria-label={label}
            {...props}
            ref={frame}
            className={cn(
                chartClassName(),
                animate && chartDrawingClassName(drawing),
                className,
            )}
        >
            <figcaption
                data-slot="chart-label"
                className={labelHidden ? "sr-only" : "text-sm font-semibold"}
            >
                {label}
            </figcaption>
            {rows.length === 0 ? (
                <p
                    data-slot="chart-empty"
                    className="rounded-md border border-dashed py-12 text-center text-sm text-muted-foreground"
                >
                    {empty}
                </p>
            ) : (
                <>
                    {children}
                    {legend.length > 0 && <ChartLegend keys={legend} />}
                    <div data-slot="chart-table" className="sr-only">
                        <table data-slot="chart-grid">
                            <caption data-slot="chart-caption">{label}</caption>
                            <thead>
                                <tr data-slot="chart-row">
                                    {columns.map((column, index) =>
                                        // The corner heads nothing without words.
                                        column === "" ? (
                                            <td
                                                data-slot="chart-corner"
                                                key={index}
                                            />
                                        ) : (
                                            <th
                                                data-slot="chart-column-header"
                                                key={index}
                                                scope="col"
                                            >
                                                {column}
                                            </th>
                                        ),
                                    )}
                                </tr>
                            </thead>
                            <tbody>
                                {rows.map(([name = "", ...cells], row) => (
                                    <tr data-slot="chart-row" key={row}>
                                        <th
                                            data-slot="chart-row-header"
                                            scope="row"
                                        >
                                            {name}
                                        </th>
                                        {cells.map((cell, column) => (
                                            <td
                                                data-slot="chart-cell"
                                                key={column}
                                            >
                                                {cell}
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </>
            )}
        </figure>
    );
}
