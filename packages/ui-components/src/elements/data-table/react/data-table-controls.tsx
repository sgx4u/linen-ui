/**
 * What stands around a DataTable: the search, the filters of the columns, the
 * choice of columns and the pages. Each is drawn from the state of `useDataTable`,
 * and an app uses the ones it needs.
 */

import {
    useId,
    useRef,
    type ComponentPropsWithRef,
    type ReactElement,
} from "react";
import { Columns3, ListFilter, Minus, Plus, X } from "lucide-react";
import { cn } from "linen-ui";
import { isDrawn, wordsOr } from "linen-ui/react";
import { Badge } from "../../badge/react/badge.js";
import { Button } from "../../button/react/button.js";
import type {
    GhostButtonType,
    OutlineButtonType,
} from "../../button/react/button-defaults.js";
import { nameFor } from "../../button/react/name-for.js";
import { Checkbox } from "../../checkbox/react/checkbox.js";
import { Input, type InputPropsType } from "../../input/react/input.js";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "../../input-group/react/input-group.js";
import { Label } from "../../label/react/label.js";
import {
    PaginationContent,
    PaginationItem,
    PaginationNext,
    PaginationPages,
    PaginationPrevious,
    Pagination,
    type PaginationPagesPropsType,
    type PaginationStepPropsType,
} from "../../pagination/react/pagination.js";
import {
    PopoverContent,
    Popover,
    PopoverTrigger,
    type PopoverTriggerPropsType,
} from "../../popover/react/popover.js";
import { VisuallyHidden } from "../../visually-hidden/react/visually-hidden.js";
import { isFilterEmpty, type RowFilterType } from "../core/table-rows.js";
import {
    cellText,
    type DataTableColumnType,
    type DataTableType,
} from "./use-data-table.js";

/** The Props each control of a DataTable has. */
export type DataTableControlPropsType<Row> = {
    /** The state, from `useDataTable`. */
    readonly table: DataTableType<Row>;
};

/** The Props of a field of a DataTable: those of an Input it does not set. */
type DataTableFieldPropsType = Omit<InputPropsType, "label" | "value" | "type">;

/** The Props of a `DataTableSearch`, and those of its Input. */
export type DataTableSearchPropsType<Row> = DataTableControlPropsType<Row> &
    DataTableFieldPropsType & {
        /**
         * The accessible name, which shows while it is empty.
         * @defaultValue `"Search"`
         */
        readonly label?: string | undefined;
    };

/** The Props of a `DataTableFilter`, and those of its Input. */
export type DataTableFilterPropsType<Row> = DataTableControlPropsType<Row> &
    DataTableFieldPropsType & {
        /** The id of the column. */
        readonly column: string;
        /** The accessible name, which shows while it is empty. */
        readonly label: string;
    };

/** The Props of a `DataTableFilters`: those of the Button that opens them. */
export type DataTableFiltersPropsType<Row> = DataTableControlPropsType<Row> &
    Omit<PopoverTriggerPropsType, "variant" | "label"> &
    GhostButtonType & {
        /**
         * The words of the button.
         * @defaultValue `"Filters"`
         */
        readonly label?: string | undefined;
        /**
         * The words of the button that empties every filter.
         * @defaultValue `"Clear filters"`
         */
        readonly clearLabel?: string | undefined;
        /**
         * The words of the button that raises a number, before the name of the
         * column.
         * @defaultValue `"Increase"`
         */
        readonly increaseLabel?: string | undefined;
        /**
         * The words of the button that lowers a number, before the name of the
         * column.
         * @defaultValue `"Decrease"`
         */
        readonly decreaseLabel?: string | undefined;
        /**
         * What an empty field shows.
         * @defaultValue `"Any"`
         */
        readonly placeholder?: string | undefined;
        /**
         * What an empty field for a number shows, as it is the smallest one.
         * @defaultValue `"Minimum"`
         */
        readonly minimumPlaceholder?: string | undefined;
        /**
         * Gives the words for the number of rows that fit, which a screen reader
         * hears when it changes.
         * @defaultValue `12 rows`
         */
        readonly countText?: ((found: number) => string) | undefined;
    };

/** The Props of a `DataTableColumns`: those of the Button that opens the list. */
export type DataTableColumnsPropsType<Row> = DataTableControlPropsType<Row> &
    Omit<PopoverTriggerPropsType, "variant" | "label"> &
    OutlineButtonType & {
        /**
         * The words of the button.
         * @defaultValue `"Columns"`
         */
        readonly label?: string | undefined;
    };

/** The Props of a `DataTablePages`, and every other one of a `div`. */
export type DataTablePagesPropsType<Row> = DataTableControlPropsType<Row> &
    Omit<ComponentPropsWithRef<"div">, "children"> & {
        /**
         * The accessible name of the list of pages.
         * @defaultValue `"Pages of the table"`
         */
        readonly label?: string | undefined;
        /**
         * Gives the words for the number of rows, which a screen reader hears
         * when it changes.
         * @defaultValue `12 rows, 2 chosen`
         */
        readonly countText?:
            ((found: number, picked: number) => string) | undefined;
        /** Props of the numbers of the pages, such as `pageLabel`. */
        readonly numberProps?: PaginationPagesPropsType | undefined;
        /** Props of the button for the page before, such as its `aria-label`. */
        readonly previousProps?: PaginationStepPropsType | undefined;
        /** Props of the button for the page after, such as its `aria-label`. */
        readonly nextProps?: PaginationStepPropsType | undefined;
    };

/** Gives the words for the number of rows of a DataTable. */
export function rowCountText(found: number, picked: number): string {
    const rows = `${String(found)} ${found === 1 ? "row" : "rows"}`;

    return picked === 0 ? rows : `${rows}, ${String(picked)} chosen`;
}

/**
 * Renders a field that keeps the rows that hold what is typed in any column.
 *
 * @example
 * <DataTableSearch table={table} label="Search people" />
 * @see {@link DataTableFilter} Looks in one column.
 */
export function DataTableSearch<Row>({
    table,
    label = "Search",
    onChange,
    className,
    ...props
}: DataTableSearchPropsType<Row>): ReactElement {
    return (
        <Input
            data-slot="data-table-search"
            aria-label={label}
            placeholder={label}
            {...props}
            type="search"
            className={cn("rounded-full px-4", className)}
            value={table.search}
            onChange={(event) => {
                onChange?.(event);
                table.setSearch(event.currentTarget.value);
            }}
        />
    );
}

/**
 * Renders a field that keeps the rows that hold what is typed in one column.
 *
 * @example
 * <DataTableFilter table={table} column="city" label="City" />
 * @see {@link DataTableFilters} Holds the filters of all columns in a popup.
 * @see {@link DataTableSearch} Looks in every column.
 */
export function DataTableFilter<Row>({
    table,
    column,
    label,
    onChange,
    ...props
}: DataTableFilterPropsType<Row>): ReactElement {
    return (
        <Input
            data-slot="data-table-filter"
            aria-label={label}
            placeholder={label}
            {...props}
            value={wordsOf(filterOf(table, column))}
            onChange={(event) => {
                onChange?.(event);
                table.setFilter(column, event.currentTarget.value);
            }}
        />
    );
}

/** The Props of one filter of a `DataTableFilters`. */
type FilterLinePropsType<Row> = DataTableControlPropsType<Row> & {
    /** The column. */
    readonly column: DataTableColumnType<Row>;
    /** The words of its buttons and of its empty field. */
    readonly words: {
        /** Names the X, before the name of the column. */
        readonly clear: string;
        /** Names the button that raises a number. */
        readonly increase: string;
        /** Names the button that lowers a number. */
        readonly decrease: string;
        /** What the field shows while it is empty. */
        readonly placeholder: string;
        /** What a field for a number shows while it is empty. */
        readonly minimum: string;
    };
};

/** Renders the name of a column and a checkbox for each value it holds. */
function ChoiceFilter<Row>({
    table,
    column,
}: Pick<FilterLinePropsType<Row>, "table" | "column">): ReactElement {
    const labelId = useId();
    const { id, header, value } = column;
    const filter = filterOf(table, id);
    const chosen =
        typeof filter === "object" && "length" in filter ? filter : [];
    const choices = new Map(
        table.allRows.map((row) => {
            const text = cellText(column, row);

            return [String(value?.(row) ?? text), text];
        }),
    );
    // The rows can change, and without its box a chosen value could not be let go.
    for (const choice of chosen) {
        if (!choices.has(choice)) choices.set(choice, choice);
    }

    return (
        <div
            role="group"
            aria-labelledby={labelId}
            className="col-span-2 grid grid-cols-subgrid items-center"
        >
            <span
                id={labelId}
                className="text-sm font-medium text-muted-foreground"
            >
                {header}
            </span>
            <div className="flex min-h-8 flex-wrap items-center gap-2">
                {[...choices]
                    .filter(([, text]) => text !== "")
                    .map(([choice, text]) => (
                        <Label key={choice}>
                            <Checkbox
                                size="sm"
                                checked={chosen.includes(choice)}
                                onCheckedChange={(checked) => {
                                    table.setFilter(
                                        id,
                                        checked
                                            ? [...chosen, choice]
                                            : chosen.filter(
                                                  (one) => one !== choice,
                                              ),
                                    );
                                }}
                            />{" "}
                            {text}
                        </Label>
                    ))}
            </div>
        </div>
    );
}

/** Gives the filter of a column, which can have any id, also `constructor`. */
function filterOf<Row>(
    { filters }: DataTableType<Row>,
    column: string,
): RowFilterType | undefined {
    return Object.hasOwn(filters, column) ? filters[column] : undefined;
}

/** What a field shows of a filter: its words, its smallest number or its values. */
function wordsOf(filter: RowFilterType = ""): string {
    return String(
        typeof filter === "object" && "min" in filter ? filter.min : filter,
    );
}

/** Renders the name of a column and a field for its words or its smallest number. */
function FieldFilter<Row>({
    table,
    column,
    words,
}: FilterLinePropsType<Row>): ReactElement {
    const field = useRef<HTMLInputElement>(null);
    const fieldId = useId();
    const { id, header } = column;
    const isNumber = column.filter === "number";
    const filter = filterOf(table, id);
    const text = wordsOf(filter);
    const change = (next: string): void => {
        table.setFilter(
            id,
            isNumber && next !== "" ? { min: Number(next) } : next,
        );
    };

    return (
        <div className="col-span-2 grid grid-cols-subgrid items-center">
            <Label htmlFor={fieldId} className="text-muted-foreground">
                {header}
            </Label>
            <InputGroup size="sm" variant="filled">
                <InputGroupInput
                    ref={field}
                    id={fieldId}
                    className="px-2 py-1"
                    placeholder={isNumber ? words.minimum : words.placeholder}
                    type={isNumber ? "number" : "text"}
                    step={isNumber ? "any" : undefined}
                    // As a number, so the end of 1.0 stays while it is typed.
                    value={isNumber && text !== "" ? Number(text) : text}
                    onChange={(event) => {
                        change(event.currentTarget.value);
                    }}
                />
                <InputGroupAddon place="end" className="flex pe-0.5">
                    {text !== "" && (
                        <Button
                            variant="muted-ghost"
                            size="icon-xs"
                            className="size-6"
                            aria-label={`${words.clear}: ${header}`}
                            onClick={() => {
                                // The X goes away, so the focus moves first.
                                field.current?.focus();
                                change("");
                            }}
                        >
                            <X aria-hidden="true" />
                        </Button>
                    )}
                    {isNumber && (
                        <NumberSteps
                            table={table}
                            column={column}
                            words={words}
                            text={text}
                            onStep={change}
                        />
                    )}
                </InputGroupAddon>
            </InputGroup>
        </div>
    );
}

/** Adds to a number in a field, without the last binary digits: 2.2 - 1 is 1.2. */
function stepped(text: string, by: number): number {
    return Number((Number(text) + by).toFixed(10));
}

/**
 * Renders the buttons that lower and raise the number of a filter, between the
 * smallest and the largest one of the column. From an empty field the first goes
 * to the largest and the second to the smallest.
 */
function NumberSteps<Row>({
    table,
    column,
    words,
    text,
    onStep,
}: FilterLinePropsType<Row> & {
    /** What the field holds. */
    readonly text: string;
    /** Runs with the new number. */
    readonly onStep: (next: string) => void;
}): ReactElement {
    let lowest = Infinity;
    let highest = -Infinity;
    for (const row of table.allRows) {
        const value = column.value?.(row);
        if (typeof value !== "number") continue;
        lowest = Math.min(lowest, value);
        highest = Math.max(highest, value);
    }
    const below = text === "" ? highest : stepped(text, -1);
    const above = text === "" ? lowest : stepped(text, 1);
    const steps = [
        {
            words: words.decrease,
            Icon: Minus,
            next: Math.min(below, highest),
            isPossible: below >= lowest,
        },
        {
            words: words.increase,
            Icon: Plus,
            next: Math.max(above, lowest),
            isPossible: above <= highest,
        },
    ];

    return (
        <>
            {steps.map(({ words: name, Icon, next, isPossible }) => (
                <Button
                    key={name}
                    variant="muted-ghost"
                    size="icon-xs"
                    className="size-6"
                    aria-label={`${name}: ${column.header}`}
                    disabled={!isPossible}
                    focusableWhenDisabled
                    onClick={() => {
                        onStep(String(next));
                    }}
                >
                    <Icon aria-hidden="true" />
                </Button>
            ))}
        </>
    );
}

/**
 * Renders a button that opens a filter for each column that has a `value` or a
 * `text`, one on each line. The `filter` of the column says whether that is a field
 * for words, a field for a number or a checkbox for each value. The button counts
 * the filters that are in use. An X empties a field, and from two on a button
 * below them empties all. An icon alone as the children is named by `label` and
 * that count.
 *
 * @example
 * <DataTableFilters table={table} />
 * @see {@link DataTableFilter} One of the filters, to place on its own.
 */
export function DataTableFilters<Row>({
    table,
    label: given,
    clearLabel = "Clear filters",
    increaseLabel = "Increase",
    decreaseLabel = "Decrease",
    placeholder = "Any",
    minimumPlaceholder = "Minimum",
    countText = (found) => rowCountText(found, 0),
    className,
    children,
    ...props
}: DataTableFiltersPropsType<Row>): ReactElement {
    const label = wordsOr(given, "Filters");
    const { columns, filters, setFilter, found } = table;
    const fields = useRef<HTMLDivElement>(null);
    const used = columns.filter(
        ({ id }) => !isFilterEmpty(filterOf(table, id) ?? ""),
    ).length;
    const words = {
        clear: clearLabel,
        increase: increaseLabel,
        decrease: decreaseLabel,
        placeholder,
        minimum: minimumPlaceholder,
    };

    return (
        <Popover>
            <PopoverTrigger
                data-slot="data-table-filters"
                variant="ghost"
                {...props}
                aria-label={
                    props["aria-label"] ??
                    nameFor(
                        isDrawn(children) ? children : label,
                        used > 0 ? `${label} ${String(used)}` : label,
                    )
                }
                className={cn("aria-expanded:bg-muted-accent", className)}
            >
                {isDrawn(children) ? (
                    children
                ) : (
                    <>
                        <ListFilter className="size-4" aria-hidden="true" />
                        {label}
                    </>
                )}
                {used > 0 && <Badge size="sm">{used}</Badge>}
            </PopoverTrigger>
            <PopoverContent
                data-slot="data-table-filters-content"
                ref={fields}
                align="end"
                aria-label={label}
                className="w-60 grid-cols-[auto_minmax(0,1fr)] gap-2 open:grid"
            >
                {columns
                    .filter(({ value, text }) => value ?? text)
                    .map((column) =>
                        column.filter === "choice" ? (
                            <ChoiceFilter
                                key={column.id}
                                table={table}
                                column={column}
                            />
                        ) : (
                            <FieldFilter
                                key={column.id}
                                table={table}
                                column={column}
                                words={words}
                            />
                        ),
                    )}
                {used > 1 && (
                    <Button
                        variant="muted-ghost"
                        size="xs"
                        className="col-start-2 justify-self-end"
                        onClick={() => {
                            // This button goes away, so the focus moves first.
                            fields.current?.querySelector("input")?.focus();
                            for (const id in filters) setFilter(id, "");
                        }}
                    >
                        {clearLabel}
                    </Button>
                )}
                <VisuallyHidden role="status">
                    {countText(found.length)}
                </VisuallyHidden>
            </PopoverContent>
        </Popover>
    );
}

/**
 * Renders a button that opens the list of the columns, to show and hide them. The
 * last one that is shown cannot be hidden. An icon alone as the children is named
 * by `label`.
 *
 * @example
 * <DataTableColumns table={table} />
 * @see DataTableModule
 */
export function DataTableColumns<Row>({
    table,
    label: given,
    children,
    ...props
}: DataTableColumnsPropsType<Row>): ReactElement {
    const label = wordsOr(given, "Columns");
    const { columns, shownColumns, hidden, setHidden } = table;

    return (
        <Popover>
            <PopoverTrigger
                data-slot="data-table-columns"
                variant="outline"
                {...props}
                aria-label={props["aria-label"] ?? nameFor(children, label)}
            >
                {isDrawn(children) ? (
                    children
                ) : (
                    <>
                        <Columns3 className="size-4" aria-hidden="true" />
                        {label}
                    </>
                )}
            </PopoverTrigger>
            <PopoverContent
                data-slot="data-table-columns-content"
                align="end"
                aria-label={label}
                className="gap-2 open:grid"
            >
                {columns.map(({ id, header }) => {
                    const isShown = !hidden.includes(id);

                    return (
                        <Label key={id}>
                            <Checkbox
                                checked={isShown}
                                disabled={isShown && shownColumns.length === 1}
                                onCheckedChange={(checked) => {
                                    setHidden(
                                        checked
                                            ? hidden.filter((one) => one !== id)
                                            : [...hidden, id],
                                    );
                                }}
                            />{" "}
                            {header}
                        </Label>
                    );
                })}
            </PopoverContent>
        </Popover>
    );
}

/**
 * Renders how many rows there are and are chosen, and the page numbers.
 *
 * @example
 * <DataTablePages table={table} />
 * @see DataTableModule
 */
export function DataTablePages<Row>({
    table,
    label = "Pages of the table",
    countText = rowCountText,
    numberProps,
    previousProps,
    nextProps,
    className,
    ...props
}: DataTablePagesPropsType<Row>): ReactElement {
    const { found, picked, page, pageCount, setPage } = table;

    return (
        <div
            data-slot="data-table-pages"
            {...props}
            className={cn(
                "flex flex-wrap items-center justify-between gap-3",
                className,
            )}
        >
            <p
                data-slot="data-table-status"
                className="text-sm text-muted-foreground"
                aria-live="polite"
            >
                {countText(found.length, picked.length)}
            </p>
            <Pagination
                label={label}
                count={pageCount}
                page={page}
                onPageChange={setPage}
            >
                <PaginationContent>
                    <PaginationItem>
                        <PaginationPrevious {...previousProps} />
                    </PaginationItem>
                    <PaginationPages {...numberProps} />
                    <PaginationItem>
                        <PaginationNext {...nextProps} />
                    </PaginationItem>
                </PaginationContent>
            </Pagination>
        </div>
    );
}
