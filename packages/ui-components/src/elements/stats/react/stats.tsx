/**
 * The Parts of the styled Stats. Markup and classes only: they share no state.
 * The words look as a Text does, a rising or falling trend reuses Icon, and the
 * words a screen reader reads reuse VisuallyHidden.
 */

import type { ComponentPropsWithRef, ReactElement } from "react";
import { Minus } from "lucide-react";
import { cn } from "linen-ui";
import { Icon } from "../../icon/react/icon.js";
import { VisuallyHidden } from "../../visually-hidden/react/visually-hidden.js";
import { iconClassName } from "../../icon/core/icon-definition.js";
import { textClassName } from "../../text/core/text-definition.js";
import {
    statsClassName,
    statsTrendClassName,
    type StatsTrendType,
} from "../core/stats-definition.js";

/** The Props of a `Stats`: those of a `div`. */
export type StatsPropsType = ComponentPropsWithRef<"div">;

/** The Props of a `StatsLabel`, a `StatsValue` and a `StatsHelper`: those of a `p`. */
export type StatsTextPropsType = ComponentPropsWithRef<"p">;

/** The Props of a `StatsTrend`: its way, and every one of a `span`. */
export type StatsTrendPropsType = ComponentPropsWithRef<"span"> & {
    /** Which way the metric moves: `up`, `down` or `neutral`. */
    readonly trend: StatsTrendType;
    /**
     * The words a screen reader hears for the icon.
     * @defaultValue `Trending up`, `Trending down` or `No change`
     */
    readonly label?: string | undefined;
};

const trendWords: Record<StatsTrendType, string> = {
    up: "Trending up",
    down: "Trending down",
    neutral: "No change",
};

/**
 * Holds one metric. Compose the Parts inside it, in any order. It has no role
 * and no accessible name.
 *
 * @example
 * <Stats>
 *     <StatsLabel>Orders</StatsLabel>
 *     <StatsValue>1,204</StatsValue>
 *     <StatsHelper>This week</StatsHelper>
 *     <StatsTrend trend="up" />
 * </Stats>
 * @see StatsModule, the whole of it from a few Props.
 */
export function Stats({ className, ...props }: StatsPropsType): ReactElement {
    return (
        <div
            data-slot="stats"
            {...props}
            className={cn(statsClassName(), className)}
        />
    );
}

/**
 * Renders what the metric measures.
 *
 * @example
 * <StatsLabel>Orders</StatsLabel>
 * @see {@link Stats}
 */
export function StatsLabel({
    className,
    ...props
}: StatsTextPropsType): ReactElement {
    return (
        <p
            data-slot="stats-label"
            {...props}
            className={cn(
                textClassName({ variant: "small", color: "default" }),
                className,
            )}
        />
    );
}

/**
 * Renders the metric, as the words to show.
 *
 * @example
 * <StatsValue>1,204</StatsValue>
 * @see {@link Stats}
 */
export function StatsValue({
    className,
    ...props
}: StatsTextPropsType): ReactElement {
    return (
        <p
            data-slot="stats-value"
            {...props}
            className={cn(
                textClassName({ variant: "body", color: "default" }),
                "text-2xl font-semibold",
                className,
            )}
        />
    );
}

/**
 * Renders a line under the value.
 *
 * @example
 * <StatsHelper>This week</StatsHelper>
 * @see {@link Stats}
 */
export function StatsHelper({
    className,
    ...props
}: StatsTextPropsType): ReactElement {
    return (
        <p
            data-slot="stats-helper"
            {...props}
            className={cn(
                textClassName({ variant: "small", color: "default" }),
                className,
            )}
        />
    );
}

/**
 * Renders which way the metric moves: its children, or else an arrow or a dash.
 *
 * A screen reader also reads "Trending up", "Trending down" or "No change". The
 * default mark is hidden from it.
 *
 * @example
 * <StatsTrend trend="up" />
 * @see {@link Stats}
 */
export function StatsTrend({
    trend,
    label,
    className,
    children,
    ...props
}: StatsTrendPropsType): ReactElement {
    return (
        <span
            data-slot="stats-trend"
            {...props}
            className={cn(statsTrendClassName(trend), className)}
        >
            {children ??
                (trend === "neutral" ? (
                    <Minus className={iconClassName("sm")} aria-hidden />
                ) : (
                    <Icon
                        name={trend === "up" ? "arrow-up" : "arrow-down"}
                        size="sm"
                    />
                ))}
            <VisuallyHidden>{label ?? trendWords[trend]}</VisuallyHidden>
        </span>
    );
}
