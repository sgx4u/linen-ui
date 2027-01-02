/**
 * The module of the Stats: its Parts, arranged from a few Props. A Stats Node
 * in a Page document renders through it.
 */

import type { ReactElement, ReactNode } from "react";
import { isDrawn } from "linen-ui/react";
import {
    Stats,
    StatsHelper,
    StatsLabel,
    StatsTrend,
    StatsValue,
    type StatsPropsType,
    type StatsTextPropsType,
    type StatsTrendPropsType,
} from "../../../elements/stats/react/stats.js";

/** The Props of a `StatsModule`: those of a `Stats`, and what its Parts show. */
export type StatsModulePropsType = Omit<StatsPropsType, "children"> & {
    /** What the metric measures. */
    readonly label: ReactNode;
    /** The metric, as the words to show. */
    readonly value: string;
    /** A line under the value. With none, there is no line. */
    readonly helper?: ReactNode;
    /**
     * Which way the metric moves: `up`, `down` or `neutral`. With none, there
     * is no mark.
     */
    readonly trend?: StatsTrendPropsType["trend"] | undefined;
    /** More Props for the label. */
    readonly labelProps?: StatsTextPropsType | undefined;
    /** More Props for the value. */
    readonly valueProps?: StatsTextPropsType | undefined;
    /** More Props for the line under the value. */
    readonly helperProps?: StatsTextPropsType | undefined;
    /** More Props for the trend mark. */
    readonly trendProps?: Omit<StatsTrendPropsType, "trend"> | undefined;
};

/**
 * Renders a metric: its label, value, optional helper and trend mark.
 *
 * A screen reader reads "Trending up", "Trending down" or "No change" for
 * the trend, and nothing when there is none. The mark is hidden from it, so the
 * words are read once. The tile has no role or accessible name of its own.
 *
 * @example
 * <StatsModule label="Orders" value="1,204" helper="This week" trend="up" />
 * @see {@link Stats} Composes the Parts by hand.
 */
export function StatsModule({
    label,
    value,
    helper,
    trend,
    labelProps,
    valueProps,
    helperProps,
    trendProps,
    ...root
}: StatsModulePropsType): ReactElement {
    return (
        <Stats {...root}>
            <StatsLabel {...labelProps}>{label}</StatsLabel>
            <StatsValue {...valueProps}>{value}</StatsValue>
            {isDrawn(helper) && (
                <StatsHelper {...helperProps}>{helper}</StatsHelper>
            )}
            {trend === undefined ? null : (
                <StatsTrend trend={trend} {...trendProps} />
            )}
        </Stats>
    );
}
