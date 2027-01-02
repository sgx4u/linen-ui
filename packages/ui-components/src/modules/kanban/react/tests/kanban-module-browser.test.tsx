import { act } from "react";
import { expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import { FieldModule } from "../../../field-module/react/field-module.js";
import { KanbanModule, type KanbanModulePropsType } from "../kanban-module.js";

test("cards that change later show, and the others stay where they were put", async () => {
    const board = (
        cards: readonly string[],
        cardColumns: readonly string[],
        disabled = false,
    ) => (
        <form>
            <KanbanModule
                label="Website"
                columns={["Ideas", "Done"]}
                cards={cards}
                cardColumns={cardColumns}
                name="card"
                disabled={disabled}
            />
        </form>
    );
    const { host, redraw } = mount(board(["Blog", "Logo"], ["Ideas", "Ideas"]));
    await stylePage();
    const form = host.querySelector("form") as HTMLFormElement;
    const sent = () => new FormData(form).getAll("card");
    expect(sent()).toEqual(["Ideas/Blog", "Ideas/Logo"]);

    (
        host.querySelectorAll("[data-slot=kanban-card]")[1] as HTMLElement
    ).focus();
    await act(async () => {
        await userEvent.keyboard(" {ArrowRight}{Enter}");
    });
    expect(sent()).toEqual(["Ideas/Blog", "Done/Logo"]);

    // One goes, one comes, and the moved card is in another place of the list.
    redraw(board(["Logo", "Menu"], ["Ideas", "Ideas"]));
    expect(sent()).toEqual(["Ideas/Menu", "Done/Logo"]);

    act(() => {
        form.reset();
    });
    await vi.waitFor(() => {
        expect(sent()).toEqual(["Ideas/Logo", "Ideas/Menu"]);
    });

    redraw(board(["Logo", "Menu"], ["Ideas", "Ideas"], true));
    expect(sent()).toEqual([]);
});

test("a card with no column starts in the first, and a new column can come later", () => {
    const board = (columns: readonly string[]) => (
        <form>
            <KanbanModule
                label="Website"
                columns={columns}
                cards={["Blog", "Logo"]}
                cardColumns={["Later"]}
                name="card"
            />
        </form>
    );
    const { host, redraw } = mount(board(["Ideas"]));
    const sent = () =>
        new FormData(host.querySelector("form") as HTMLFormElement).getAll("card");
    expect(sent()).toEqual(["Ideas/Blog", "Ideas/Logo"]);

    redraw(board(["Ideas", "Later"]));
    expect(sent()).toEqual(["Ideas/Blog", "Ideas/Logo"]);
    expect(
        host.querySelectorAll("[data-slot=kanban-column-header]")[1]
            ?.textContent,
    ).toBe("Later0");
});

test("a card whose column changes in the Props goes there, and the others stay", async () => {
    const board = (cardColumns: readonly string[]) => (
        <form>
            <KanbanModule
                label="Website"
                columns={["Ideas", "Done"]}
                cards={["Blog", "Logo"]}
                cardColumns={cardColumns}
                name="card"
            />
        </form>
    );
    const { host, redraw } = mount(board(["Ideas", "Ideas"]));
    await stylePage();
    const form = host.querySelector("form") as HTMLFormElement;
    const sent = () => new FormData(form).getAll("card");
    (
        host.querySelectorAll("[data-slot=kanban-card]")[1] as HTMLElement
    ).focus();
    await act(async () => {
        await userEvent.keyboard(" {ArrowRight}{Enter}");
    });

    redraw(board(["Done", "Ideas"]));
    expect(sent()).toEqual(["Done/Logo", "Done/Blog"]);
    redraw(board(["Ideas", "Ideas"]));
    expect(sent()).toEqual(["Ideas/Blog", "Done/Logo"]);
});

test("the region of the cards has the words of the app", () => {
    const board = (cardsProps?: KanbanModulePropsType["cardsProps"]) => (
        <KanbanModule
            label="Website"
            columns={["Ideas"]}
            cards={["Blog"]}
            cardColumns={["Ideas"]}
            cardsProps={cardsProps}
        />
    );
    const { host, redraw } = mount(board());
    expect(host.querySelector('[aria-label="Ideas cards"]')).not.toBeNull();

    redraw(board({ regionLabel: (title) => `Cartes : ${title}` }));
    expect(host.querySelector('[aria-label="Cartes : Ideas"]')).not.toBeNull();
    expect(host.querySelector('[aria-label="Ideas cards"]')).toBeNull();
});

test("a card in a disabled fieldset is not moved", async () => {
    const changed = vi.fn();
    const { host } = mount(
        <fieldset disabled>
            <KanbanModule
                label="Website"
                columns={["Ideas", "Done"]}
                cards={["Blog"]}
                cardColumns={["Ideas"]}
                onValuesChange={changed}
            />
        </fieldset>,
    );
    await stylePage();

    (host.querySelector("[data-slot=kanban-card]") as HTMLElement).focus();
    await act(async () => {
        await userEvent.keyboard(" {ArrowRight}");
    });

    expect(changed).not.toHaveBeenCalled();
});

test("a lifted card is the one that moves when the cards before it change", async () => {
    const changed = vi.fn();
    const board = (cards: readonly string[]) => (
        <KanbanModule
            label="Website"
            columns={["Ideas", "Done"]}
            cards={cards}
            cardColumns={cards.map(() => "Ideas")}
            onValuesChange={changed}
        />
    );
    const { host, redraw } = mount(board(["Blog", "Logo"]));
    await stylePage();
    const cardsOf = (column: string) =>
        [
            ...host.querySelectorAll(
                `[data-sortable-list="${column}"] > [data-slot=kanban-card]`,
            ),
        ].map((card) => card.textContent);

    (
        host.querySelectorAll("[data-slot=kanban-card]")[1] as HTMLElement
    ).focus();
    await act(async () => {
        await userEvent.keyboard(" ");
    });
    redraw(board(["Menu", "Blog", "Logo"]));
    await act(async () => {
        await userEvent.keyboard("{ArrowRight}");
    });

    expect(cardsOf("Done")).toEqual(["Logo"]);
    expect(changed).toHaveBeenLastCalledWith({
        Ideas: ["0", "1"],
        Done: ["2"],
    });
});

test("a reset of the form is told, also when no card had moved", async () => {
    const changed = vi.fn();
    const { host } = mount(
        <form>
            <KanbanModule
                label="Website"
                columns={["Ideas", "Done"]}
                cards={["Blog", "Logo"]}
                cardColumns={["Done", "Done"]}
                onValuesChange={changed}
            />
        </form>,
    );

    act(() => {
        host.querySelector("form")?.reset();
    });
    await vi.waitFor(() => {
        expect(changed.mock.calls).toEqual([[{ Ideas: [], Done: ["0", "1"] }]]);
    });
});

test("a Field with an error marks the board for a style of your own", () => {
    const { host } = mount(
        <FieldModule label="Website" error="Finish a card">
            <KanbanModule
                label="Website"
                columns={["Ideas"]}
                cards={["Blog"]}
                cardColumns={["Ideas"]}
            />
        </FieldModule>,
    );
    const board = host.querySelector("[data-slot=kanban]") as HTMLElement;

    expect(board.dataset["status"]).toBe("danger");
    expect(board.hasAttribute("state")).toBe(false);
});

test("a column that is given twice is one column, with its cards", () => {
    const { host } = mount(
        <KanbanModule
            label="Website"
            columns={["Ideas", "Done", "Ideas"]}
            cards={["Blog", "Logo"]}
            cardColumns={["Ideas", "Done"]}
        />,
    );

    expect(
        [...host.querySelectorAll("[data-slot=kanban-column]")].map(
            (column) => column.textContent,
        ),
    ).toEqual(["Ideas1Blog", "Done1Logo"]);
});

test("a new order of the app shows until the visitor moves a card", async () => {
    const changed = vi.fn();
    const board = (
        cards: readonly string[],
        cardColumns: readonly string[] = ["Ideas", "Ideas", "Ideas"],
    ) => (
        <form>
            <KanbanModule
                label="Website"
                columns={["Ideas", "Done"]}
                cards={cards}
                cardColumns={cardColumns}
                name="card"
                onValuesChange={changed}
            />
        </form>
    );
    const { host, redraw } = mount(board(["Blog", "Logo", "Menu"]));
    await stylePage();
    const form = host.querySelector("form") as HTMLFormElement;
    const sent = () => new FormData(form).getAll("card");
    const press = async (keys: string) => {
        (host.querySelector("[data-slot=kanban-card]") as HTMLElement).focus();
        await act(async () => {
            await userEvent.keyboard(keys);
        });
    };

    redraw(board(["Menu", "Blog", "Logo"]));
    expect(sent()).toEqual(["Ideas/Menu", "Ideas/Blog", "Ideas/Logo"]);
    // One that is new, and one that changes its column, are in the order too.
    redraw(board(["Shop", "Menu", "Blog"], ["Ideas", "Ideas", "Done"]));
    redraw(board(["Blog", "Shop", "Menu"]));
    expect(sent()).toEqual(["Ideas/Blog", "Ideas/Shop", "Ideas/Menu"]);
    expect(changed).not.toHaveBeenCalled();

    // A move that is canceled is none.
    await press(" {ArrowRight}{Escape}");
    redraw(board(["Blog", "Logo", "Menu"]));
    expect(sent()).toEqual(["Ideas/Blog", "Ideas/Logo", "Ideas/Menu"]);

    await press(" {ArrowDown}{Enter}");
    redraw(board(["Menu", "Logo", "Blog"]));
    redraw(board(["Menu", "Blog", "Logo"]));
    expect(sent()).toEqual(["Ideas/Logo", "Ideas/Blog", "Ideas/Menu"]);

    act(() => {
        form.reset();
    });
    await vi.waitFor(() => {
        expect(sent()).toEqual(["Ideas/Menu", "Ideas/Blog", "Ideas/Logo"]);
    });
    redraw(board(["Logo", "Menu", "Blog"]));
    expect(sent()).toEqual(["Ideas/Logo", "Ideas/Menu", "Ideas/Blog"]);
});

test("an app that gives the board of the visitor back can change it again", async () => {
    const board = (
        cards: readonly string[],
        cardColumns: readonly string[],
    ) => (
        <form>
            <KanbanModule
                label="Website"
                columns={["Ideas", "Done"]}
                cards={cards}
                cardColumns={cardColumns}
                name="card"
            />
        </form>
    );
    const { host, redraw } = mount(
        board(["Blog", "Logo", "Menu"], ["Ideas", "Done", "Done"]),
    );
    await stylePage();
    (host.querySelector("[data-slot=kanban-card]") as HTMLElement).focus();
    await act(async () => {
        await userEvent.keyboard(" {ArrowRight}{Enter}");
    });

    redraw(board(["Blog", "Logo", "Menu"], ["Done", "Done", "Done"]));
    redraw(board(["Menu", "Logo", "Blog"], ["Done", "Done", "Done"]));
    expect(
        new FormData(host.querySelector("form") as HTMLFormElement).getAll("card"),
    ).toEqual(["Done/Menu", "Done/Logo", "Done/Blog"]);
});
