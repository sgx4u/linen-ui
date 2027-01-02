/** The drawing of a chart, and the numbers at the place the user points to. */

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type {
    ComponentPropsWithRef,
    PointerEvent,
    ReactElement,
    ReactNode,
} from "react";
import { cn } from "linen-ui";
import type { ChartPointType } from "../core/chart-shapes.js";
import {
    chartHoverClassName,
    chartPartClassName,
    chartPlotClassName,
    chartTooltipClassName,
} from "../core/chart-definition.js";
import { ChartMark, type ChartKeyType } from "./chart-frame.js";

/** What the box beside a place of a chart says. */
export type ChartTooltipType = ChartPointType & {
    /** The name of the place. Without it, the name of each number says it. */
    readonly title?: string | undefined;
    /** The numbers there. */
    readonly values: readonly (ChartKeyType & {
        /** The number, as text. */
        readonly value: string;
    })[];
};

/**
 * The Props of a `ChartTooltip`, and every other one of a `div`: what it says
 * and where it is.
 */
export type ChartTooltipPropsType = Omit<
    ComponentPropsWithRef<"div">,
    "children" | "title"
> & {
    /** What it says, and the place it points at. */
    readonly tip: ChartTooltipType;
    /** The width of the drawing it stands over, in pixels. */
    readonly width: number;
    /** The height of the drawing it stands over, in pixels. */
    readonly height: number;
};

/** The place of a chart in use, or the last one, while its marker fades out. */
export type ChartMarkerType = {
    /** The index of the place. */
    readonly index: number;
    /** How often the pointer came to the chart. A new marker does not glide in. */
    readonly visit: number;
    /** Whether the place is in use now. */
    readonly isOpen: boolean;
};

/** The Props of `ChartPlot`. */
export type ChartPlotPropsType = {
    /** The accessible name. */
    readonly label: string;
    /** The height, in pixels. */
    readonly height: number;
    /** How many places the arrow keys go through. */
    readonly count: number;
    /** Gives the index of the place at a point, or `null` when none is there. */
    readonly indexAt: (point: ChartPointType, width: number) => number | null;
    /** Gives what the box beside a place says, and where it goes. */
    readonly tooltip: (index: number, width: number) => ChartTooltipType;
    /**
     * Draws the chart at a width, with the index of the place in use, and the
     * place a marker stands at.
     */
    readonly children: (
        width: number,
        active: number | null,
        marker: ChartMarkerType | null,
    ) => ReactNode;
};

/** The width on the server, before the real one is known. */
const firstWidth = 480;

/**
 * Renders the box with the numbers of one place of a chart, over it.
 *
 * @example
 * <ChartTooltip
 *     width={480}
 *     height={240}
 *     tip={{ x: 40, y: 80, values: [{ name: "Web", color: "red", value: "12" }] }}
 * />
 * @see {@link ChartPlot} Draws it for the place in use.
 */
export function ChartTooltip({
    tip,
    width,
    height,
    className,
    style,
    ...props
}: ChartTooltipPropsType): ReactElement {
    const x = Math.max(0, Math.min(width, tip.x));

    return (
        <div
            data-slot="chart-tooltip"
            {...props}
            className={cn(chartTooltipClassName(), className)}
            style={{
                // As far back as the place is along, so it stays inside the
                // chart and over the place, as wide as it is.
                left: x,
                translate: `${(x / width) * -100}%`,
                bottom: height - tip.y + 12,
                ...style,
            }}
        >
            {tip.title !== undefined && (
                <p
                    data-slot="chart-tooltip-title"
                    className={chartPartClassName("tooltipTitle")}
                >
                    {tip.title}
                </p>
            )}
            {tip.values.map(({ name, color, dash, value }, row) => (
                <p
                    data-slot="chart-tooltip-row"
                    key={row}
                    className={chartPartClassName("tooltipRow")}
                >
                    <ChartMark part="tooltipMark" color={color} dash={dash} />
                    <strong
                        data-slot="chart-tooltip-value"
                        className={chartPartClassName("tooltipValue")}
                    >
                        {value}
                    </strong>
                    <span
                        data-slot="chart-tooltip-name"
                        className={chartPartClassName("tooltipName")}
                    >
                        {name}
                    </span>
                </p>
            ))}
        </div>
    );
}

/**
 * Renders the dot that marks the place in use on a line. It fades in, glides to
 * the next place and fades out.
 *
 * @example
 * <ChartMarker marker={marker} color="red" at={{ x: 40, y: 80 }} />
 * @see {@link ChartPlot} Gives the marker.
 */
export function ChartMarker({
    marker,
    color,
    at,
}: {
    /** The place, or `null` for no dot. */
    readonly marker: ChartMarkerType | null;
    /** The color, as a CSS value. */
    readonly color: string | undefined;
    /** Where the place is on the line. */
    readonly at: ChartPointType | undefined;
}): ReactElement | null {
    if (marker === null || at === undefined) return null;

    return (
        <circle
            data-slot="chart-marker"
            key={marker.visit}
            r="4"
            fill={color}
            strokeWidth="2"
            className={cn(
                "stroke-background",
                chartHoverClassName("marker"),
                !marker.isOpen && chartHoverClassName("gone"),
            )}
            style={{ transform: `translate(${at.x}px, ${at.y}px)` }}
        />
    );
}

/** Gives the marker after the pointer goes to a place, or away with `null`. */
function markerOf(
    from: ChartMarkerType | null,
    next: number | null,
): ChartMarkerType | null {
    if (next === null) return from && { ...from, isOpen: false };
    if (from?.isOpen !== true) {
        return { index: next, visit: (from?.visit ?? 0) + 1, isOpen: true };
    }

    return from.index === next ? from : { ...from, index: next };
}

/**
 * Renders the drawing of a chart as wide as its parent, so its text keeps its
 * size. The numbers under the pointer show beside it, and the arrow keys go
 * through them while the chart has focus. Home and End go to the first and the
 * last.
 *
 * @example
 * <ChartPlot
 *     label="Visits"
 *     height={240}
 *     count={7}
 *     indexAt={({ x }, width) => Math.floor((x / width) * 7)}
 *     tooltip={(index, width) => boxOf(index, width)}
 * >
 *     {(width, active) => <path d={outline(width)} />}
 * </ChartPlot>
 * @see ChartFrame, for the frame around it.
 */
export function ChartPlot({
    label,
    height,
    count,
    indexAt,
    tooltip,
    children,
}: ChartPlotPropsType): ReactElement {
    const box = useRef<HTMLDivElement>(null);
    const [width, setWidth] = useState(firstWidth);
    const [last, setLast] = useState<ChartMarkerType | null>(null);
    // The numbers can change while a place is in use.
    const marker = last !== null && last.index < count ? last : null;
    const index = marker?.isOpen === true ? marker.index : null;
    const tip = marker === null ? null : tooltip(marker.index, width);

    /** Marks a place, or lets the marker of the last one fade out. */
    const setActive = (next: number | null): void => {
        setLast((from) => markerOf(from, next));
    };

    /** Marks the place under the pointer. */
    const follow = (event: PointerEvent<HTMLDivElement>): void => {
        const place = event.currentTarget.getBoundingClientRect();
        setActive(
            indexAt(
                {
                    x: event.clientX - place.left,
                    y: event.clientY - place.top,
                },
                width,
            ),
        );
    };

    // The pointer opens it without the focus, so the page hears Escape.
    const isOpen = index !== null;
    useEffect(() => {
        if (!isOpen) return;

        /** Takes the numbers away, and not the layer around the chart. */
        const close = (event: KeyboardEvent): void => {
            if (event.key !== "Escape") return;

            event.preventDefault();
            event.stopPropagation();
            setLast((from) => markerOf(from, null));
        };
        // On the window, so it runs before the layer hears the key.
        window.addEventListener("keydown", close, { capture: true });
        return () => {
            window.removeEventListener("keydown", close, { capture: true });
        };
    }, [isOpen]);
    useLayoutEffect(() => {
        const observer = new ResizeObserver(([entry]) => {
            const next = (entry as ResizeObserverEntry).contentRect.width;
            // A hidden box has no width to draw at.
            if (next > 0) setWidth(next);
        });
        observer.observe(box.current as HTMLDivElement);

        return () => {
            observer.disconnect();
        };
    }, []);

    return (
        <div
            data-slot="chart-plot"
            // An axis goes left to right in every language.
            dir="ltr"
            ref={box}
            role="group"
            aria-label={label}
            // The arrow keys give a keyboard user what the pointer gives.
            tabIndex={0}
            className={chartPlotClassName()}
            style={{ height }}
            onPointerDown={follow}
            onPointerMove={follow}
            onPointerLeave={(event) => {
                // A finger leaves as it lifts. Its numbers stay until the focus goes.
                if (event.pointerType !== "touch") setActive(null);
            }}
            onPointerCancel={() => {
                setActive(null);
            }}
            onBlur={() => {
                setActive(null);
            }}
            onKeyDown={(event) => {
                if (event.altKey || event.ctrlKey || event.metaKey) return;

                const next = {
                    ArrowRight: (index ?? -1) + 1,
                    ArrowLeft: (index ?? count) - 1,
                    Home: 0,
                    End: count - 1,
                }[event.key];
                if (next === undefined) return;

                event.preventDefault();
                setActive(Math.max(0, Math.min(count - 1, next)));
            }}
        >
            <svg
                aria-hidden="true"
                width="100%"
                height="100%"
                viewBox={`0 0 ${width} ${height}`}
                className="block overflow-visible"
            >
                {children(width, index, marker)}
            </svg>
            <div role="status">
                {tip !== null && index !== null && (
                    <ChartTooltip
                        key={marker?.visit}
                        tip={tip}
                        width={width}
                        height={height}
                    />
                )}
            </div>
            {/* The numbers fade out here, where a screen reader does not hear them. */}
            {tip !== null && index === null && (
                <ChartTooltip
                    aria-hidden="true"
                    className={chartHoverClassName("gone")}
                    tip={tip}
                    width={width}
                    height={height}
                />
            )}
        </div>
    );
}
