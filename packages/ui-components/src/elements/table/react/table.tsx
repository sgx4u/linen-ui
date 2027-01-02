/**
 * The styled Table and its Parts, one component each. Markup and
 * classes only. A header cell is a column header.
 */

import {
    createContext,
    useContext,
    useId,
    useLayoutEffect,
    useRef,
    useState,
    type ComponentPropsWithRef,
    type ReactElement,
} from "react";
import { cn } from "linen-ui";
import { Slot, useOverflow } from "linen-ui/react";
import { ScrollAreaHints } from "../../scroll-area/react/scroll-area.js";
import { labelCells } from "../core/label-cells.js";
import {
    tableClassName,
    tableHintClassName,
    tableListClassName,
    tablePartClassName,
    type TableAlignType,
    type TableDensityType,
    type TableListBelowType,
    tableProps,
} from "../core/table-definition.js";

/** Carries the density of a Table to the Parts inside it. */
const TableDensityContext = createContext<TableDensityType>("comfortable");

/** Carries `listBelow` of a Table to the Parts inside it. */
const TableListContext = createContext<TableListBelowType | undefined>(
    undefined,
);

/** Tells the Table the `id` of its caption, while there is one. */
const TableCaptionContext = createContext<
    ((id: string | undefined) => void) | null
>(null);

/**
 * The props of Table: its density, and every one of a `table`. `className`
 * goes on the box around the `table`, which has the look.
 */
export type TablePropsType = ComponentPropsWithRef<"table"> & {
    /**
     * The text size and cell padding: `comfortable`, `compact` or
     * `spacious`.
     *
     * @defaultValue `"comfortable"`
     */
    readonly density?: TableDensityType | undefined;
    /**
     * Shows each row as a card on a screen narrower than this width of the
     * theme: `mobile` (576 pixels), `tablet` (768) or `laptop` (1024). The
     * first cell is the title of the card, and the words of the header name the other values. Without it the table is always a table, and scrolls
     * sideways when it is too wide.
     */
    readonly listBelow?: TableListBelowType | undefined;
    /**
     * Fades the edges that hide columns, in place of the scrollbar at the
     * bottom. A click of the mouse on a fade scrolls toward it, and a
     * finger goes through it.
     *
     * @defaultValue `false`
     */
    readonly scrollHint?: boolean | undefined;
};

/** The props of TableCaption: those of a `caption`. */
export type TableCaptionPropsType = ComponentPropsWithRef<"caption">;

/** The props of TableHeader, TableBody and TableFooter. */
export type TablePartPropsType = ComponentPropsWithRef<"tbody">;

/** The props of TableRow: those of a `tr`. */
export type TableRowPropsType = ComponentPropsWithRef<"tr">;

/** The props of a cell: its alignment, and every one of a `th` or a `td`. */
export type TableCellPropsType = Omit<ComponentPropsWithRef<"th">, "align"> & {
    /**
     * The side of the words: `start`, `center`, `end` or `justify`.
     *
     * @defaultValue `"start"`
     */
    readonly align?: TableAlignType | undefined;
};

/**
 * Returns the density of the Table around this Part, or `comfortable`
 * when there is none.
 */
function useTableDensity(): TableDensityType {
    return useContext(TableDensityContext);
}

/**
 * Returns the `role` of a Part in a Table with `listBelow`, and nothing in
 * another Table.
 *
 * Some browsers drop the meaning of a table element that is shown as a block,
 * so the `role` says it again.
 */
function listRole(
    below: TableListBelowType | undefined,
    role: string,
): { readonly role?: string } {
    return below === undefined ? {} : { role };
}

/**
 * Renders the `table` element in a box that scrolls sideways when the table is
 * wider than its place. The box takes focus, so the arrow keys scroll it.
 * Compose the Parts inside it.
 *
 * `density` also sets the padding of the header and body cells. The table
 * takes its accessible name from a TableCaption or `aria-label`. Without one a
 * box that scrolls is named "Table", so give each table its own.
 *
 * With `listBelow` a phone shows cards that need no sideways scroll. The
 * header row is hidden there, so keep a button that sorts out of it.
 *
 * @example
 * <Table density="compact">
 *     <TableCaption>Prices</TableCaption>
 *     <TableHeader>
 *         <TableRow>
 *             <TableHead>Name</TableHead>
 *             <TableHead align="end">Price</TableHead>
 *         </TableRow>
 *     </TableHeader>
 *     <TableBody>
 *         <TableRow>
 *             <TableCell>Tea</TableCell>
 *             <TableCell align="end">$4</TableCell>
 *         </TableRow>
 *     </TableBody>
 *     <TableFooter>
 *         <TableRow>
 *             <TableCell>Total</TableCell>
 *             <TableCell align="end">$4</TableCell>
 *         </TableRow>
 *     </TableFooter>
 * </Table>
 * @see {@link TableModule} Draws a whole table from data.
 */
export function Table({
    density = tableProps.density.default,
    listBelow,
    scrollHint = tableProps.scrollHint.default,
    className,
    ref,
    ...props
}: TablePropsType): ReactElement {
    const { ref: watch, overflows } = useOverflow();
    const region = useRef<HTMLDivElement>(null);
    const table = useRef<HTMLTableElement>(null);
    const [captionId, setCaptionId] = useState<string>();
    const label = props["aria-label"];
    const labelledBy =
        props["aria-labelledby"] ??
        (label === undefined ? captionId : undefined);
    const isNamed = label !== undefined || labelledBy !== undefined;
    const isList = listBelow !== undefined;

    useLayoutEffect(
        () =>
            isList ? labelCells(table.current as HTMLTableElement) : undefined,
        // The box of the fades draws the table anew.
        [isList, scrollHint],
    );

    /* Safari gives a box that scrolls no tab stop of its own. */
    const box = (
        <Slot ref={region}>
            <div
                data-slot="table-wrapper"
                ref={watch}
                className={cn(
                    tableClassName(density),
                    scrollHint ? tableHintClassName("region") : className,
                )}
                {...(overflows && {
                    tabIndex: 0,
                    // A focus stop needs a name, and only a real one is a place
                    // to jump to on the page.
                    role: isNamed ? "region" : "group",
                    "aria-label": isNamed ? label : "Table",
                    "aria-labelledby": labelledBy,
                })}
            >
                <Slot ref={table}>
                    <table
                        data-slot="table"
                        {...listRole(listBelow, "table")}
                        {...props}
                        ref={ref}
                        className={cn(
                            "w-full border-collapse",
                            isList && tableListClassName("table", listBelow),
                        )}
                    />
                </Slot>
            </div>
        </Slot>
    );

    return (
        <TableDensityContext value={density}>
            <TableListContext value={listBelow}>
                <TableCaptionContext value={setCaptionId}>
                    {scrollHint ? (
                        <div
                            data-slot="table-frame"
                            className={cn(
                                tableHintClassName("frame"),
                                className,
                            )}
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
                            />
                        </div>
                    ) : (
                        box
                    )}
                </TableCaptionContext>
            </TableListContext>
        </TableDensityContext>
    );
}

/**
 * Renders the `caption` of the table, which names it. It is shown below
 * the rows.
 *
 * @example
 * <TableCaption>Prices</TableCaption>
 * @see {@link Table} The table it goes in.
 */
export function TableCaption({
    className,
    id: idProp,
    ...props
}: TableCaptionPropsType): ReactElement {
    const density = useTableDensity();
    const below = useContext(TableListContext);
    const ownId = useId();
    const id = idProp ?? ownId;
    const setCaptionId = useContext(TableCaptionContext);
    // The box around the table takes its name from here.
    useLayoutEffect(() => {
        setCaptionId?.(id);
        return () => {
            setCaptionId?.(undefined);
        };
    }, [id, setCaptionId]);

    return (
        <caption
            data-slot="table-caption"
            {...props}
            id={id}
            className={cn(
                tablePartClassName("caption", density),
                tableListClassName("caption", below),
                className,
            )}
        />
    );
}

/**
 * Renders the header row group, a `thead` element.
 *
 * @example
 * <TableHeader>
 *     <TableRow>
 *         <TableHead>Name</TableHead>
 *     </TableRow>
 * </TableHeader>
 * @see {@link TableHead} A column header.
 */
export function TableHeader({
    className,
    ...props
}: TablePartPropsType): ReactElement {
    const density = useTableDensity();
    const below = useContext(TableListContext);

    return (
        <thead
            data-slot="table-header"
            {...listRole(below, "rowgroup")}
            {...props}
            className={cn(
                tablePartClassName("header", density),
                tableListClassName("header", below),
                className,
            )}
        />
    );
}

/**
 * Renders the body row group, a `tbody` element.
 *
 * @example
 * <TableBody>
 *     <TableRow>
 *         <TableCell>Tea</TableCell>
 *     </TableRow>
 * </TableBody>
 * @see {@link TableRow} One row.
 */
export function TableBody({
    className,
    ...props
}: TablePartPropsType): ReactElement {
    const density = useTableDensity();
    const below = useContext(TableListContext);

    return (
        <tbody
            data-slot="table-body"
            {...listRole(below, "rowgroup")}
            {...props}
            className={cn(
                tablePartClassName("body", density),
                tableListClassName("body", below),
                className,
            )}
        />
    );
}

/**
 * Renders the footer row group, a `tfoot` element, for a totals row a
 * developer composes.
 *
 * @example
 * <TableFooter>
 *     <TableRow>
 *         <TableCell>Total</TableCell>
 *     </TableRow>
 * </TableFooter>
 * @see {@link TableBody} The body row group.
 */
export function TableFooter({
    className,
    ...props
}: TablePartPropsType): ReactElement {
    const density = useTableDensity();
    const below = useContext(TableListContext);

    return (
        <tfoot
            data-slot="table-footer"
            {...listRole(below, "rowgroup")}
            {...props}
            className={cn(
                tablePartClassName("footer", density),
                tableListClassName("footer", below),
                className,
            )}
        />
    );
}

/**
 * Renders one row, a `tr` element.
 *
 * @example
 * <TableRow>
 *     <TableCell>Tea</TableCell>
 * </TableRow>
 * @see {@link TableCell} One cell.
 */
export function TableRow({
    className,
    ...props
}: TableRowPropsType): ReactElement {
    const density = useTableDensity();
    const below = useContext(TableListContext);

    return (
        <tr
            data-slot="table-row"
            {...listRole(below, "row")}
            {...props}
            className={cn(
                tablePartClassName("row", density),
                tableListClassName("row", below),
                className,
            )}
        />
    );
}

/**
 * Renders a column header, a `th` element whose scope is `col` unless you
 * give another.
 *
 * Its content names the column.
 *
 * @example
 * <TableHead>Name</TableHead>
 * @see {@link TableHeader} The row group it goes in.
 */
export function TableHead({
    align,
    className,
    ...props
}: TableCellPropsType): ReactElement {
    const density = useTableDensity();
    const below = useContext(TableListContext);

    return (
        <th
            data-slot="table-head"
            {...listRole(
                below,
                props.scope === "row" ? "rowheader" : "columnheader",
            )}
            className={cn(
                tablePartClassName("head", density, align),
                tableListClassName("head", below),
                className,
            )}
            scope="col"
            {...props}
        />
    );
}

/**
 * Renders one body or footer cell, a `td` element.
 *
 * @example
 * <TableCell>Tea</TableCell>
 * @see {@link TableRow} The row it goes in.
 */
export function TableCell({
    align,
    className,
    ...props
}: TableCellPropsType): ReactElement {
    const density = useTableDensity();
    const below = useContext(TableListContext);

    return (
        <td
            data-slot="table-cell"
            {...listRole(below, "cell")}
            {...props}
            className={cn(
                tablePartClassName("cell", density, align),
                tableListClassName("cell", below),
                className,
            )}
        />
    );
}
