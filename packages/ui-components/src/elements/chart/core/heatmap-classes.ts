/** The classes and colors of a heatmap, a kind of Chart. */

const heatmapPartClasses = {
    scroll: "relative w-full scroll-ps-12 overflow-x-auto p-[3px]",
    gridTable: "w-full border-separate border-spacing-1",
    calendarTable: "mx-auto border-separate border-spacing-[3px]",
    columnHeader: "px-1 text-xs font-normal whitespace-nowrap text-muted-foreground",
    monthHeader: "text-start text-xs font-normal whitespace-nowrap text-muted-foreground",
    rowHeader: "sticky inset-s-0 z-1 bg-background pe-2 text-start text-xs leading-none font-normal whitespace-nowrap text-muted-foreground shadow-[0_0_0_3px_var(--background)]",
    cell: "h-9 min-w-11 rounded-md px-1 text-center text-xs tabular-nums forced-color-adjust-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary",
    day: "size-4 min-w-4 rounded-xs p-0 forced-color-adjust-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary",
    strong: "text-background",
    blank: "border border-dashed",
    none: "bg-muted-accent",
    legend: "m-0 flex items-center justify-end gap-1 text-xs text-muted-foreground",
    swatch: "size-3 rounded-xs forced-color-adjust-none",
} as const;

/**
 * Gives the classes of a piece of a heatmap.
 *
 * @example
 * heatmapPartClassName("cell");
 * @see Heatmap
 */
export function heatmapPartClassName(
    part: keyof typeof heatmapPartClasses,
): string {
    return heatmapPartClasses[part];
}

/** How much of the hue each level has, in percent, from 1 to 4. */
const heatShares = [14, 30, 52, 100];

/**
 * Gives the color of one level of a heatmap, from 1 to 4: the hue of `--heat`
 * mixed into the background, so it goes from faint to strong on both themes.
 *
 * @example
 * heatmapColor(4); // "color-mix(in oklab, var(--heat) 100%, var(--background))"
 * @see Heatmap
 */
export function heatmapColor(level: number): string {
    return `color-mix(in oklab, var(--heat) ${String(heatShares[level - 1])}%, var(--background))`;
}
