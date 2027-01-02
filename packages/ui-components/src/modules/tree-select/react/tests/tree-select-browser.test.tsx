import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { renderToString } from "react-dom/server";
import { hydrateRoot } from "react-dom/client";
import { act, type FormEvent } from "react";
import { mount } from "../../../../tests/mount.js";
import { TreeSelectModule } from "../tree-select-module.js";
import { TreeSelect, type TreeSelectItemType } from "../tree-select.js";

const items: readonly TreeSelectItemType[] = [
    {
        value: "forms",
        label: "Forms",
        children: [
            { value: "input", label: "Input" },
            { value: "button", label: "Button" },
            { value: "old", label: "Old", disabled: true },
        ],
    },
    { value: "card", label: "Card" },
];

const field = () => page.getByRole("combobox", { name: "Component" });
const item = (value: string): HTMLElement =>
    document.querySelector(
        `[role=treeitem][data-value=${value}]`,
    ) as HTMLElement;
const formValues = (host: HTMLElement): FormDataEntryValue[] =>
    new FormData(host.querySelector("form") as HTMLFormElement).getAll("pick");

test("the keys open on the chosen item, choose, and give focus back", async () => {
    const onValueChange = vi.fn();
    const { host } = mount(
        <form>
            <TreeSelect
                label="Component"
                name="pick"
                items={items}
                defaultValue="button"
                onValueChange={onValueChange}
            />
        </form>,
    );
    await expect.element(field()).toHaveTextContent("Button");

    (field().element() as HTMLElement).focus();
    await userEvent.keyboard("{ArrowDown}");
    await vi.waitFor(() => {
        expect(document.activeElement).toBe(item("button"));
    });
    await userEvent.keyboard("{Escape}");
    await expect.element(field()).toHaveFocus();

    await userEvent.keyboard("{Enter}");
    await vi.waitFor(() => {
        expect(document.activeElement).toBe(item("button"));
    });
    await userEvent.keyboard("{ArrowUp}{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith("input");
    await expect.element(field()).toHaveFocus();
    await expect.element(field()).toHaveTextContent("Input");
    expect(formValues(host)).toEqual(["input"]);
});

test("with several, a checkbox and the space bar check all inside", async () => {
    const onValueChange = vi.fn();
    const { host } = mount(
        <form>
            <TreeSelect
                multiple
                label="Component"
                name="pick"
                required
                items={items}
                onValueChange={onValueChange}
            />
        </form>,
    );
    const form = host.querySelector("form") as HTMLFormElement;
    expect(form.checkValidity()).toBe(false);

    await field().click();
    await vi.waitFor(() => {
        expect(document.activeElement).toBe(item("forms"));
    });
    await userEvent.keyboard(" ");
    expect(onValueChange).toHaveBeenLastCalledWith(["input", "button"]);
    expect(item("forms").getAttribute("aria-checked")).toBe("true");
    expect(form.checkValidity()).toBe(true);

    await userEvent.keyboard("{ArrowRight}{ArrowDown} ");
    expect(onValueChange).toHaveBeenLastCalledWith(["button"]);
    expect(item("forms").getAttribute("aria-checked")).toBe("mixed");

    await userEvent.click(
        item("card").querySelector("[data-slot=tree-select-check]") as Element,
    );
    expect(formValues(host)).toEqual(["button", "card"]);
    await expect.element(field()).toHaveTextContent("Button, Card");
});

test("a search keeps the parents of matches and opens them", async () => {
    mount(<TreeSelect searchable leafOnly label="Component" items={items} />);
    await field().click();
    const search = page.getByRole("textbox", { name: "Search" });
    await expect.element(search).toHaveFocus();

    await userEvent.keyboard("butt");
    await vi.waitFor(() => {
        expect(item("button")).not.toBeNull();
    });
    expect(item("card")).toBeNull();
    await userEvent.keyboard("{ArrowDown}{ArrowDown}{Enter}");
    await expect.element(field()).toHaveTextContent("Button");

    await field().click();
    await userEvent.keyboard("zzz");
    await expect.element(page.getByText("No matches")).toBeVisible();
});

test("it renders on the server and hydrates without errors", () => {
    const node = <TreeSelect label="Component" items={items} name="pick" />;
    const host = document.createElement("div");
    host.innerHTML = renderToString(node);
    document.body.append(host);
    const onRecoverableError = vi.fn();
    let root: ReturnType<typeof hydrateRoot> | undefined;
    act(() => {
        root = hydrateRoot(host, node, { onRecoverableError });
    });
    expect(onRecoverableError).not.toHaveBeenCalled();
    act(() => {
        root?.unmount();
    });
    host.remove();
});

/** Gives the row of an item, which is what a user presses. */
const row = (value: string): HTMLElement =>
    item(value).firstElementChild as HTMLElement;

test("three chosen are counted, and a value that is no item has no words", async () => {
    mount(
        <>
            <TreeSelect
                multiple
                label="Component"
                items={items}
                defaultValue={["input", "button", "card"]}
            />
            <TreeSelect label="Gone" items={items} defaultValue="gone" />
        </>,
    );

    await expect.element(field()).toHaveTextContent("3 selected");
    await expect
        .element(page.getByRole("combobox", { name: "Gone" }))
        .toHaveTextContent("Choose");
});

test("a row that cannot be chosen keeps the layer open, and the field closes it", async () => {
    const change = vi.fn();
    mount(
        <TreeSelect
            leafOnly
            label="Component"
            items={items}
            onValueChange={change}
        />,
    );
    await field().click();
    await userEvent.click(row("forms"));
    expect(change).not.toHaveBeenCalled();
    await expect.element(field()).toHaveAttribute("aria-expanded", "true");
    await field().click();

    await expect.element(field()).toHaveAttribute("aria-expanded", "false");
});

test("with several, a row with items only opens, and a disabled one is not checked", async () => {
    const change = vi.fn();
    mount(
        <TreeSelect
            multiple
            label="Component"
            items={[
                items[0]!,
                {
                    value: "off",
                    label: "Off",
                    disabled: true,
                    icon: "★",
                    children: [{ value: "in", label: "In" }],
                },
            ]}
            onValueChange={change}
        />,
    );
    await field().click();
    // Without styles the middle of a row is not its label.
    await userEvent.click(
        row("forms").querySelector("[data-slot=tree-item-label]")!,
    );
    await vi.waitFor(() => {
        expect(item("input")).not.toBeNull();
    });
    const off = item("off");
    act(() => {
        (
            off.querySelector("[data-slot=tree-select-check]") as HTMLElement
        ).click();
        off.dispatchEvent(
            new KeyboardEvent("keydown", { key: " ", bubbles: true }),
        );
    });

    expect(change).not.toHaveBeenCalled();
    expect(off.textContent).toContain("★");
});

test("with no item to choose, the layer opens and focus stays on the field", async () => {
    mount(<TreeSelect placeholder="Component" aria-label="Pick" items={[]} />);
    const pick = page.getByRole("combobox", { name: "Pick" });
    await pick.click();

    await expect
        .element(page.getByRole("dialog", { name: "Pick" }))
        .toHaveTextContent("No matches");
    await expect.element(pick).toHaveFocus();
});

test("with no name, the layer and its tree take the placeholder", async () => {
    mount(<TreeSelect items={items} />);
    await userEvent.click(document.querySelector("[role=combobox]")!);

    await expect
        .element(page.getByRole("dialog", { name: "Choose" }))
        .toBeInTheDocument();
    await expect
        .element(page.getByRole("tree", { name: "Choose" }))
        .toBeInTheDocument();
});

test("a hidden label names the field, and a form sends focus to it when empty", async () => {
    const { host } = mount(
        <form>
            <TreeSelect labelHidden required label="Component" items={items} />
        </form>,
    );
    expect(host.querySelector("label")).toBeNull();
    expect(field().element().getAttribute("aria-label")).toBe("Component");
    act(() => {
        (host.querySelector("form") as HTMLFormElement).reportValidity();
    });

    await expect.element(field()).toHaveFocus();
});

test("a press that the app prevents does not open it", async () => {
    mount(
        <TreeSelect
            label="Component"
            items={items}
            onClick={(event) => event.preventDefault()}
        />,
    );
    await field().click();

    await expect.element(field()).toHaveAttribute("aria-expanded", "false");
});

test.each([false, true])(
    "what is inside a disabled item cannot be chosen, with multiple %s",
    async (multiple) => {
        const onValueChange = vi.fn();
        const props = {
            label: "Component",
            searchable: true,
            items: items.map((one) => ({
                ...one,
                disabled: one.value === "forms",
            })),
        };
        mount(
            multiple ? (
                <TreeSelect {...props} multiple onValueChange={onValueChange} />
            ) : (
                <TreeSelect {...props} onValueChange={onValueChange} />
            ),
        );
        await userEvent.click(field());
        await userEvent.keyboard("inp");
        await vi.waitFor(() => {
            expect(item("input").getAttribute("aria-disabled")).toBe("true");
        });
        (item("input").firstElementChild as HTMLElement).click();
        item("input")
            .querySelector<HTMLElement>("[data-slot=tree-select-check]")
            ?.click();
        expect(onValueChange).not.toHaveBeenCalled();
    },
);

test("the paths of a TreeSelectModule are items, each with a name", async () => {
    mount(
        <TreeSelectModule
            label="Component"
            paths={["/Europe/France", "Europe/Italy"]}
            defaultExpanded={["Europe"]}
        />,
    );
    await field().click();

    expect(
        [...document.querySelectorAll<HTMLElement>("[role=treeitem]")].map(
            (one) => [
                one.dataset["value"],
                one.querySelector("[data-slot=tree-item-label]")?.textContent,
            ],
        ),
    ).toEqual([
        ["Europe", "Europe"],
        ["Europe/France", "France"],
        ["Europe/Italy", "Italy"],
    ]);
});

test("an open layer closes once the field is disabled, and stays closed after that", async () => {
    const drawn = (disabled: boolean) => (
        <TreeSelect
            multiple
            label="Component"
            items={items}
            disabled={disabled}
        />
    );
    const { redraw } = mount(drawn(false));
    await field().click();
    await expect.element(field()).toHaveAttribute("aria-expanded", "true");

    redraw(drawn(true));
    await expect.element(field()).toHaveAttribute("aria-expanded", "false");
    await expect.poll(() => document.querySelector("[role=tree]")).toBeNull();
    redraw(drawn(false));
    await expect.element(field()).toHaveAttribute("aria-expanded", "false");
});

test("an open layer takes no choice once a fieldset around it is disabled", async () => {
    const onValueChange = vi.fn();
    const drawn = (disabled: boolean) => (
        <fieldset disabled={disabled}>
            <TreeSelect
                multiple
                label="Component"
                items={items}
                onValueChange={onValueChange}
            />
        </fieldset>
    );
    const { redraw } = mount(drawn(false));
    await field().click();
    redraw(drawn(true));

    // The row, the check of a row, and the space bar on one that holds more.
    await userEvent.click(page.getByText("Card", { exact: true }));
    await userEvent.click(
        item("forms").querySelector("[data-slot=tree-select-check]") as Element,
    );
    item("forms").focus();
    await userEvent.keyboard(" ");
    expect(onValueChange).not.toHaveBeenCalled();
});

test("an item has a box for its icon only when it has one", async () => {
    mount(
        <TreeSelect
            label="Component"
            items={[
                { value: "alpha", label: "Alpha", icon: false },
                { value: "beta", label: "Beta", icon: null },
                { value: "gamma", label: "Gamma", icon: "★" },
            ]}
        />,
    );
    await field().click();
    await vi.waitFor(() => {
        expect(item("gamma").textContent).toBe("★Gamma");
    });

    expect(
        ["alpha", "beta", "gamma"].map(
            (value) => item(value).querySelectorAll("span:empty").length,
        ),
    ).toEqual([0, 0, 0]);
});

test("typed letters find an item whose icon has text", async () => {
    mount(
        <TreeSelect
            label="Component"
            items={[
                { value: "alpha", label: "Alpha" },
                { value: "beta", label: "Beta", icon: "📄" },
            ]}
        />,
    );
    await field().click();
    await vi.waitFor(() => {
        expect(document.activeElement).toBe(item("alpha"));
    });

    await userEvent.keyboard("b");
    expect(document.activeElement).toBe(item("beta"));
});

test("an item with a check is not marked as selected or not selected too", async () => {
    mount(
        <TreeSelectModule
            label="Component"
            paths={["Input", "Table"]}
            defaultValue={["Input"]}
            multiple
        />,
    );
    await field().click();

    expect(
        [...document.querySelectorAll("[role=treeitem]")].map((one) => [
            one.getAttribute("aria-checked"),
            one.getAttribute("aria-selected"),
        ]),
    ).toEqual([
        ["true", null],
        ["false", null],
    ]);
});

test("labels give the words it says itself in another language", async () => {
    mount(
        <TreeSelect
            multiple
            searchable
            label="Component"
            items={items}
            defaultValue={["input", "button", "card"]}
            labels={{
                search: "Suchen",
                empty: "Keine Treffer",
                selected: (count) => `${String(count)} ausgewählt`,
            }}
        />,
    );
    await expect.element(field()).toHaveTextContent("3 ausgewählt");

    await field().click();
    const search = page.getByRole("textbox", { name: "Suchen" });
    await expect.element(search).toHaveAttribute("placeholder", "Suchen");
    await userEvent.fill(search, "zzz");
    await expect.element(page.getByText("Keine Treffer")).toBeVisible();
});

test("Enter in the search goes on to the tree and does not send the form", async () => {
    const onSubmit = vi.fn((event: FormEvent) => {
        event.preventDefault();
    });
    mount(
        <form onSubmit={onSubmit}>
            <TreeSelect searchable label="Component" items={items} />
        </form>,
    );
    await field().click();
    await expect.element(page.getByRole("textbox")).toHaveFocus();
    await userEvent.keyboard("card{Enter}");

    expect(document.activeElement).toBe(item("card"));
    expect(onSubmit).not.toHaveBeenCalled();
});
