/**
 * The styled Kanban's Definition. In a Page document a card is words. In JSX the
 * app holds the cards and draws each one.
 */

import { classNameOf, cn, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

const baseClasses = "flex w-full min-w-max items-stretch gap-4 p-0.5";
const columnClasses = "flex w-48 shrink-0 grow snap-start flex-col gap-1 rounded-xl bg-muted-accent p-1";
const headerClasses = "flex min-h-8 items-center gap-2 px-2 pt-1";
const titleClasses = "min-w-0 truncate text-sm font-semibold";
// The room is for the focus ring of a card, and an empty list takes a drop.
const cardsClasses = "min-h-24 p-1";
const cardClasses = "flex flex-col gap-2 rounded-md border bg-card p-3 text-start text-sm wrap-anywhere text-foreground shadow-xs";

const kanbanClasses = { base: baseClasses };

/** The Props of the Kanban: the source of their values and defaults. */
export const kanbanProps = {
    label: { type: "text", required: true },
    columns: { type: "text-list", required: true },
    cards: { type: "text-list", required: true },
    cardColumns: { type: "text-list", required: true },
    name: { type: "text" },
    disabled: { type: "boolean", default: false },
} as const;

/**
 * The Kanban: a board of columns whose cards are dragged from one column to
 * another. In a Page document a card is words, and `cardColumns` says which
 * column each one is in.
 */
export const kanbanDefinition: ComponentDefinitionType<typeof kanbanProps> =
    /* @__PURE__ */ defineComponent({
        name: "Kanban",
        description: "A board whose cards are dragged from column to column. cardColumns has the column of each card.",
        pattern: "static",
        parts: {
            root: { element: "div" },
            column: { element: "section", nameRequired: true },
            header: { element: "div" },
            cards: { element: "ul" },
            card: { element: "li" },
        },
        children: [],
        props: kanbanProps,
        classes: kanbanClasses,
    });

/**
 * Gives the classes of the row of columns.
 *
 * @example
 * kanbanClassName();
 * @see {@link kanbanDefinition} The Definition of the Kanban.
 * @see {@link kanbanColumnClassName} Gives the classes of one column.
 */
export function kanbanClassName(): string {
    return classNameOf(kanbanClasses);
}

/**
 * Gives the classes of one column.
 *
 * @example
 * kanbanColumnClassName();
 * @see {@link kanbanClassName} Gives the classes of the row of columns.
 */
export function kanbanColumnClassName(): string {
    return cn(columnClasses);
}

/**
 * Gives the classes of the header of a column.
 *
 * @example
 * kanbanHeaderClassName();
 * @see {@link kanbanTitleClassName} Gives the classes of its title.
 */
export function kanbanHeaderClassName(): string {
    return cn(headerClasses);
}

/**
 * Gives the classes of the title of a column.
 *
 * @example
 * kanbanTitleClassName();
 * @see {@link kanbanHeaderClassName} Gives the classes of the header.
 */
export function kanbanTitleClassName(): string {
    return cn(titleClasses);
}

/**
 * Gives the classes of the list of cards.
 *
 * @example
 * kanbanCardsClassName();
 * @see {@link kanbanCardClassName} Gives the classes of one card.
 */
export function kanbanCardsClassName(): string {
    return cn(cardsClasses);
}

/**
 * Gives the classes of one card.
 *
 * @example
 * kanbanCardClassName();
 * @see {@link kanbanCardsClassName} Gives the classes of the list of cards.
 */
export function kanbanCardClassName(): string {
    return cn(cardClasses);
}
