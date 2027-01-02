import { act, useState, type ReactElement } from "react";
import { expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import { keepsDrag } from "linen-ui";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import { SortableHandle } from "../../../../elements/sortable/react/sortable.js";
import {
    Kanban,
    KanbanCard,
    KanbanCards,
    KanbanColumn,
    KanbanColumnHeader,
    type KanbanColumnPropsType,
} from "../kanban.js";

test("the keys move a card to the next column, and the counts follow", async () => {
    const { host } = mount(
        <Kanban label="Website" defaultValues={{ todo: ["logo"], done: [] }}>
            {[
                { value: "todo", title: "To do", limit: undefined },
                { value: "done", title: "Done", limit: 1 },
            ].map(({ value, title, limit }) => (
                <KanbanColumn
                    key={value}
                    value={value}
                    title={title}
                    limit={limit}
                >
                    <KanbanColumnHeader>
                        <button type="button">Add</button>
                    </KanbanColumnHeader>
                    <KanbanCards>
                        {(cards) =>
                            cards.map((id) => (
                                <KanbanCard key={id} value={id}>
                                    {id}
                                </KanbanCard>
                            ))
                        }
                    </KanbanCards>
                </KanbanColumn>
            ))}
        </Kanban>,
    );
    await stylePage();
    const header = (at: number) =>
        host.querySelectorAll("[data-slot=kanban-column-header]")[at]
            ?.textContent;
    const done = host.querySelector("section[aria-label=Done]") as HTMLElement;

    expect(header(1)).toBe("Done0 / 1Add");
    expect(done.hasAttribute("data-full")).toBe(false);

    (host.querySelector("[data-slot=kanban-card]") as HTMLElement).focus();
    await act(async () => {
        await userEvent.keyboard(" {ArrowRight}{Enter}");
    });

    expect(done.querySelector("[data-slot=kanban-card]")?.textContent).toBe("logo");
    expect(done.hasAttribute("data-full")).toBe(true);
    expect(header(0)).toBe("To do0Add");
    expect(header(1)).toBe("Done1 / 1Column is fullAdd");
});

test("a Part outside its column says so", () => {
    expect(() => mount(<KanbanColumnHeader />)).toThrow("KanbanColumnHeader must be inside a KanbanColumn.");
});

test("the cards of a column scroll with the keys, also when none of them can be moved", async () => {
    /** One column with more cards than it shows. */
    const board = (given: {
        readonly board?: boolean;
        readonly cards?: boolean;
        readonly handles?: boolean;
        readonly values?: readonly string[];
    }) => (
        <Kanban
            label="Website"
            values={{ todo: given.values ?? ["a", "b", "c", "d"] }}
            disabled={given.board ?? false}
        >
            <KanbanColumn value="todo" title="To do">
                <KanbanCards height={60}>
                    {(cards) =>
                        cards.map((id) => (
                            <KanbanCard
                                key={id}
                                value={id}
                                disabled={given.cards ?? false}
                            >
                                {given.handles && <SortableHandle />}
                                {id}
                            </KanbanCard>
                        ))
                    }
                </KanbanCards>
            </KanbanColumn>
        </Kanban>
    );
    const { host, redraw } = mount(board({}));
    await stylePage();
    const region = host.querySelector('[aria-label="To do cards"]') as HTMLElement;
    expect(region.scrollHeight).toBeGreaterThan(region.clientHeight);
    // A card takes the focus, and the arrows scroll from there.
    expect(region.tabIndex).toBe(-1);

    redraw(board({ board: true }));
    expect(region.tabIndex).toBe(0);
    redraw(board({}));
    expect(region.tabIndex).toBe(-1);
    redraw(board({ cards: true }));
    expect(region.tabIndex).toBe(0);
    redraw(board({ handles: true }));
    expect(region.tabIndex).toBe(-1);
    redraw(board({ board: true, handles: true }));
    expect(region.tabIndex).toBe(0);
    redraw(board({ board: true, values: [] }));
    expect(region.tabIndex).toBe(-1);
});

/** A column that draws its first element again, as the React Compiler makes it. */
function StillColumn(props: KanbanColumnPropsType): ReactElement {
    const drawn = KanbanColumn(props);
    const [first] = useState(drawn);

    return first;
}

test("the cards take the focus of a board that is disabled later, also when only the cards are drawn again", () => {
    const board = (disabled: boolean) => (
        <Kanban
            label="Website"
            defaultValues={{ todo: ["a"] }}
            disabled={disabled}
        >
            <StillColumn value="todo" title="To do">
                <KanbanCards>
                    <KanbanCard value="a">a</KanbanCard>
                </KanbanCards>
            </StillColumn>
        </Kanban>
    );
    const { host, redraw } = mount(board(false));
    const region = host.querySelector('[aria-label="To do cards"]') as HTMLElement;
    expect(region.tabIndex).toBe(-1);

    redraw(board(true));
    expect(region.tabIndex).toBe(0);
    redraw(board(false));
    expect(region.tabIndex).toBe(-1);
});

test("a card keeps the drag that starts on it, and one that cannot move does not", () => {
    const { host } = mount(
        <Kanban label="Website" defaultValues={{ todo: ["a", "b"] }}>
            <KanbanColumn value="todo" title="To do">
                <KanbanCards>
                    <KanbanCard value="a">a</KanbanCard>
                    <KanbanCard value="b" disabled>
                        b
                    </KanbanCard>
                </KanbanCards>
            </KanbanColumn>
        </Kanban>,
    );

    expect(
        [...host.querySelectorAll("[data-slot=kanban-card]")].map(keepsDrag),
    ).toEqual([true, false]);
});

test("the cards take the focus when the last one that moves is dragged out", async () => {
    const { host } = mount(
        <Kanban
            label="Website"
            defaultValues={{ todo: ["a", "b", "c"], done: [], later: ["d"] }}
        >
            {["todo", "done", "later"].map((column) => (
                <KanbanColumn key={column} value={column} title={column}>
                    <KanbanCards height={60}>
                        {(cards) =>
                            cards.map((id) => (
                                <KanbanCard
                                    key={id}
                                    value={id}
                                    disabled={id === "b" || id === "c"}
                                >
                                    {id}
                                    <ul>
                                        <li>note</li>
                                    </ul>
                                </KanbanCard>
                            ))
                        }
                    </KanbanCards>
                </KanbanColumn>
            ))}
        </Kanban>,
    );
    await stylePage();
    const regionOf = (column: string) =>
        host.querySelector(`[aria-label="${column} cards"]`) as HTMLElement;
    /** Drags a card into the column with the name `done`. */
    const dragToDone = (id: string): void => {
        const card = host.querySelector(
            `[data-sortable-item=${id}]`,
        ) as HTMLElement;
        const from = card.getBoundingClientRect();
        const to = regionOf("done").getBoundingClientRect();
        const points = [
            [card, "pointerdown", from],
            [window, "pointermove", to],
            [window, "pointerup", to],
        ] as const;
        for (const [target, type, { x, y }] of points) {
            act(() => {
                target.dispatchEvent(
                    new PointerEvent(type, {
                        bubbles: true,
                        clientX: x + 20,
                        clientY: y + 20,
                        buttons: 1,
                        isPrimary: true,
                        pointerId: 1,
                        pointerType: "mouse",
                    }),
                );
            });
        }
    };

    dragToDone("a");
    expect(regionOf("done").textContent).toBe("anote");
    // Those that are left cannot move, and only the list can take the focus.
    expect(regionOf("todo").tabIndex).toBe(0);

    dragToDone("d");
    expect(regionOf("done").textContent).toContain("d");
    // A column with no card left has nothing to scroll.
    expect(regionOf("later").tabIndex).toBe(-1);
});
