/**
 * The styled Kanban and its Parts, built on the Sortable, the ScrollArea and
 * the Badge.
 */

import {
    createContext,
    useContext,
    useLayoutEffect,
    useRef,
    type ComponentPropsWithRef,
    type ReactElement,
    type ReactNode,
} from "react";
import { cn, focusableSelector } from "linen-ui";
import {
    kanbanCardClassName,
    kanbanCardsClassName,
    kanbanClassName,
    kanbanColumnClassName,
    kanbanHeaderClassName,
    kanbanProps,
    kanbanTitleClassName,
} from "../core/kanban-definition.js";
import { Badge } from "../../../elements/badge/react/badge.js";
import { ScrollArea } from "../../../elements/scroll-area/react/scroll-area.js";
import {
    Sortable,
    SortableGroup,
    SortableItem,
    useSortableValues,
    type SortableGroupPropsType,
    type SortableItemPropsType,
    type SortablePropsType,
} from "../../../elements/sortable/react/sortable.js";
import { VisuallyHidden } from "../../../elements/visually-hidden/react/visually-hidden.js";

/**
 * The props of Kanban: those of a SortableGroup, and every other one of the
 * `div` that holds the columns. The children are KanbanColumns.
 */
export type KanbanPropsType = SortableGroupPropsType & {
    /** The accessible name of the board. */
    readonly label: string;
};

/**
 * Renders a board of columns whose cards are dragged from one column to
 * another, or moved with the keys as in a SortableGroup.
 *
 * The values name the cards of each column, by the `value` of the column. The
 * columns stand side by side and scroll sideways where they have no room, one
 * column at a time on a narrow screen. A finger holds a card for a moment before
 * it drags it, so a swipe scrolls the board.
 *
 * @example
 * <Kanban label="Website" defaultValues={{ ideas: ["logo"], done: [] }}>
 *     <KanbanColumn value="ideas" title="Ideas">
 *         <KanbanColumnHeader />
 *         <KanbanCards>
 *             {(cards) =>
 *                 cards.map((id) => (
 *                     <KanbanCard key={id} value={id}>{id}</KanbanCard>
 *                 ))
 *             }
 *         </KanbanCards>
 *     </KanbanColumn>
 * </Kanban>
 * @see {@link KanbanColumn} One column of the board.
 */
export function Kanban({
    label,
    disabled = kanbanProps.disabled.default,
    className,
    ...props
}: KanbanPropsType): ReactElement {
    return (
        // A snap would pull the board back while a drag scrolls it.
        <ScrollArea
            label={label}
            orientation="horizontal"
            scrollbarGap="sm"
            className="snap-x snap-mandatory has-data-dragging:snap-none"
        >
            <SortableGroup
                data-slot="kanban"
                {...props}
                disabled={disabled}
                className={cn(kanbanClassName(), className)}
            />
        </ScrollArea>
    );
}

/** What a column shares with its header and its cards. */
const ColumnContext = createContext<{
    readonly value: string;
    readonly title: string;
    readonly limit: number | undefined;
} | null>(null);

/** Gives the column around, or throws outside of one. */
function useColumn(part: string): {
    readonly value: string;
    readonly title: string;
    readonly limit: number | undefined;
} {
    const column = useContext(ColumnContext);
    if (column === null) {
        throw new Error(`${part} must be inside a KanbanColumn.`);
    }

    return column;
}

/** The props of KanbanColumn, and every other one of its `section`. */
export type KanbanColumnPropsType = Omit<
    ComponentPropsWithRef<"section">,
    "title" | "aria-label"
> & {
    /** The name of this column in the values of the Kanban. */
    readonly value: string;
    /** Its heading, which also names the column and its list. */
    readonly title: string;
    /**
     * The most cards it should hold. The header shows the count against it and
     * marks a column that has that many. It does not stop a drop.
     */
    readonly limit?: number | undefined;
};

/**
 * Renders one column of a Kanban as a named region. All of it takes a drop.
 *
 * It has `data-full` while it holds `limit` cards or more.
 *
 * @example
 * <KanbanColumn value="doing" title="In progress" limit={3}>
 *     <KanbanColumnHeader />
 *     <KanbanCards />
 * </KanbanColumn>
 * @see {@link Kanban} The board.
 */
export function KanbanColumn({
    value,
    title,
    limit,
    className,
    ...props
}: KanbanColumnPropsType): ReactElement {
    const count = useSortableValues(value).length;

    return (
        <ColumnContext value={{ value, title, limit }}>
            <section
                data-slot="kanban-column"
                {...props}
                className={cn(kanbanColumnClassName(), className)}
                aria-label={title}
                data-sortable-zone=""
                data-full={
                    limit !== undefined && count >= limit ? "" : undefined
                }
            />
        </ColumnContext>
    );
}

/**
 * The props of KanbanColumnHeader, and every other one of its `div`. The children
 * are actions, at its end.
 */
export type KanbanColumnHeaderPropsType = ComponentPropsWithRef<"div"> & {
    /**
     * Says to a screen reader that a column is at its limit.
     *
     * @defaultValue `"Column is full"`
     */
    readonly fullLabel?: string | undefined;
    /** Actions of the column, at the end of the header. */
    readonly children?: ReactNode;
};

/**
 * Renders the title of a column as a heading, with the count of its cards, and
 * `count / limit` when it has a limit.
 *
 * @example
 * <KanbanColumnHeader>
 *     <Button variant="ghost" size="icon-xs" aria-label="Add a card">+</Button>
 * </KanbanColumnHeader>
 * @see {@link KanbanColumn} The column it heads.
 */
export function KanbanColumnHeader({
    fullLabel = "Column is full",
    className,
    children,
    ...props
}: KanbanColumnHeaderPropsType): ReactElement {
    const { value, title, limit } = useColumn("KanbanColumnHeader");
    const count = useSortableValues(value).length;
    const isFull = limit !== undefined && count >= limit;

    return (
        <div
            data-slot="kanban-column-header"
            {...props}
            className={cn(kanbanHeaderClassName(), className)}
        >
            <h3
                data-slot="kanban-column-title"
                className={kanbanTitleClassName()}
            >
                {title}
            </h3>
            <Badge size="sm" variant={isFull ? "warn-light" : "muted-light"}>
                {limit === undefined
                    ? String(count)
                    : `${String(count)} / ${String(limit)}`}
            </Badge>
            {isFull && <VisuallyHidden>{fullLabel}</VisuallyHidden>}
            {children && (
                <div className="ms-auto flex shrink-0 gap-1">{children}</div>
            )}
        </div>
    );
}

/** The props of KanbanCards: those of a Sortable that the column does not give. */
export type KanbanCardsPropsType = Omit<
    SortablePropsType,
    | "label"
    | "list"
    | "values"
    | "defaultValues"
    | "onValuesChange"
    | "labels"
    | "orientation"
    | "gap"
> & {
    /**
     * The space between the cards: `xs`, `sm`, `md`, `lg` or `xl`.
     *
     * @defaultValue `"sm"`
     */
    readonly gap?: SortablePropsType["gap"];
    /**
     * The most height the cards take, in pixels, before they scroll.
     *
     * @defaultValue `384`
     */
    readonly height?: number | undefined;
    /**
     * The accessible name of the region that scrolls, from the title of the
     * column.
     *
     * @defaultValue `(title) => `${title} cards``
     */
    readonly regionLabel?: ((title: string) => string) | undefined;
};

/**
 * Renders the list of cards of a column. It scrolls inside when they are taller
 * than `height`. While no card takes the focus, as in a board that is disabled,
 * the list is a stop of the Tab key, so the arrow keys still scroll it. The
 * children are KanbanCards, or a function that draws them from the values of the
 * column.
 *
 * @example
 * <KanbanCards height={240}>
 *     {(cards) =>
 *         cards.map((id) => (
 *             <KanbanCard key={id} value={id}>{id}</KanbanCard>
 *         ))
 *     }
 * </KanbanCards>
 * @see {@link KanbanCard} One card.
 */
export function KanbanCards({
    height = 384,
    regionLabel = (title) => `${title} cards`,
    gap = "sm",
    className,
    ...props
}: KanbanCardsPropsType): ReactElement {
    const { value, title } = useColumn("KanbanCards");
    // Draws this again with the cards, so that the effect sees them as they are,
    // also in an app where the React Compiler keeps the rest still.
    useSortableValues(value);
    const region = useRef<HTMLDivElement>(null);
    useLayoutEffect(() => {
        const box = region.current as HTMLDivElement;
        const hasStop = [
            ...box.querySelectorAll<HTMLElement>(focusableSelector),
        ].some(
            (one) =>
                one.tabIndex >= 0 &&
                // The copy of a dropped card is still on its way.
                !one.matches(":disabled, [type=hidden], [inert], [inert] *"),
        );
        // From a card that has focus the arrows scroll the list. Without one, the
        // list itself has to take the focus, or the keys could not scroll it.
        box.tabIndex =
            box.querySelector("li:not([inert], [inert] *)") && !hasStop
                ? 0
                : -1;
    });

    return (
        <ScrollArea
            ref={region}
            label={regionLabel(title)}
            orientation="vertical"
            height={height}
            tabIndex={-1}
            className="h-auto"
        >
            <Sortable
                data-slot="kanban-cards"
                {...props}
                list={value}
                label={title}
                gap={gap}
                className={cn(kanbanCardsClassName(), className)}
            />
        </ScrollArea>
    );
}

/** The props of KanbanCard: those of a SortableItem. */
export type KanbanCardPropsType = SortableItemPropsType;

/**
 * Renders one card of a column, on a card surface.
 *
 * @example
 * <KanbanCard value="logo">Draw the logo</KanbanCard>
 * @see {@link KanbanCards} The list that holds it.
 */
export function KanbanCard({
    className,
    ...props
}: KanbanCardPropsType): ReactElement {
    return (
        <SortableItem
            data-slot="kanban-card"
            {...props}
            className={cn(kanbanCardClassName(), className)}
        />
    );
}
