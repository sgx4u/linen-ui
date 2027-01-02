/**
 * The module of the Kanban: its Parts, arranged from lists of words. A Kanban
 * Node in a Page document renders through it.
 */

import { isEqualArray } from "@sgx4u/array";
import { useState, type ReactElement } from "react";
import { Slot, useFormReset } from "linen-ui/react";
import type { SortableValuesType } from "../../../elements/sortable/core/sortable-order.js";
import {
    Kanban,
    KanbanCard,
    KanbanCards,
    KanbanColumn,
    KanbanColumnHeader,
    type KanbanCardsPropsType,
    type KanbanPropsType,
} from "./kanban.js";

/** The Props of a `KanbanModule`: those of a `Kanban`, and its words. */
export type KanbanModulePropsType = Omit<
    KanbanPropsType,
    "children" | "values" | "defaultValues" | "onValuesChange"
> & {
    /** The titles of the columns. One that is given twice is one column. */
    readonly columns: readonly string[];
    /** The words of the cards, in the order they have in their columns. */
    readonly cards: readonly string[];
    /** The title of the column each card starts in, in the order of `cards`. */
    readonly cardColumns: readonly string[];
    /**
     * Called when a card is moved, and on a reset of its form, also when no card
     * had moved, with the places in `cards` of those of every column, as text:
     * `{ Ideas: [], Done: ["1", "0"] }`.
     */
    readonly onValuesChange?: KanbanPropsType["onValuesChange"];
    /** The name each card is sent under in a form, as `Column/Card`. */
    readonly name?: string | undefined;
    /** Props for the `KanbanCards` of each column, such as `regionLabel`. */
    readonly cardsProps?: Omit<KanbanCardsPropsType, "children"> | undefined;
    /**
     * How it stands: `none` or `danger`, which a `FieldControl` gives with an
     * error. It is in `data-status`, for a style of your own.
     * @defaultValue `"none"`
     */
    readonly state?: "none" | "danger" | undefined;
};

/** A name for each card that tells two alike apart, such as `Add a blog 0`. */
function namesOf(cards: readonly string[]): readonly string[] {
    const counts = new Map<string, number>();

    return cards.map((card) => {
        const count = counts.get(card) ?? 0;
        counts.set(card, count + 1);

        return `${card} ${String(count)}`;
    });
}

/**
 * Renders a board whose cards are dragged from one column to another.
 *
 * A card whose column is not in `columns` starts in the first one. One whose
 * column in `cardColumns` changes later goes to that one. A new order of `cards`
 * shows while the visitor has moved nothing. After a move the cards stay where
 * they are, and one that is added comes last in its column, until the lists have
 * them in those same places or the form around the board is reset.
 *
 * @example
 * <KanbanModule
 *     label="Website"
 *     columns={["Ideas", "Done"]}
 *     cards={["Add a blog", "Name the website"]}
 *     cardColumns={["Ideas", "Done"]}
 * />
 * @see {@link Kanban} Composes the Parts by hand.
 */
export function KanbanModule({
    columns: titles,
    cards,
    cardColumns,
    name,
    onValuesChange,
    cardsProps,
    state = "none",
    ...props
}: KanbanModulePropsType): ReactElement {
    const columns = [...new Set(titles)];
    const names = namesOf(cards);
    /** The names of the cards that start in each column. */
    const starts = Object.fromEntries(
        columns.map((column, at) => [
            column,
            names.filter((_, place) => {
                const own = columns.indexOf(cardColumns[place] ?? "");

                return Math.max(own, 0) === at;
            }),
        ]),
    );
    /** Tells the app the places in `cards` of the cards of each column. */
    const report = (values: SortableValuesType): void => {
        onValuesChange?.(
            Object.fromEntries(
                Object.entries(values).map(([column, own]) => [
                    column,
                    own.map((card) => String(names.indexOf(card))),
                ]),
            ),
        );
    };
    /** What is held for `values`, with the Props they belong to. */
    const heldOf = (values: SortableValuesType, isMoved: boolean) => ({
        values,
        names,
        starts: cardColumns,
        /** Whether the visitor has put them in other places than the Props. */
        isMoved:
            isMoved &&
            columns.some(
                (column) =>
                    !isEqualArray({
                        first: values[column] as readonly string[],
                        second: starts[column] as readonly string[],
                    }),
            ),
    });
    /** Where the cards are, and the names and columns the Props had then. */
    const [held, setHeld] = useState(heldOf(starts, false));
    const resets = useFormReset(() => {
        setHeld(heldOf(starts, false));
        report(starts);
    });
    /** Where the cards are now. One that is new, or whose Prop changed, starts. */
    const shown = Object.fromEntries(
        columns.map((column) => [
            column,
            (held.values[column] ?? []).filter((card) => {
                const start = cardColumns[names.indexOf(card)];
                const isMoved =
                    start !== held.starts[held.names.indexOf(card)] &&
                    start !== column;

                return names.includes(card) && !isMoved;
            }),
        ]),
    );
    const placed = new Set(Object.values(shown).flat());
    for (const column of columns) {
        shown[column]?.push(
            ...(starts[column] as string[]).filter((card) => !placed.has(card)),
        );
        if (!held.isMoved) {
            shown[column]?.sort(
                (first, second) => names.indexOf(first) - names.indexOf(second),
            );
        }
    }
    if (
        !isEqualArray({ first: names, second: held.names }) ||
        !isEqualArray({ first: cardColumns, second: held.starts })
    ) {
        setHeld(heldOf(shown, held.isMoved));
    }

    return (
        <Slot ref={resets}>
            <Kanban
                data-status={state}
                {...props}
                values={shown}
                onValuesChange={(values) => {
                    setHeld(heldOf(values, true));
                    report(values);
                }}
            >
                {columns.map((column) => (
                    <KanbanColumn key={column} value={column} title={column}>
                        <KanbanColumnHeader />
                        <KanbanCards {...cardsProps}>
                            {(values) =>
                                values.map((value) => {
                                    const card = cards[names.indexOf(value)];

                                    return (
                                        <KanbanCard key={value} value={value}>
                                            {card}
                                            {name !== undefined &&
                                                props.disabled !== true && (
                                                    <input
                                                        type="hidden"
                                                        name={name}
                                                        value={`${column}/${String(card)}`}
                                                    />
                                                )}
                                        </KanbanCard>
                                    );
                                })
                            }
                        </KanbanCards>
                    </KanbanColumn>
                ))}
            </Kanban>
        </Slot>
    );
}
