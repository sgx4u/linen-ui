import { act } from "react";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { conformanceOf } from "linen-ui";
import { dualListboxDefinition } from "../../core/dual-listbox-definition.js";
import { mount } from "../../../../tests/mount.js";
import { DualListboxModule } from "../../../../modules/dual-listbox-module/react/dual-listbox-module.js";
import { FieldModule } from "../../../../modules/field-module/react/field-module.js";
import {
    DualListboxActions,
    DualListboxHeading,
    DualListboxList,
    DualListboxMoveAllToDestination,
    DualListboxMoveToDestination,
    DualListboxMoveToSource,
    DualListboxPanel,
    DualListbox,
} from "../dual-listbox.js";

const options = [
    { value: "name", label: "Name" },
    { value: "age", label: "Age" },
    { value: "city", label: "City" },
];

/** The words of the items of one list. */
function itemsOf(title: string): (string | null)[] {
    return [
        ...page
            .getByRole("listbox", { name: title })
            .element()
            .querySelectorAll("[role=option]"),
    ].map((item) => item.textContent);
}

/** The button with this name. */
function button(name: string): HTMLElement {
    return page
        .getByRole("button", { name, exact: true })
        .element() as HTMLElement;
}

/** Whether a button cannot be pressed. */
function isBlocked(name: string): boolean {
    return button(name).matches("[disabled], [aria-disabled=true]");
}

/** One item of either list. */
function option(name: string) {
    return page.getByRole("option", { name });
}

test("the buttons move the picked items, or all of them, and keep the order of the options", async () => {
    const onValueChange = vi.fn();
    const { host } = mount(
        <DualListboxModule
            label="Columns"
            options={options}
            onValueChange={onValueChange}
        />,
    );

    expect(itemsOf("Available")).toEqual(["Name", "Age", "City"]);
    expect(itemsOf("Chosen")).toEqual([]);
    expect(isBlocked("Choose")).toBe(true);
    expect(isBlocked("Remove all")).toBe(true);
    expect(conformanceOf(dualListboxDefinition).run({ root: host })).toEqual(
        [],
    );

    await userEvent.click(option("City"));
    await userEvent.click(option("Name"));
    expect(option("City").element().getAttribute("aria-selected")).toBe("true");
    await userEvent.click(button("Choose"));

    expect(onValueChange).toHaveBeenLastCalledWith(["name", "city"]);
    expect(itemsOf("Chosen")).toEqual(["Name", "City"]);
    expect(host.textContent).toContain("Chosen (2)");
    expect(isBlocked("Choose")).toBe(true);

    await userEvent.click(option("City"));
    await userEvent.click(button("Remove"));
    expect(onValueChange).toHaveBeenLastCalledWith(["name"]);

    await userEvent.click(button("Choose all"));
    expect(onValueChange).toHaveBeenLastCalledWith(["name", "age", "city"]);
    expect(isBlocked("Choose all")).toBe(true);

    await userEvent.click(button("Remove all"));
    expect(onValueChange).toHaveBeenLastCalledWith([]);
    expect(itemsOf("Available")).toEqual(["Name", "Age", "City"]);
});

test("each list keeps its own picked items while the other is used, and the keys pick too", async () => {
    mount(
        <DualListboxModule
            label="Columns"
            options={options}
            defaultValue={["city"]}
            titles={["Off", "On"]}
        />,
    );

    await userEvent.click(option("City"));
    const off = page.getByRole("listbox", { name: "Off" }).element();
    (off as HTMLElement).focus();
    await userEvent.keyboard("{End}[Space]");

    expect(option("Age").element().getAttribute("aria-selected")).toBe("true");
    expect(option("City").element().getAttribute("aria-selected")).toBe("true");
    expect(isBlocked("Remove")).toBe(false);

    await userEvent.click(button("Choose"));
    expect(itemsOf("On")).toEqual(["Age", "City"]);
});

test("the value of the parent is the one that is shown", async () => {
    const onValueChange = vi.fn();
    mount(
        <DualListboxModule
            label="Columns"
            options={options}
            value={["age"]}
            onValueChange={onValueChange}
        />,
    );

    await userEvent.click(button("Choose all"));

    expect(onValueChange).toHaveBeenLastCalledWith(["age", "name", "city"]);
    expect(itemsOf("Chosen")).toEqual(["Age"]);
});

test("nothing can be moved or picked while it is disabled", () => {
    mount(
        <DualListboxModule
            label="Columns"
            options={options}
            defaultValue={["age"]}
            disabled
        />,
    );

    for (const name of ["Choose all", "Choose", "Remove", "Remove all"]) {
        expect(isBlocked(name)).toBe(true);
    }
    const list = page.getByRole("listbox", { name: "Available" }).element();
    expect(list.getAttribute("aria-disabled")).toBe("true");
    expect(list.getAttribute("tabindex")).toBe("-1");
    // It can still be read, though a press does nothing.
    (option("Name").element() as HTMLElement).click();
    expect(option("Name").element().getAttribute("aria-selected")).toBe("false");
});

test("lists below each other have arrows that point down and up", () => {
    const { host } = mount(
        <DualListboxModule
            label="Teas"
            options={["Tea"]}
            orientation="vertical"
        />,
    );

    expect(host.querySelectorAll("button svg.rotate-90")).toHaveLength(4);
});

test("Parts composed by hand move the picked items with their own buttons", async () => {
    const onClick = vi.fn();
    const { host } = mount(
        <DualListbox label="Columns" options={options} className="gap-9">
            <DualListboxPanel side="source" data-kind="left">
                <DualListboxHeading className="text-xl">All</DualListboxHeading>
                <DualListboxList />
            </DualListboxPanel>
            <DualListboxActions className="p-9">
                <DualListboxMoveToDestination onClick={onClick}>
                    Add
                </DualListboxMoveToDestination>
                <DualListboxMoveToSource />
            </DualListboxActions>
            <DualListboxPanel side="destination">
                <DualListboxList />
            </DualListboxPanel>
        </DualListbox>,
    );

    await userEvent.click(option("Age"));
    await userEvent.click(button("Add"));

    expect(onClick).toHaveBeenCalledOnce();
    expect(itemsOf("Chosen")).toEqual(["Age"]);
    expect(isBlocked("Add")).toBe(true);
    expect(document.activeElement).toBe(button("Add"));
    expect(host.querySelector("p")?.textContent).toBe("All (2)");
    expect(host.querySelector("p")?.className).toContain("text-xl");
    expect(host.querySelector("[role=group]")?.className).toContain("gap-9");
    expect(host.querySelector("[data-kind=left]")).not.toBeNull();
    expect(() => mount(<DualListboxActions />)).toThrow("DualListboxActions must be inside a DualListbox.");
    expect(() =>
        mount(
            <DualListbox label="x" options={[]}>
                <DualListboxList />
            </DualListbox>,
        ),
    ).toThrow("DualListboxList must be inside a DualListboxPanel.");
});

test("a move button shows its label", async () => {
    mount(
        <DualListbox label="Columns" options={["Name"]}>
            <DualListboxMoveAllToDestination label="Take all" />
        </DualListbox>,
    );
    await expect
        .element(page.getByRole("button", { name: "Take all" }))
        .toHaveTextContent("Take all");
});

test("with a name it sends what is chosen, in the order shown", async () => {
    const form = (disabled: boolean) => (
        <form aria-label="Table">
            <DualListboxModule
                label="Columns"
                name="column"
                options={options}
                defaultValue={["city"]}
                disabled={disabled}
            />
        </form>
    );
    const { redraw } = mount(form(false));
    const sent = (): FormDataEntryValue[] =>
        new FormData(
            page.getByRole("form").element() as HTMLFormElement,
        ).getAll("column");
    expect(sent()).toEqual(["city"]);

    await userEvent.click(option("Name"));
    await userEvent.click(button("Choose"));
    expect(sent()).toEqual(["name", "city"]);

    redraw(form(true));
    expect(sent()).toEqual([]);
});

test("a required one with nothing chosen stops its form, and takes the focus", async () => {
    const form = (disabled: boolean) => (
        <form>
            <DualListboxModule
                label="Columns"
                options={options}
                required
                disabled={disabled}
            />
        </form>
    );
    const { host, redraw } = mount(form(false));
    const sent = host.querySelector("form") as HTMLFormElement;
    act(() => {
        expect(sent.reportValidity()).toBe(false);
    });
    await expect
        .element(page.getByRole("listbox", { name: "Available" }))
        .toHaveFocus();
    await expect
        .element(page.getByRole("listbox", { name: "Chosen" }))
        .toHaveAttribute("aria-required", "true");

    await userEvent.click(option("Age"));
    await userEvent.click(button("Choose"));
    expect(sent.checkValidity()).toBe(true);
    await userEvent.click(button("Remove all"));
    expect(sent.checkValidity()).toBe(false);

    redraw(form(true));
    expect(sent.checkValidity()).toBe(true);
});

test("a required Field says so on the list of what is chosen, and not on the group", async () => {
    const { host } = mount(
        <FieldModule label="Columns" required>
            <DualListboxModule label="Columns" options={options} />
        </FieldModule>,
    );

    expect(host.querySelectorAll("[aria-required]")).toHaveLength(1);
    await expect
        .element(page.getByRole("listbox", { name: "Chosen" }))
        .toHaveAttribute("aria-required", "true");
});

test("with autoFocus the first list has focus, unless it is disabled", async () => {
    mount(
        <DualListboxModule label="Off" options={options} autoFocus disabled />,
    );
    expect(document.activeElement).toBe(document.body);

    mount(
        <DualListboxModule
            label="Columns"
            options={options}
            titles={["Hidden", "Shown"]}
            autoFocus
        />,
    );
    await expect
        .element(page.getByRole("listbox", { name: "Hidden" }))
        .toHaveFocus();
});
