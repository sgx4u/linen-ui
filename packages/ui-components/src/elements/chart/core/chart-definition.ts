/**
 * The styled Chart's Definition.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

const chartClasses = {
    base: "m-0 flex w-full flex-col gap-3 text-foreground",
};

const chartPlotClasses = {
    base: "relative w-full rounded-md select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
};

const chartTooltipClasses = {
    base: "pointer-events-none absolute z-10 w-max max-w-[min(15rem,100%)] rounded-md border bg-background px-2.5 py-1.5 text-sm text-foreground shadow-md transition-[left,bottom,translate,opacity] duration-normal ease-appear motion-reduce:transition-none starting:opacity-0",
};

const chartLegendClasses = {
    base: "m-0 flex list-none flex-wrap justify-center gap-x-4 gap-y-1 ps-0 text-sm text-muted-foreground",
};

/** The Props of the Chart: the source of their values and defaults. */
export const chartProps = {
    label: { type: "text", required: true },
    kind: {
        type: "enum",
        values: ["bar", "line", "area", "pie", "radial", "radar"],
        default: "bar",
    },
    columns: { type: "text-list", required: true },
    rows: { type: "text-list", required: true },
    labelHidden: { type: "boolean", default: false },
} as const;

/**
 * The Chart: a chart of any `kind`, drawn from a table of text. Its first column
 * is the labels, and each other one is a series of numbers.
 */
export const chartDefinition: ComponentDefinitionType<typeof chartProps> =
    /* @__PURE__ */ defineComponent({
        name: "Chart",
        description: "Numbers drawn as a picture.",
        pattern: "static",
        parts: {
            root: { element: "figure", nameRequired: true },
            plot: { element: "div", role: "group" },
        },
        props: chartProps,
        classes: chartClasses,
    });

/**
 * Gives the classes of the frame of a chart.
 *
 * @example
 * chartClassName();
 * @see {@link chartDefinition} The Definition of the Chart.
 */
export function chartClassName(): string {
    return classNameOf(chartClasses);
}

/**
 * Gives the classes of the box a chart is drawn in.
 *
 * @example
 * chartPlotClassName();
 * @see {@link chartDefinition} The Definition of the Chart.
 */
export function chartPlotClassName(): string {
    return classNameOf(chartPlotClasses);
}

/**
 * Gives the classes of the box with the numbers under the pointer.
 *
 * @example
 * chartTooltipClassName();
 * @see {@link chartDefinition} The Definition of the Chart.
 */
export function chartTooltipClassName(): string {
    return classNameOf(chartTooltipClasses);
}

/**
 * Gives the classes of the list of what each color stands for.
 *
 * @example
 * chartLegendClassName();
 * @see {@link chartDefinition} The Definition of the Chart.
 */
export function chartLegendClassName(): string {
    return classNameOf(chartLegendClasses);
}

/**
 * The colors of a chart, in the order they are used. Two that follow each other
 * stay apart for a reader who is color-blind, on both themes.
 */
const chartTones = [2, 7, 3, 10, 5, 9, 8, 6];

/**
 * Gives the color of one series or part of a chart, as a CSS value.
 *
 * There are eight, and each one after them is the same grey: more colors than
 * that cannot be told apart, so put the smallest parts together as one.
 *
 * @example
 * chartColor(0); // "var(--tone-2-dark)"
 * @see {@link chartDefinition} The Definition of the Chart.
 */
export function chartColor(index: number): string {
    const tone = chartTones[index];

    return tone === undefined
        ? "var(--muted-dark)"
        : `var(--tone-${String(tone)}-dark)`;
}

const chartDashes = [
    "",
    "6 5",
    "0.1 5",
    "10 5 0.1 5",
    "14 5",
    "6 5 0.1 5 0.1 5",
    "2 5",
    "10 5 2 5",
];

/**
 * Gives the dashes of the line of a series, as `stroke-dasharray`, so lines can be
 * told apart without their colors. The first line is solid.
 *
 * @example
 * chartDash(1);
 * @see {@link chartColor} Gives the color of the series.
 */
export function chartDash(index: number): string {
    return chartDashes[index] ?? "1 3";
}

const chartPartClasses = {
    legendKey: "flex items-center gap-1.5",
    legendMark: "size-2.5 rounded-xs forced-color-adjust-none",
    lineMark: "h-2 w-6 shrink-0",
    tooltipTitle: "text-xs text-muted-foreground",
    tooltipRow: "flex items-center gap-2",
    tooltipMark: "h-0.5 w-3 shrink-0 forced-color-adjust-none",
    tooltipValue: "font-semibold",
    tooltipName: "text-muted-foreground",
} as const;

/**
 * Gives the classes of a piece of the legend or of the tooltip.
 *
 * @example
 * chartPartClassName("legendKey");
 * @see {@link chartDefinition} The Definition of the Chart.
 */
export function chartPartClassName(
    part: keyof typeof chartPartClasses,
): string {
    return chartPartClasses[part];
}

const chartMotionClasses = {
    vertical: "animate-chart-bar-vertical",
    horizontal: "animate-chart-bar-horizontal",
    line: "animate-chart-draw",
    fade: "animate-chart-fade-in",
    shape: "animate-chart-scale-in",
} as const;

const chartDrawingClasses = {
    // Shown on paper and without JavaScript, where nothing comes into view.
    waiting: "[&_[class*=animate-chart]]:[animation-play-state:paused] print:[&_[class*=animate-chart]]:animate-none noscript:[&_[class*=animate-chart]]:animate-none",
    drawing: "",
    drawn: "[&_[class*=animate-chart]]:animate-none",
} as const;

/** How far a chart is with drawing itself. */
export type ChartDrawingType = keyof typeof chartDrawingClasses;

/**
 * Gives the classes of the frame around marks that draw themselves: `waiting` holds
 * them at their start, `drawing` lets them go, and `drawn` keeps them from starting
 * again.
 *
 * @example
 * chartDrawingClassName("waiting");
 * @see {@link chartMotionClassName} Gives those of a mark.
 */
export function chartDrawingClassName(drawing: ChartDrawingType): string {
    return chartDrawingClasses[drawing];
}

/**
 * Gives the classes of a mark that draws itself as the chart appears: a bar that
 * grows, a line that is drawn, a mark that fades in, or a shape that grows. A
 * reader who asks for reduced motion sees it at once.
 *
 * @example
 * chartMotionClassName("line");
 * @see {@link chartDelay} Has the marks come one after another.
 */
export function chartMotionClassName(
    motion: keyof typeof chartMotionClasses,
): string {
    return chartMotionClasses[motion];
}

const chartHoverClasses = {
    dim: "transition-opacity duration-normal motion-reduce:transition-none",
    marker: "transition-[opacity,transform] duration-normal ease-appear motion-reduce:transition-none starting:opacity-0",
    gone: "opacity-0 starting:opacity-100",
} as const;

/**
 * Gives the classes of what changes as the pointer goes over a chart: a part that
 * dims while another one is in use, a marker that fades in and glides to the next
 * place, or a marker or tooltip that fades out. A reader who asks for reduced
 * motion sees each change at once.
 *
 * @example
 * chartHoverClassName("dim");
 * @see {@link chartMotionClassName} Has a mark draw itself as the chart appears.
 */
export function chartHoverClassName(
    hover: keyof typeof chartHoverClasses,
): string {
    return chartHoverClasses[hover];
}

/**
 * Gives how long a mark waits to draw itself, as an `animation-delay`. The first
 * mark starts at once and the last after half a second, however many there are.
 *
 * @example
 * chartDelay(2, 5); // "260ms"
 * @see {@link chartMotionClassName}
 */
export function chartDelay(index: number, count: number): string {
    return `${String(Math.round((index / Math.max(1, count - 1)) * 520))}ms`;
}

/**
 * The inline style of a mark that grows out of the middle of a round chart, which
 * is at 0, 0, and not out of its own middle.
 */
export const chartMiddle = {
    transformBox: "view-box",
    transformOrigin: "0 0",
} as const;
