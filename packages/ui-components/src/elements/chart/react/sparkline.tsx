/**
 * A tiny chart with no axes. It has no client code, so it is drawn on the server
 * and stays still.
 */

import type { ComponentPropsWithRef, ReactElement } from "react";
import { cn } from "linen-ui";
import {
    sparklineShape,
    type SparklineKindType,
} from "../core/sparkline-shapes.js";

const sparklineClasses = "inline-block h-[1.25em] w-24 shrink-0 px-[3px] align-middle forced-color-adjust-none";

/** The Props of a `Sparkline`, and every other one of a `span`. */
export type SparklinePropsType = Omit<
    ComponentPropsWithRef<"span">,
    "children" | "color"
> & {
    /** The numbers, oldest first. */
    readonly values: readonly number[];
    /** The accessible name: what the trend is. It is read as one image. */
    readonly label: string;
    /**
     * How the numbers are drawn: `line`, `area` or `bar`.
     * @defaultValue `"line"`
     */
    readonly kind?: SparklineKindType | undefined;
    /**
     * The color, as a CSS value.
     * @defaultValue `"var(--tone-2-dark)"`
     */
    readonly color?: string | undefined;
    /**
     * Whether the last number has a mark. With a mark on bars, the other bars
     * are faint.
     * @defaultValue `false`
     */
    readonly showLast?: boolean | undefined;
    /**
     * Whether the first highest number has a mark.
     * @defaultValue `false`
     */
    readonly showHigh?: boolean | undefined;
    /**
     * Whether the first lowest number has a mark.
     * @defaultValue `false`
     */
    readonly showLow?: boolean | undefined;
};

/**
 * Renders a trend as a small picture that stretches to its box, such as in a line
 * of text, a table cell or a Stats. Give it a size with `className`.
 *
 * @example
 * <Sparkline label="Edits this week" values={[4, 9, 6, 12]} showLast />
 * @see LineChart, for a chart with axes and numbers.
 */
export function Sparkline({
    values,
    label,
    kind = "line",
    color = "var(--tone-2-dark)",
    showLast = false,
    showHigh = false,
    showLow = false,
    className,
    ...props
}: SparklinePropsType): ReactElement {
    const { line, area, bars, points, high, low } = sparklineShape(
        values,
        kind,
    );
    const marks = new Set(
        [
            showLast ? points.length - 1 : -1,
            showHigh ? high : -1,
            showLow ? low : -1,
        ].filter((index) => index >= 0),
    );

    return (
        <span
            data-slot="sparkline"
            role="img"
            aria-label={label}
            {...props}
            className={cn(sparklineClasses, className)}
        >
            <svg
                aria-hidden="true"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="block size-full overflow-visible"
            >
                {values.length === 0 && (
                    <path
                        d="M0 50H100"
                        className="stroke-muted-foreground"
                        strokeDasharray="3 4"
                        vectorEffect="non-scaling-stroke"
                    />
                )}
                {area !== "" && <path d={area} fill={color} opacity="0.2" />}
                {line !== "" && (
                    <path
                        d={line}
                        fill="none"
                        stroke={color}
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        vectorEffect="non-scaling-stroke"
                    />
                )}
                {bars.map((bar, index) => (
                    <rect
                        key={index}
                        {...bar}
                        fill={color}
                        opacity={marks.size === 0 || marks.has(index) ? 1 : 0.5}
                    />
                ))}
                {kind !== "bar" &&
                    [...marks].map((index) => (
                        // A line of no length with a round cap stays round.
                        <path
                            key={index}
                            data-slot="sparkline-mark"
                            d={`M${String(points[index]?.x)} ${String(points[index]?.y)}h0`}
                            stroke={color}
                            strokeWidth="6"
                            strokeLinecap="round"
                            vectorEffect="non-scaling-stroke"
                        />
                    ))}
            </svg>
        </span>
    );
}
