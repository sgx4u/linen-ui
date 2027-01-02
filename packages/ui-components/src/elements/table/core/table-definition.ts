/**
 * The styled Table's Definition. Density is a Variant.
 * The classes are those of the box around the `table`: they set the text size,
 * and a Table wider than its place scrolls in that box. The header and body
 * cells use that same density for their padding.
 */

import { classNameOf, cn, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** A value of the Table's `density` Prop. */
export type TableDensityType = keyof typeof densityClasses;

/** The side the words of a cell are at. */
export type TableAlignType = keyof typeof alignClasses;

/** The screen width below which the rows of a Table are cards. */
export type TableListBelowType = "mobile" | "tablet" | "laptop";

/** A Part inside the Table that takes classes of its own. */
export type TablePartType =
    "caption" | "header" | "body" | "footer" | "row" | "head" | "cell";

// `relative` holds words hidden with `sr-only`, so they scroll with the cells.
const baseClasses = "relative w-full overflow-x-auto text-foreground";

const densityClasses = {
    comfortable: "text-sm",
    compact: "text-xs",
    spacious: "text-sm",
} as const;

const cellPaddingClasses: Record<TableDensityType, string> = {
    comfortable: "px-3 py-2",
    compact: "px-2 py-1",
    spacious: "px-4 py-3",
};

const alignClasses = {
    start: "text-start",
    center: "text-center",
    end: "text-end",
    justify: "text-justify",
} as const;

/**
 * Break a word that is wider than its cell. A cell asks for at most the
 * `max-w-56`, which holds most e-mail addresses in one piece, so one long link
 * does not take the width of every other column. `wrap-anywhere` would let a full
 * Table squash short words into letters.
 */
const cellWrapClasses = "max-w-56 wrap-break-word";

const partClasses: Record<TablePartType, string> = {
    caption: "mt-2 caption-bottom text-sm text-muted-foreground",
    header: "border-b",
    // A cell of text lines up with a button or a checkbox beside it.
    body: "align-middle",
    footer: "border-t font-medium",
    row: "border-b",
    head: `font-medium ${cellWrapClasses}`,
    cell: cellWrapClasses,
};

/**
 * A row becomes a card. Its first cell is the title, and every other cell has
 * its label above it. Two short values share a line, and a long one takes the
 * whole width. The line of a label has its height before its words are known, so
 * nothing moves when they come. A screen reader reads the header cells, which
 * stay, and not the label.
 */
const listClasses: Record<
    TableListBelowType,
    Record<TablePartType | "table", string>
> = {
    mobile: {
        table: "max-mobile:flex max-mobile:flex-col",
        caption: "max-mobile:order-last max-mobile:block",
        header: "max-mobile:sr-only",
        body: "max-mobile:flex max-mobile:flex-col max-mobile:gap-4",
        footer: "max-mobile:mt-4 max-mobile:flex max-mobile:flex-col max-mobile:gap-4 max-mobile:border-t-0",
        row: "max-mobile:flex max-mobile:flex-wrap max-mobile:gap-x-4 max-mobile:gap-y-3 max-mobile:rounded-xl max-mobile:border max-mobile:p-4",
        head: "max-mobile:block max-mobile:w-auto max-mobile:max-w-none max-mobile:p-0 max-mobile:text-start max-mobile:not-first:min-w-[calc(50%-0.5rem)] max-mobile:not-first:grow max-mobile:not-first:before:mb-0.5 max-mobile:not-first:before:block max-mobile:not-first:before:min-h-4 max-mobile:not-first:before:text-xs max-mobile:not-first:before:font-normal max-mobile:not-first:before:text-muted-foreground max-mobile:not-first:before:content-[attr(data-label)/''] max-mobile:first:basis-full max-mobile:first:text-sm max-mobile:first:font-semibold max-mobile:data-[label='']:before:hidden max-mobile:[&[colspan]]:before:hidden",
        cell: "max-mobile:block max-mobile:w-auto max-mobile:max-w-none max-mobile:p-0 max-mobile:text-start max-mobile:not-first:min-w-[calc(50%-0.5rem)] max-mobile:not-first:grow max-mobile:not-first:before:mb-0.5 max-mobile:not-first:before:block max-mobile:not-first:before:min-h-4 max-mobile:not-first:before:text-xs max-mobile:not-first:before:font-normal max-mobile:not-first:before:text-muted-foreground max-mobile:not-first:before:content-[attr(data-label)/''] max-mobile:first:basis-full max-mobile:first:text-sm max-mobile:first:font-semibold max-mobile:data-[label='']:before:hidden max-mobile:[&[colspan]]:before:hidden",
    },
    tablet: {
        table: "max-tablet:flex max-tablet:flex-col",
        caption: "max-tablet:order-last max-tablet:block",
        header: "max-tablet:sr-only",
        body: "max-tablet:flex max-tablet:flex-col max-tablet:gap-4",
        footer: "max-tablet:mt-4 max-tablet:flex max-tablet:flex-col max-tablet:gap-4 max-tablet:border-t-0",
        row: "max-tablet:flex max-tablet:flex-wrap max-tablet:gap-x-4 max-tablet:gap-y-3 max-tablet:rounded-xl max-tablet:border max-tablet:p-4",
        head: "max-tablet:block max-tablet:w-auto max-tablet:max-w-none max-tablet:p-0 max-tablet:text-start max-tablet:not-first:min-w-[calc(50%-0.5rem)] max-tablet:not-first:grow max-tablet:not-first:before:mb-0.5 max-tablet:not-first:before:block max-tablet:not-first:before:min-h-4 max-tablet:not-first:before:text-xs max-tablet:not-first:before:font-normal max-tablet:not-first:before:text-muted-foreground max-tablet:not-first:before:content-[attr(data-label)/''] max-tablet:first:basis-full max-tablet:first:text-sm max-tablet:first:font-semibold max-tablet:data-[label='']:before:hidden max-tablet:[&[colspan]]:before:hidden",
        cell: "max-tablet:block max-tablet:w-auto max-tablet:max-w-none max-tablet:p-0 max-tablet:text-start max-tablet:not-first:min-w-[calc(50%-0.5rem)] max-tablet:not-first:grow max-tablet:not-first:before:mb-0.5 max-tablet:not-first:before:block max-tablet:not-first:before:min-h-4 max-tablet:not-first:before:text-xs max-tablet:not-first:before:font-normal max-tablet:not-first:before:text-muted-foreground max-tablet:not-first:before:content-[attr(data-label)/''] max-tablet:first:basis-full max-tablet:first:text-sm max-tablet:first:font-semibold max-tablet:data-[label='']:before:hidden max-tablet:[&[colspan]]:before:hidden",
    },
    laptop: {
        table: "max-laptop:flex max-laptop:flex-col",
        caption: "max-laptop:order-last max-laptop:block",
        header: "max-laptop:sr-only",
        body: "max-laptop:flex max-laptop:flex-col max-laptop:gap-4",
        footer: "max-laptop:mt-4 max-laptop:flex max-laptop:flex-col max-laptop:gap-4 max-laptop:border-t-0",
        row: "max-laptop:flex max-laptop:flex-wrap max-laptop:gap-x-4 max-laptop:gap-y-3 max-laptop:rounded-xl max-laptop:border max-laptop:p-4",
        head: "max-laptop:block max-laptop:w-auto max-laptop:max-w-none max-laptop:p-0 max-laptop:text-start max-laptop:not-first:min-w-[calc(50%-0.5rem)] max-laptop:not-first:grow max-laptop:not-first:before:mb-0.5 max-laptop:not-first:before:block max-laptop:not-first:before:min-h-4 max-laptop:not-first:before:text-xs max-laptop:not-first:before:font-normal max-laptop:not-first:before:text-muted-foreground max-laptop:not-first:before:content-[attr(data-label)/''] max-laptop:first:basis-full max-laptop:first:text-sm max-laptop:first:font-semibold max-laptop:data-[label='']:before:hidden max-laptop:[&[colspan]]:before:hidden",
        cell: "max-laptop:block max-laptop:w-auto max-laptop:max-w-none max-laptop:p-0 max-laptop:text-start max-laptop:not-first:min-w-[calc(50%-0.5rem)] max-laptop:not-first:grow max-laptop:not-first:before:mb-0.5 max-laptop:not-first:before:block max-laptop:not-first:before:min-h-4 max-laptop:not-first:before:text-xs max-laptop:not-first:before:font-normal max-laptop:not-first:before:text-muted-foreground max-laptop:not-first:before:content-[attr(data-label)/''] max-laptop:first:basis-full max-laptop:first:text-sm max-laptop:first:font-semibold max-laptop:data-[label='']:before:hidden max-laptop:[&[colspan]]:before:hidden",
    },
};

const tableClasses = {
    base: baseClasses,
    variants: { density: densityClasses },
};

/** The Props of the Table: the source of their values and defaults. */
export const tableProps = {
    caption: { type: "text" },
    columns: { type: "text-list" },
    rows: { type: "text-list" },
    density: {
        type: "enum",
        values: Object.keys(densityClasses) as TableDensityType[],
        default: "comfortable",
    },
    scrollHint: { type: "boolean", default: false },
} as const;

/**
 * The Table: rows and columns of related content. `columns` holds the header
 * texts and `rows` the cell texts as one flat list, which is split into rows as
 * wide as the header.
 */
export const tableDefinition: ComponentDefinitionType<typeof tableProps> =
    /* @__PURE__ */ defineComponent({
        name: "Table",
        description: "Rows and columns of related content.",
        pattern: "static",
        parts: {
            root: { element: "table", role: "table" },
            caption: { element: "caption" },
            header: { element: "thead" },
            body: { element: "tbody" },
            footer: { element: "tfoot" },
            row: { element: "tr" },
            head: { element: "th" },
            cell: { element: "td" },
        },
        children: [],
        props: tableProps,
        classes: tableClasses,
    });

/**
 * Gives the classes of the box around the `table` for one density.
 *
 * @decision A Table wider than its place scrolls in its own box, because it would
 * make the whole page scroll sideways on a phone.
 * @example
 * tableClassName("compact");
 * @see {@link tableDefinition} The Definition of the Table.
 * @see {@link tablePartClassName} Gives the classes of one Part.
 */
export function tableClassName(density: TableDensityType): string {
    return classNameOf(tableClasses, { density });
}

/**
 * Gives the classes of the two boxes of a table with a `scrollHint`, and of the
 * fades at its `left` and `right`. The `frame` holds the fades, and the `region`
 * in it scrolls without the bar at the bottom.
 *
 * Firefox cannot hide one bar alone, so there a region that scrolls `down` too
 * keeps both.
 *
 * @example
 * tableHintClassName("region");
 * @see {@link tableClassName} Gives the other classes of the box that scrolls.
 */
export function tableHintClassName(
    part: "frame" | "region" | "left" | "right",
    down = false,
): string {
    // A height that the frame is given is one for the region too. The fades
    // are solid under their arrows.
    if (part === "frame")
        return "relative flex w-full flex-col overflow-hidden [--hint-solid:1rem]";

    // The fade is longer than its button, so a press on a cell under the rest of
    // it still reaches the cell.
    const fade = "bg-none before:pointer-events-none before:absolute before:inset-y-0 before:-z-10 before:w-14";
    if (part === "left")
        return cn(
            fade,
            "before:left-0 before:bg-[linear-gradient(to_right,var(--hint-fade))]",
        );
    if (part === "right")
        return cn(
            fade,
            "before:right-0 before:bg-[linear-gradient(to_left,var(--hint-fade))]",
        );

    return cn(
        "peer isolate min-h-0 rounded-[inherit] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary [&::-webkit-scrollbar:horizontal]:hidden",
        !down && "not-supports-[selector(::-webkit-scrollbar)]:scrollbar-none",
    );
}

/**
 * Gives the classes of one Part inside the Table.
 *
 * The `head` and `cell` Parts take the padding of the density and the
 * side of their words; the other Parts take the same classes for every density.
 *
 * @example
 * tablePartClassName("cell", "compact", "end");
 * @see {@link tableDefinition} The Definition of the Table.
 * @see {@link tableClassName} Gives the classes of the box around it.
 */
export function tablePartClassName(
    part: TablePartType,
    density: TableDensityType,
    align: TableAlignType = "start",
): string {
    if (part !== "head" && part !== "cell") return partClasses[part];

    return `${alignClasses[align]} ${partClasses[part]} ${cellPaddingClasses[density]}`;
}

/**
 * Gives the classes of one Part of a Table, or of the `table` itself, that make
 * its rows cards on a screen narrower than `below`. Without `below` it gives
 * none.
 *
 * @example
 * tableListClassName("row", "mobile");
 * @see {@link tablePartClassName} Gives the other classes of a Part.
 * @see {@link labelCells} Writes the names above the cells.
 */
export function tableListClassName(
    part: TablePartType | "table",
    below: TableListBelowType | undefined,
): string {
    return below === undefined ? "" : listClasses[below][part];
}
