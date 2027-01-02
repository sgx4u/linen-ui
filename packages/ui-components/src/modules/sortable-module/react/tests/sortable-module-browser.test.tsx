import { act } from "react";
import { expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { FieldModule } from "../../../field-module/react/field-module.js";
import { SortableModule } from "../sortable-module.js";

/** The words of the items, as the page shows them. */
const shown = (host: Element): string[] =>
    [...host.querySelectorAll<HTMLElement>("[data-sortable-item]")].map(
        (item) => item.dataset["sortableItem"] as string,
    );

test("options that change later show, in the order of the visitor", async () => {
    const changed = vi.fn();
    const list = (options: readonly string[]) => (
        <form>
            <SortableModule
                label="Sections"
                options={options}
                name="x"
                onValuesChange={changed}
            />
        </form>
    );
    const { host, redraw } = mount(list([]));
    redraw(list(["a", "b", "c"]));
    expect(shown(host)).toEqual(["a", "b", "c"]);

    (host.querySelector("[data-sortable-handle]") as HTMLElement).focus();
    await act(async () => {
        await userEvent.keyboard(" {ArrowDown}{Enter}");
    });
    expect(shown(host)).toEqual(["b", "a", "c"]);
    expect(changed).toHaveBeenLastCalledWith(["b", "a", "c"]);

    redraw(list(["a", "b", "d"]));
    expect(shown(host)).toEqual(["b", "a", "d"]);

    act(() => {
        host.querySelector("form")?.reset();
    });
    await vi.waitFor(() => {
        expect(shown(host)).toEqual(["a", "b", "d"]);
    });
});

test("the handles are named, in the words of the app when it gives them", () => {
    const list = (moveLabel?: (value: string) => string) => (
        <SortableModule label="x" options={["a", "b"]} moveLabel={moveLabel} />
    );
    const { host, redraw } = mount(list());
    const names = () =>
        [...host.querySelectorAll("[data-sortable-handle]")].map((handle) =>
            handle.getAttribute("aria-label"),
        );
    expect(names()).toEqual(["Move a", "Move b"]);

    redraw(list((value) => `Déplacer ${value}`));
    expect(names()).toEqual(["Déplacer a", "Déplacer b"]);
});

test("a Field with an error marks the list for a style of your own", () => {
    const { host } = mount(
        <FieldModule label="Sections" error="Put a first">
            <SortableModule label="Sections" options={["a", "b"]} />
        </FieldModule>,
    );
    const list = host.querySelector("[data-sortable-root]") as HTMLElement;

    expect(list.dataset["status"]).toBe("danger");
    expect(list.hasAttribute("state")).toBe(false);
});

test("a word that is given twice is one item, also after a move", async () => {
    const changed = vi.fn();
    const { host } = mount(
        <form>
            <SortableModule
                label="Day"
                options={["Break", "Talk", "Break", "Lunch"]}
                onValuesChange={changed}
            />
        </form>,
    );
    expect(shown(host)).toEqual(["Break", "Talk", "Lunch"]);

    (host.querySelector("[data-sortable-handle]") as HTMLElement).focus();
    await act(async () => {
        await userEvent.keyboard(" {ArrowDown}{ArrowDown}{Enter}");
    });

    expect(shown(host)).toEqual(["Talk", "Lunch", "Break"]);
    expect(changed).toHaveBeenLastCalledWith(["Talk", "Lunch", "Break"]);

    act(() => {
        host.querySelector("form")?.reset();
    });
    await vi.waitFor(() => {
        expect(changed).toHaveBeenLastCalledWith(["Break", "Talk", "Lunch"]);
    });
});

test("a new order of the app shows until the visitor moves an item", async () => {
    const changed = vi.fn();
    const list = (options: readonly string[]) => (
        <form>
            <SortableModule
                label="Sections"
                options={options}
                name="x"
                onValuesChange={changed}
            />
        </form>
    );
    const { host, redraw } = mount(list(["a", "b", "c"]));
    const form = host.querySelector("form") as HTMLFormElement;
    const press = async (at: number, keys: string) => {
        host.querySelectorAll<HTMLElement>("[data-sortable-handle]")[
            at
        ]?.focus();
        await act(async () => {
            await userEvent.keyboard(keys);
        });
    };

    redraw(list(["c", "a", "b"]));
    expect(shown(host)).toEqual(["c", "a", "b"]);
    expect(new FormData(form).getAll("x")).toEqual(["c", "a", "b"]);
    redraw(list(["d", "c", "a"]));
    expect(shown(host)).toEqual(["d", "c", "a"]);
    expect(changed).not.toHaveBeenCalled();

    // A move that is canceled is none.
    await press(0, " {ArrowDown}{Escape}");
    redraw(list(["a", "b", "c"]));
    expect(shown(host)).toEqual(["a", "b", "c"]);

    await press(0, " {ArrowDown}{Enter}");
    redraw(list(["c", "b", "a"]));
    redraw(list(["c", "a", "b"]));
    expect(shown(host)).toEqual(["b", "a", "c"]);
    // A list that is empty for a moment does not lose the move.
    redraw(list([]));
    redraw(list(["c", "a", "b"]));
    expect(shown(host)).toEqual(["b", "a", "c"]);

    act(() => {
        form.reset();
    });
    await vi.waitFor(() => {
        expect(shown(host)).toEqual(["c", "a", "b"]);
    });
    expect(changed).toHaveBeenLastCalledWith(["c", "a", "b"]);
    redraw(list(["b", "c", "a"]));
    expect(shown(host)).toEqual(["b", "c", "a"]);
});

test("an app that gives the order of the visitor back can change it again", async () => {
    const list = (options: readonly string[]) => (
        <SortableModule label="Sections" options={options} />
    );
    const { host, redraw } = mount(list(["a", "b", "c"]));
    (host.querySelector("[data-sortable-handle]") as HTMLElement).focus();
    await act(async () => {
        await userEvent.keyboard(" {ArrowDown}{Enter}");
    });

    redraw(list(["b", "a", "c"]));
    redraw(list(["c", "b", "a"]));
    expect(shown(host)).toEqual(["c", "b", "a"]);
});
