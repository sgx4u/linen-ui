import { act, type ReactElement } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToStaticMarkup, renderToString } from "react-dom/server";
import { expect, onTestFinished, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { conformanceOf } from "linen-ui";
import { dataTableDefinition } from "../../core/data-table-definition.js";
import { draw } from "../../../../tests/core/draw.js";
import { mount } from "../../../../tests/mount.js";
import {
    DataTableColumns,
    DataTableFilter,
    DataTableFilters,
    DataTablePages,
    DataTableSearch,
} from "../data-table-controls.js";
import { DataTable, type DataTablePropsType } from "../data-table.js";
import {
    useDataTable,
    type DataTableColumnType,
    type DataTableInputType,
} from "../use-data-table.js";
import { DataTable as Rows } from "../data-table.js";
import { takesAltArrows } from "../../../../tests/takes-alt-arrows.js";

type PersonType = {
    readonly name: string;
    readonly city: string;
    readonly age: number;
    readonly joined: Date | null;
};

const people: readonly PersonType[] = [
    { name: "Cy", city: "Rome", age: 30, joined: new Date(2020, 0, 2) },
    { name: "Ada", city: "Oslo", age: 40, joined: null },
    { name: "Bo", city: "Rome", age: 30, joined: null },
];

const columns: readonly DataTableColumnType<PersonType>[] = [
    {
        id: "name",
        header: "Name",
        value: (row) => row.name,
        pin: "start",
        width: 120,
    },
    { id: "city", header: "City", value: (row) => row.city },
    { id: "age", header: "Age", value: (row) => row.age, alignEnd: true },
    { id: "joined", header: "Joined", value: (row) => row.joined },
    {
        id: "act",
        header: "Actions",
        draw: (row) => <a href="#open">Open {row.name}</a>,
    },
    { id: "blank", header: "Blank" },
];

/** A table with every control around it. */
function People({
    input,
    ...props
}: Omit<DataTablePropsType<PersonType>, "table" | "caption"> & {
    /** What differs from the usual table. */
    readonly input?: Partial<DataTableInputType<PersonType>>;
}): ReactElement {
    const table = useDataTable({
        rows: people,
        columns,
        idOf: (row) => row.name,
        ...input,
    });

    return (
        <>
            <DataTableSearch table={table} />
            <DataTableFilter table={table} column="city" label="City" />
            <DataTableColumns table={table} />
            <DataTable caption="People" table={table} {...props} />
            <DataTablePages table={table} />
        </>
    );
}

/** The first cell that names a person in each row. */
function names(host: HTMLElement): string[] {
    return [...host.querySelectorAll("tbody tr:not([aria-hidden])")].map(
        (row) =>
            [...row.querySelectorAll("td")].find(
                (cell) => cell.querySelector("input") === null,
            )?.textContent ?? "",
    );
}

/** The `aria-sort` of a column. */
function order(name: string): string | null {
    return page
        .getByRole("columnheader", { name })
        .element()
        .getAttribute("aria-sort");
}

/** A box, by its name. */
function box(name: string, at = 0): HTMLInputElement {
    return page
        .getByRole("checkbox", { name, exact: true })
        .all()
        [at]?.element() as HTMLInputElement;
}

test("a press on a name sorts up, down and not at all, and Shift keeps the columns before", async () => {
    const { host } = mount(<People density="compact" />);
    const press = (name: string) =>
        userEvent.click(page.getByRole("button", { name, exact: true }));
    expect(names(host)).toEqual(["Cy", "Ada", "Bo"]);
    expect(host.textContent).toContain(
        new Date(2020, 0, 2).toLocaleDateString("en"),
    );
    expect(page.getByRole("link", { name: "Open Ada" }).all()).toHaveLength(1);
    expect(
        page
            .getByRole("columnheader", { name: "Actions" })
            .element()
            .querySelector("button"),
    ).toBeNull();
    expect(conformanceOf(dataTableDefinition).run({ root: host })).toEqual([]);

    await press("Name");
    expect(names(host)).toEqual(["Ada", "Bo", "Cy"]);
    expect(order("Name")).toBe("ascending");
    await press("Name");
    expect(names(host)).toEqual(["Cy", "Bo", "Ada"]);
    expect(order("Name")).toBe("descending");
    await press("Name");
    expect(names(host)).toEqual(["Cy", "Ada", "Bo"]);
    expect(order("Name")).toBeNull();

    await press("Age");
    await userEvent.keyboard("{Shift>}");
    await press("Name");
    await userEvent.keyboard("{/Shift}");
    expect(names(host)).toEqual(["Bo", "Cy", "Ada"]);
    expect(order("Age")).toBe("ascending");
    expect(order("Name")).toBe("ascending");

    await press("City");
    expect(order("Age")).toBeNull();
    expect(order("City")).toBe("ascending");
});

test("the search and the filter keep the rows that fit, and go to the first page", async () => {
    const { host } = mount(<People input={{ pageSize: 2 }} />);
    const search = page.getByRole("searchbox", { name: "Search" });
    const filter = page.getByRole("textbox", { name: "City" });
    const current = (): string | null | undefined =>
        host.querySelector("[aria-current=page]")?.textContent;
    const toPageTwo = () =>
        userEvent.click(page.getByRole("button", { name: "Page 2" }));

    await toPageTwo();
    expect(names(host)).toEqual(["Bo"]);
    await userEvent.fill(search, "o");
    expect(current()).toBe("1");
    expect(host.textContent).toContain("3 rows");

    await toPageTwo();
    await userEvent.fill(filter, "rome");
    expect(current()).toBe("1");
    expect(names(host)).toEqual(["Cy", "Bo"]);
    expect(host.textContent).toContain("2 rows");

    await userEvent.fill(search, "bo");
    expect(names(host)).toEqual(["Bo"]);
    expect(host.textContent).toContain("1 row");
    expect(host.textContent).not.toContain("1 rows");

    await userEvent.fill(search, "nobody");
    expect(host.querySelector("tbody")?.textContent).toBe("Nothing to show");
    expect(current()).toBe("1");
});

test("the filters open in a popup, are counted on the button and are emptied together", async () => {
    function Filtered(): ReactElement {
        const table = useDataTable({
            rows: people,
            columns: [
                ...columns,
                { id: "home", header: "Home", text: (row) => row.city },
            ],
            idOf: (row) => row.name,
        });

        return (
            <>
                <DataTableFilters table={table} className="filters-extra" />
                <DataTable caption="People" table={table} />
            </>
        );
    }
    const { host } = mount(<Filtered />);
    const button = host.querySelector(".filters-extra") as HTMLElement;
    const field = (name: string) =>
        page.getByRole("textbox", { name, exact: true });
    expect(button.textContent).toBe("Filters");
    expect(page.getByRole("textbox").all()).toHaveLength(0);

    await userEvent.click(button);
    // A column with neither a value nor a text has nothing to look in.
    expect(
        page
            .getByRole("dialog", { name: "Filters" })
            .getByRole("textbox")
            .all()
            .map(
                (one) =>
                    (one.element() as HTMLInputElement).labels?.[0]
                        ?.textContent,
            ),
    ).toEqual(["Name", "City", "Age", "Joined", "Home"]);
    expect(document.activeElement).toBe(field("Name").element());

    await userEvent.type(field("City"), "rome");
    expect(document.activeElement).toBe(field("City").element());
    expect(names(host)).toEqual(["Cy", "Bo"]);
    await userEvent.type(field("Name"), "b");
    expect(names(host)).toEqual(["Bo"]);
    await userEvent.type(field("Age"), " ");
    expect(button.textContent).toBe("Filters2");

    const dialog = page.getByRole("dialog").element();
    expect(dialog.textContent).toContain("1 row");
    await userEvent.click(
        page.getByRole("button", { name: "Clear filters: Name" }),
    );
    expect(names(host)).toEqual(["Cy", "Bo"]);
    expect(dialog.textContent).toContain("2 rows");
    expect(document.activeElement).toBe(field("Name").element());

    const clear = page.getByRole("button", {
        name: "Clear filters",
        exact: true,
    });
    // One filter has its X, so the button for all of them comes with the second.
    expect(clear.all()).toHaveLength(0);
    await userEvent.type(field("Name"), "b");
    await userEvent.click(clear);
    expect(names(host)).toEqual(["Cy", "Ada", "Bo"]);
    expect(button.textContent).toBe("Filters");
    expect((field("Age").element() as HTMLInputElement).value).toBe("");
    expect(document.activeElement).toBe(field("Name").element());
    expect(clear.all()).toHaveLength(0);

    await userEvent.keyboard("{Escape}");
    expect(document.activeElement).toBe(button);
});

test("the filter of a column that is gone is not counted", async () => {
    function Filtered({ ids }: { readonly ids: readonly string[] }) {
        const table = useDataTable({
            rows: people,
            columns: columns.filter(({ id }) => ids.includes(id)),
            idOf: (row) => row.name,
        });

        return (
            <>
                <DataTableFilter table={table} column="city" label="City" />
                <DataTableFilters table={table} className="filters-extra" />
            </>
        );
    }
    const { host, redraw } = mount(<Filtered ids={["name", "city"]} />);
    const button = host.querySelector(".filters-extra") as HTMLElement;
    await userEvent.type(page.getByRole("textbox", { name: "City" }), "rome");
    expect(button.textContent).toBe("Filters1");

    redraw(<Filtered ids={["name"]} />);

    expect(button.textContent).toBe("Filters");
});

test("an icon alone on the button of the filters is named with the number of them", async () => {
    function Filtered(): ReactElement {
        const table = useDataTable({
            rows: people,
            columns,
            idOf: (row) => row.name,
        });

        return (
            <>
                <DataTableFilter table={table} column="city" label="City" />
                <DataTableFilters table={table}>
                    <svg aria-hidden="true" />
                </DataTableFilters>
            </>
        );
    }
    mount(<Filtered />);

    await userEvent.type(page.getByRole("textbox", { name: "City" }), "rome");

    await expect
        .element(page.getByRole("button", { name: "Filters 1", exact: true }))
        .toBeVisible();
});

test("a column is filtered by checkboxes for its values or by a smallest number that goes up and down", async () => {
    function Filtered(): ReactElement {
        const table = useDataTable({
            rows: [
                { name: "Ada", team: "Male", age: 40 },
                { name: "Bo", team: "Female", age: 30 },
                { name: "Cy", team: "Female", age: 39 },
                { name: "Di", team: "", age: null },
            ],
            columns: [
                { id: "name", header: "Name", value: (row) => row.name },
                {
                    id: "team",
                    header: "Team",
                    value: (row) => row.team,
                    filter: "choice",
                },
                {
                    id: "old",
                    header: "Old",
                    text: (row) => (row.age === 40 ? "Yes" : "No"),
                    filter: "choice",
                },
                {
                    id: "age",
                    header: "Age",
                    value: (row) => row.age,
                    filter: "number",
                },
                {
                    id: "none",
                    header: "None",
                    text: () => "",
                    filter: "number",
                },
            ],
            idOf: (row) => row.name,
        });

        return (
            <>
                <DataTableFilters table={table} />
                <DataTable caption="People" table={table} />
            </>
        );
    }
    const { host } = mount(<Filtered />);
    const press = (name: string) =>
        userEvent.click(page.getByRole("button", { name, exact: true }));
    const isOff = (name: string) =>
        page
            .getByRole("button", { name, exact: true })
            .element()
            .getAttribute("aria-disabled") === "true";
    const age = page.getByRole("spinbutton", { name: "Age" });
    await press("Filters");
    const team = page.getByRole("group", { name: "Team" });
    expect(team.getByRole("checkbox").all()).toHaveLength(2);

    // The whole value counts, so Male does not find Female.
    await userEvent.click(box("Male"));
    expect(names(host)).toEqual(["Ada"]);
    await userEvent.click(box("Female"));
    expect(names(host)).toEqual(["Ada", "Bo", "Cy"]);
    await userEvent.click(box("Male"));
    expect(names(host)).toEqual(["Bo", "Cy"]);
    await userEvent.click(box("Female"));
    expect(names(host)).toEqual(["Ada", "Bo", "Cy", "Di"]);
    await userEvent.click(box("Yes"));
    expect(names(host)).toEqual(["Ada"]);
    await userEvent.click(box("Yes"));

    await press("Increase: Age");
    await expect.element(age).toHaveValue(30);
    // Di has no age.
    expect(names(host)).toEqual(["Ada", "Bo", "Cy"]);
    expect(isOff("Decrease: Age")).toBe(true);
    await press("Increase: Age");
    await expect.element(age).toHaveValue(31);
    expect(names(host)).toEqual(["Ada", "Cy"]);
    await press("Clear filters: Age");
    await press("Decrease: Age");
    await expect.element(age).toHaveValue(40);
    expect(isOff("Increase: Age")).toBe(true);
    expect(names(host)).toEqual(["Ada"]);
    await press("Decrease: Age");
    expect(names(host)).toEqual(["Ada", "Cy"]);
    await userEvent.fill(age, "100");
    expect(names(host)).toEqual(["Nothing to show"]);
    await press("Decrease: Age");
    await expect.element(age).toHaveValue(40);
    await userEvent.fill(age, "1");
    await press("Increase: Age");
    await expect.element(age).toHaveValue(30);

    // A column with no number has none to go to.
    expect(isOff("Increase: None")).toBe(true);
    expect(isOff("Decrease: None")).toBe(true);
});

test("every second row of a striped table has a fill, also in a pinned column", async () => {
    const fills = (host: HTMLElement, at: number) =>
        [
            ...host.querySelectorAll(
                `tbody tr:nth-child(${String(at)}), tbody tr:nth-child(${String(at)}) td.sticky`,
            ),
        ].map((one) => one.classList.contains("bg-muted-accent"));
    const { host, redraw } = mount(<People striped pickable />);
    expect(fills(host, 1)).toEqual([false, false]);
    expect(fills(host, 2)).toEqual([true, true]);

    // A chosen row shows that it is, in place of the stripe.
    await userEvent.click(host.querySelectorAll("tbody input")[1] as Element);
    expect(fills(host, 2)).toEqual([false, false]);
    redraw(<People />);
    expect(fills(host, 4)).not.toContain(true);
});

/** The names of the columns with a handle or a pin, in the order they stand in. */
function heads(host: HTMLElement): (string | null)[] {
    return [...host.querySelectorAll("th[aria-label]")].map((head) =>
        head.getAttribute("aria-label"),
    );
}

test("the arrow keys on the handle of a column move it up to a pinned one, and focus stays", async () => {
    const { host, redraw } = mount(<People reorderable pickable />);
    const grip = (name: string) =>
        page.getByRole("button", { name: `Move the column ${name}` });
    // Name is pinned, so it has no handle.
    expect(grip("Name").all()).toHaveLength(0);
    const first = ["City", "Age", "Joined", "Actions", "Blank"];
    expect(heads(host)).toEqual(first);

    (grip("City").element() as HTMLElement).focus();
    expect(takesAltArrows()).toBe(false);
    await userEvent.keyboard("{ArrowLeft}{ArrowUp}");
    expect(heads(host)).toEqual(first);
    await userEvent.keyboard("{ArrowRight}");
    await userEvent.keyboard("{ArrowRight}");
    const moved = ["Age", "Joined", "City", "Actions", "Blank"];
    expect(heads(host)).toEqual(moved);
    expect(document.activeElement).toBe(grip("City").element());
    expect(host.textContent).toContain("City, 4 / 6");

    // In a page that reads from the right, the left arrow goes on.
    host.dir = "rtl";
    await userEvent.keyboard("{ArrowLeft}");
    expect(heads(host)).toEqual(["Age", "Joined", "Actions", "City", "Blank"]);
    host.dir = "ltr";

    // A new column comes last.
    redraw(
        <People
            reorderable
            pickable
            input={{ columns: [{ id: "new", header: "New" }, ...columns] }}
        />,
    );
    expect(heads(host).at(-1)).toBe("New");
});

test("a button pins a column beside those on its side, and puts it back", async () => {
    const wide = columns.map((column) => ({ ...column, width: 300 }));
    const { host } = mount(<People pinnable input={{ columns: wide }} />);
    const press = (name: string) =>
        userEvent.click(page.getByRole("button", { name }));
    const cell = (name: string) =>
        page
            .getByRole("columnheader", { name, exact: true })
            .element() as HTMLElement;
    const start = ["Name", "City", "Age", "Joined", "Actions", "Blank"];
    expect(heads(host)).toEqual(start);
    expect(cell("Name").style.insetInlineStart).toBe("0px");

    await press("Pin the column Joined");
    expect(heads(host)).toEqual([
        "Name",
        "Joined",
        "City",
        "Age",
        "Actions",
        "Blank",
    ]);
    const unpin = page.getByRole("button", { name: "Unpin the column Joined" });
    expect(document.activeElement).toBe(unpin.element());
    // As far from the side as the column before it is wide.
    await vi.waitFor(() => {
        expect(cell("Joined").style.insetInlineStart).toBe(
            `${String(cell("Name").getBoundingClientRect().width)}px`,
        );
    });
    const body = host.querySelector<HTMLElement>("tbody td:nth-child(2)");
    expect(body?.style.insetInlineStart).toBe(
        cell("Joined").style.insetInlineStart,
    );

    await userEvent.click(unpin);
    expect(heads(host)).toEqual(start);
    expect(cell("Joined").style.insetInlineStart).toBe("");
});

test("a column that was pinned to the end goes back there, and an app picks the side", async () => {
    function Pinned(): ReactElement {
        const table = useDataTable({
            rows: people,
            idOf: (row) => row.name,
            columns: [
                {
                    id: "age",
                    header: "Age",
                    value: (row) => row.age,
                    pin: "end",
                },
                { id: "name", header: "Name", value: (row) => row.name },
                { id: "city", header: "City", value: (row) => row.city },
            ],
        });

        return (
            <>
                <button
                    onClick={() => {
                        table.togglePin("name", "end");
                    }}
                >
                    Name to the end
                </button>
                <DataTable caption="People" table={table} pinnable />
            </>
        );
    }
    const { host } = mount(<Pinned />);
    const press = (name: string) =>
        userEvent.click(page.getByRole("button", { name }));
    expect(heads(host)).toEqual(["Name", "City", "Age"]);
    await press("Unpin the column Age");
    expect(heads(host)).toEqual(["Age", "Name", "City"]);
    await press("Pin the column Age");
    expect(heads(host)).toEqual(["Name", "City", "Age"]);

    await press("Name to the end");
    expect(heads(host)).toEqual(["City", "Age", "Name"]);
    const age = page
        .getByRole("columnheader", { name: "Age" })
        .element() as HTMLElement;
    await vi.waitFor(() => {
        expect(Number.parseInt(age.style.insetInlineEnd)).toBeGreaterThan(0);
    });
});

test("a column is dragged by its name, and a press that does not move still sorts", async () => {
    const { host } = mount(<People reorderable pickable />);
    const sort = page.getByRole("button", { name: "City", exact: true });
    const target = page.getByRole("button", { name: "Joined", exact: true });

    await act(() => userEvent.dragAndDrop(sort, target));
    expect(heads(host)).toEqual(["Age", "Joined", "City", "Actions", "Blank"]);
    expect(order("City")).toBeNull();

    await userEvent.click(sort);
    expect(order("City")).toBe("ascending");
});

test("the button of the filters takes words of its own", async () => {
    function Named(): ReactElement {
        const table = useDataTable({ rows: people, columns, idOf: String });

        return (
            <DataTableFilters
                table={table}
                label="Filter"
                placeholder="Any"
                countText={(found) => `${String(found)} people`}
            >
                Narrow
            </DataTableFilters>
        );
    }
    mount(<Named />);

    await userEvent.click(page.getByRole("button", { name: "Narrow" }));
    const dialog = page.getByRole("dialog", { name: "Filter" }).element();
    expect(dialog.textContent).toContain("3 people");
    expect(dialog.querySelector("input")?.placeholder).toBe("Any");
});

test("boxes choose a row or every row that fits, and keep the rows that are not shown", async () => {
    const { host } = mount(<People pickable input={{ pageSize: 2 }} />);
    const all = (): HTMLInputElement => box("Choose all rows");

    await userEvent.click(box("Choose the row Cy"));
    expect(all().indeterminate).toBe(true);
    expect(all().checked).toBe(false);
    expect(host.textContent).toContain("3 rows, 1 chosen");

    await userEvent.click(all());
    expect(all().checked).toBe(true);
    expect(all().indeterminate).toBe(false);
    expect(host.textContent).toContain("3 chosen");

    await userEvent.fill(page.getByRole("textbox", { name: "City" }), "oslo");
    await userEvent.click(all());
    expect(host.textContent).toContain("1 row, 2 chosen");
    await userEvent.click(box("Choose the row Ada"));
    expect(host.textContent).toContain("3 chosen");
    await userEvent.click(box("Choose the row Ada"));
    expect(host.textContent).toContain("2 chosen");

    await userEvent.fill(page.getByRole("textbox", { name: "City" }), "zz");
    expect(all().checked).toBe(false);
    expect(all().indeterminate).toBe(false);
});

test("columns can be hidden and shown, and the last one stays", async () => {
    mount(
        <People
            input={{
                columns: columns.slice(0, 2),
                defaultHidden: ["city"],
                defaultSort: [{ column: "name", descending: true }],
            }}
        />,
    );
    expect(order("Name")).toBe("descending");
    expect(page.getByRole("columnheader", { name: "City" }).all()).toHaveLength(
        0,
    );

    await userEvent.click(page.getByRole("button", { name: "Columns" }));
    expect(box("Name").disabled).toBe(true);
    await userEvent.click(box("City"));
    expect(page.getByRole("columnheader", { name: "City" }).all()).toHaveLength(
        1,
    );
    await userEvent.click(box("Name"));
    expect(page.getByRole("columnheader", { name: "Name" }).all()).toHaveLength(
        0,
    );
    expect(box("City").disabled).toBe(true);
});

test("with a height and a row height only the rows in view are drawn", async () => {
    const rows = Array.from({ length: 1000 }, (_, at) => ({
        name: `Person ${String(at)}`,
        city: "Rome",
        age: at,
        joined: null,
    }));
    const { host } = mount(
        <People height={200} rowHeight={40} input={{ rows }} />,
    );
    const region = page.getByRole("region", { name: "People" }).element();
    const table = host.querySelector("table") as HTMLTableElement;
    expect(table.getAttribute("aria-rowcount")).toBe("1001");
    expect(names(host)).toHaveLength(10);
    expect(host.querySelector("thead tr")?.getAttribute("aria-rowindex")).toBe("1");

    // The classes that make it scroll are not on the page of the test.
    (region as HTMLElement).style.overflow = "auto";
    act(() => {
        region.scrollTop = 4000;
        region.dispatchEvent(new Event("scroll"));
    });

    expect(names(host)[0]).toBe("Person 95");
    expect(
        host
            .querySelector("tbody tr[aria-rowindex]")
            ?.getAttribute("aria-rowindex"),
    ).toBe("97");
});

test("a table that was scrolled before the page was ready draws the rows in view", () => {
    const rows = Array.from({ length: 1000 }, (_, at) => ({
        name: `Person ${String(at)}`,
        city: "Rome",
        age: at,
        joined: null,
    }));
    const table = (
        <People
            height={200}
            rowHeight={40}
            style={{ overflow: "auto" }}
            input={{ rows }}
        />
    );
    const host = document.createElement("div");
    document.body.append(host);
    host.innerHTML = renderToString(table);
    const region = page.getByRole("region", { name: "People" }).element();
    region.scrollTop = 4000;

    act(() => {
        const root = hydrateRoot(host, table);
        onTestFinished(() => {
            act(() => {
                root.unmount();
            });
            host.remove();
        });
    });

    expect(names(host)[0]).toBe("Person 95");
});

test("a scrolled table that gets a row height draws the rows in view", () => {
    const rows = Array.from({ length: 200 }, (_, at) => ({
        name: `Person ${String(at)}`,
        city: "Rome",
        age: at,
        joined: null,
    }));
    const table = (rowHeight?: number): ReactElement => (
        <People
            height={200}
            rowHeight={rowHeight}
            style={{ overflow: "auto" }}
            input={{ rows }}
        />
    );
    const { host, redraw } = mount(table());
    const region = page.getByRole("region", { name: "People" }).element();
    region.scrollTop = 2000;

    redraw(table(40));

    expect(names(host)).not.toContain("Person 0");
    expect(names(host)).toContain("Person 50");
});

test("what only a screen reader hears stays in the box that scrolls, so the page gets no longer", () => {
    const rows = Array.from({ length: 200 }, (_, at) => ({
        name: `Person ${String(at)}`,
        city: "Rome",
        age: at,
        joined: null,
    }));
    draw(renderToStaticMarkup(<People height={200} input={{ rows }} />));

    const region = page.getByRole("region", { name: "People" }).element();
    expect(region.scrollHeight).toBeGreaterThan(2000);
    expect(document.documentElement.scrollHeight).toBeLessThan(2000);
});

test("the row that holds the focus stays drawn when it scrolls away", () => {
    const rows = Array.from({ length: 1000 }, (_, at) => ({
        name: `Person ${String(at)}`,
        city: "Rome",
        age: at,
        joined: null,
    }));
    const { host } = mount(
        <People pickable height={200} rowHeight={40} input={{ rows }} />,
    );
    const region = page.getByRole("region", { name: "People" }).element();
    const box = host.querySelector("tbody input") as HTMLInputElement;
    (region as HTMLElement).style.overflow = "auto";
    act(() => {
        box.focus();
        region.scrollTop = 4000;
        region.dispatchEvent(new Event("scroll"));
    });

    expect(document.activeElement).toBe(box);
    expect(box.isConnected).toBe(true);
    expect(names(host)).toContain("Person 95");
});

test("without a row height every row is drawn and a scroll changes nothing", () => {
    const { host } = mount(<People height={20} />);
    const region = page.getByRole("region", { name: "People" }).element();

    act(() => {
        region.dispatchEvent(new Event("scroll"));
    });

    expect(names(host)).toHaveLength(3);
    expect(host.querySelector("table")?.hasAttribute("aria-rowcount")).toBe(
        false,
    );
});

test("it does not tell while the last row is out of view", async () => {
    const onEndReached = vi.fn();
    const rows = Array.from({ length: 200 }, (_, at) => ({
        name: `Person ${String(at)}`,
        city: "Rome",
        age: at,
        joined: null,
    }));
    const { host } = mount(
        <People onEndReached={onEndReached} input={{ rows }} />,
    );
    // An observer reports after the next frames are drawn.
    await new Promise((resolve) => requestAnimationFrame(resolve));
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(onEndReached).not.toHaveBeenCalled();

    host.querySelector("table")?.nextElementSibling?.scrollIntoView();
    await vi.waitFor(() => {
        expect(onEndReached).toHaveBeenCalledOnce();
    });
});

test("it tells when the last row is in view, and shows that rows are on their way", async () => {
    const first = vi.fn();
    const latest = vi.fn();
    const { host, redraw } = mount(<People onEndReached={first} />);
    await vi.waitFor(() => {
        expect(first).toHaveBeenCalledOnce();
    });

    redraw(<People onEndReached={latest} loading />);
    expect(host.querySelector("table")?.getAttribute("aria-busy")).toBe("true");
    expect(page.getByRole("status").element().textContent).toBe("Loading rows");
    expect(latest).not.toHaveBeenCalled();

    // A load that brought nothing is not asked for again and again.
    redraw(<People onEndReached={latest} />);
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(latest).not.toHaveBeenCalled();

    const rows = [...people, { ...(people[0] as PersonType), name: "Di" }];
    redraw(<People onEndReached={latest} input={{ rows }} />);
    await vi.waitFor(() => {
        expect(latest).toHaveBeenCalledOnce();
    });
    expect(first).toHaveBeenCalledOnce();

    redraw(<People loading empty="None yet" input={{ rows: [] }} />);
    expect(host.textContent).not.toContain("None yet");
});

/** Rows that no search for "Ada" finds. */
function others(count: number): readonly PersonType[] {
    return Array.from({ length: count }, (_, at) => ({
        name: `Other ${String(at)}`,
        city: "Rome",
        age: at,
        joined: null,
    }));
}

/** Waits until an observer would have told. */
async function settle(): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 100));
}

test("it asks on while the search hides the rows that came, until a load brings none", async () => {
    const onEndReached = vi.fn();
    const draw = (count: number, loading = false): ReactElement => (
        <People
            onEndReached={onEndReached}
            loading={loading}
            input={{ rows: [...people, ...others(count)] }}
        />
    );
    const { host, redraw } = mount(draw(0));
    await vi.waitFor(() => {
        expect(onEndReached).toHaveBeenCalledOnce();
    });

    redraw(draw(0, true));
    await userEvent.fill(page.getByRole("searchbox"), "Ada");
    expect(names(host)).toEqual(["Ada"]);
    redraw(draw(5));
    await vi.waitFor(() => {
        expect(onEndReached).toHaveBeenCalledTimes(2);
    });
    redraw(draw(8));
    await vi.waitFor(() => {
        expect(onEndReached).toHaveBeenCalledTimes(3);
    });

    // Another word while the rows come does not ask for them twice.
    await userEvent.fill(page.getByRole("searchbox"), "Ad");
    await userEvent.fill(page.getByRole("searchbox"), "zz");
    expect(names(host)).toEqual(["Nothing to show"]);
    await settle();
    expect(onEndReached).toHaveBeenCalledTimes(3);
    redraw(draw(10));
    await vi.waitFor(() => {
        expect(onEndReached).toHaveBeenCalledTimes(4);
    });

    redraw(draw(10, true));
    redraw(draw(10));
    await settle();
    expect(onEndReached).toHaveBeenCalledTimes(4);
});

test("it asks on while a filter hides the rows that came", async () => {
    const onEndReached = vi.fn();
    const { redraw } = mount(<People onEndReached={onEndReached} />);
    await userEvent.fill(page.getByRole("textbox", { name: "City" }), "Oslo");
    await settle();
    expect(onEndReached).toHaveBeenCalledOnce();

    redraw(
        <People
            onEndReached={onEndReached}
            input={{ rows: [...people, ...others(5)] }}
        />,
    );
    await settle();
    expect(onEndReached).toHaveBeenCalledTimes(2);
});

test("rows that go to a later page ask for no more until that page shows", async () => {
    const onEndReached = vi.fn();
    const draw = (count: number): ReactElement => (
        <People
            onEndReached={onEndReached}
            input={{ rows: [...people, ...others(count)], pageSize: 3 }}
        />
    );
    const { redraw } = mount(draw(0));
    await vi.waitFor(() => {
        expect(onEndReached).toHaveBeenCalledOnce();
    });
    redraw(draw(3));
    await settle();
    expect(onEndReached).toHaveBeenCalledOnce();

    await userEvent.click(page.getByRole("button", { name: "Page 2" }));
    await vi.waitFor(() => {
        expect(onEndReached).toHaveBeenCalledTimes(2);
    });
});

test("the Parts take a className and native props", async () => {
    const onChange = vi.fn();
    const onScroll = vi.fn();
    function Composed(): ReactElement {
        const table = useDataTable({
            rows: ["Ada"],
            idOf: (name) => name,
            columns: [{ id: "name", header: "Name", value: (name) => name }],
        });

        return (
            <>
                <DataTableSearch
                    table={table}
                    className="search-extra"
                    onChange={onChange}
                />
                <DataTableFilter
                    table={table}
                    column="name"
                    label="Name filter"
                    data-kind="filter"
                    onChange={onChange}
                />
                <DataTableColumns table={table} className="columns-extra">
                    Show
                </DataTableColumns>
                <Rows
                    table={table}
                    caption="People"
                    className="rows-extra"
                    data-kind="rows"
                    onScroll={onScroll}
                />
                <DataTablePages table={table} className="pages-extra" />
            </>
        );
    }
    mount(<Composed />);

    await userEvent.type(page.getByRole("searchbox"), "A");
    await userEvent.type(page.getByRole("textbox"), "d");
    expect(onChange).toHaveBeenCalledTimes(2);
    for (const name of ["search", "columns", "rows", "pages"]) {
        expect(document.querySelector(`.${name}-extra`)).not.toBeNull();
    }
    expect(document.querySelector("[data-kind=filter]")).not.toBeNull();
    const rows = document.querySelector("[data-kind=rows]") as HTMLElement;
    act(() => {
        rows.dispatchEvent(new Event("scroll", { bubbles: true }));
    });
    expect(onScroll).toHaveBeenCalled();
});

test("a dragged cell blurs what is under it and leaves the line of its row free", () => {
    draw(
        renderToStaticMarkup(<People reorderable />).replace(
            "<td data-slot",
            '<td data-state="dragging" data-slot',
        ),
    );
    const cell = document.querySelector("td") as HTMLElement;
    const look = getComputedStyle(cell);
    expect(look.backdropFilter).toBe("blur(3px)");
    expect(look.clipPath).toBe("inset(1px 0px)");
    // See-through, or there would be nothing to blur.
    expect(look.backgroundColor).toMatch(/\/ 0?\.4\)$/);
});

test("the search is round, and a class of yours changes that", () => {
    function Searches(): ReactElement {
        const table = useDataTable({ rows: people, columns, idOf: String });

        return (
            <>
                <DataTableSearch table={table} />
                <DataTableSearch table={table} className="rounded-md" />
            </>
        );
    }
    const { host } = mount(<Searches />);
    const [round, own] = host.querySelectorAll("input");
    expect(round?.classList.contains("rounded-full")).toBe(true);
    expect(own?.classList.contains("rounded-full")).toBe(false);
});

test("a column can be named constructor, and a number steps without its last digits", async () => {
    function Races(): ReactElement {
        const table = useDataTable({
            rows: [
                { team: "A", time: 0.05 },
                { team: "B", time: 9 },
                { team: "C", time: 1767225600000 },
            ],
            idOf: ({ team }) => team,
            columns: [
                {
                    id: "time",
                    header: "Time",
                    value: (row) => row.time,
                    filter: "number",
                },
                {
                    id: "constructor",
                    header: "Team",
                    value: (row) => row.team,
                    filter: "text",
                },
                { id: "blank", header: "Blank" },
            ],
        });

        return (
            <>
                <DataTableFilters table={table} />
                <DataTable caption="Races" table={table} />
            </>
        );
    }
    const { host } = mount(<Races />);
    expect(
        [...host.querySelectorAll("th")].map((head) => head.textContent),
    ).toEqual(["Time", "Team", "Blank"]);

    await userEvent.click(page.getByRole("button", { name: "Filters" }));
    const [time, team] = [
        ...page
            .getByRole("dialog")
            .element()
            .querySelectorAll<HTMLInputElement>("input"),
    ] as [HTMLInputElement, HTMLInputElement];
    expect(team.value).toBe("");
    await userEvent.fill(time, "2.2");
    await userEvent.click(page.getByRole("button", { name: "Decrease: Time" }));
    expect(time.value).toBe("1.2");
    await userEvent.fill(time, "1.06");
    await userEvent.click(page.getByRole("button", { name: "Decrease: Time" }));
    expect(time.value).toBe("0.06");

    // A large number, such as a time in milliseconds, steps too.
    await userEvent.fill(time, "1767225599000");
    await userEvent.click(page.getByRole("button", { name: "Increase: Time" }));
    expect(time.value).toBe("1767225599001");
});

test("the row that holds the focus stays drawn when the top is back in view", () => {
    const rows = Array.from({ length: 1000 }, (_, at) => ({
        name: `Person ${String(at)}`,
        city: "Rome",
        age: at,
        joined: null,
    }));
    const { host } = mount(
        <People pickable height={200} rowHeight={40} input={{ rows }} />,
    );
    const region = page
        .getByRole("region", { name: "People" })
        .element() as HTMLElement;
    region.style.overflow = "auto";
    /** Scrolls the rows to a place. */
    const scroll = (top: number): void => {
        act(() => {
            region.scrollTop = top;
            region.dispatchEvent(new Event("scroll"));
        });
    };

    scroll(4000);
    const box = [...host.querySelectorAll<HTMLInputElement>("tbody input")].at(
        -1,
    ) as HTMLInputElement;
    act(() => {
        box.focus({ preventScroll: true });
    });
    scroll(0);

    expect(document.activeElement).toBe(box);
    expect(box.isConnected).toBe(true);
    expect(names(host)).toContain("Person 0");
});

test("the filter of a column that is gone hides no row, and comes back with it", async () => {
    /** A table whose columns the test changes. */
    function Changing(props: {
        readonly shown: readonly DataTableColumnType<PersonType>[];
    }): ReactElement {
        const table = useDataTable({
            rows: people,
            idOf: (row) => row.name,
            columns: props.shown,
        });

        return (
            <>
                <button
                    type="button"
                    data-filter="city"
                    onClick={() => {
                        table.setFilter("city", "Oslo");
                    }}
                />
                <button
                    type="button"
                    data-filter="age"
                    onClick={() => {
                        table.setFilter("age", { min: 40 });
                    }}
                />
                <DataTable caption="People" table={table} />
            </>
        );
    }
    const { host, redraw } = mount(<Changing shown={columns} />);
    /** How many rows there are. */
    const count = () => host.querySelectorAll("tbody tr").length;

    for (const column of ["city", "age"]) {
        act(() => {
            host.querySelector<HTMLElement>(`[data-filter=${column}]`)?.click();
        });
        expect(count()).toBe(1);
        redraw(<Changing shown={columns.filter(({ id }) => id === "name")} />);
        expect(count()).toBe(3);
        redraw(<Changing shown={columns} />);
        expect(count()).toBe(1);
    }
});

test("a date is searched by the words that show it", async () => {
    const { host } = mount(<People input={{}} />);
    const field = page.getByRole("searchbox").first();
    await userEvent.fill(field, "1/2/2020");
    expect(host.querySelectorAll("tbody tr")).toHaveLength(1);
    await userEvent.fill(field, "GMT");
    expect(host.textContent).not.toContain("Cy");
});

test("a column that was pinned goes back to its place among columns that moved", async () => {
    function Moved(): ReactElement {
        const table = useDataTable({
            rows: people,
            idOf: (row) => row.name,
            columns: ["A", "B", "C", "D"].map((id) => ({ id, header: id })),
        });

        return (
            <>
                <button
                    onClick={() => {
                        table.moveColumn("A", "B");
                    }}
                >
                    A after B
                </button>
                <DataTable caption="People" table={table} pinnable />
            </>
        );
    }
    const { host } = mount(<Moved />);
    const press = (name: string) =>
        userEvent.click(page.getByRole("button", { name }));

    await press("Pin the column C");
    expect(heads(host)).toEqual(["C", "A", "B", "D"]);
    await press("A after B");
    expect(heads(host)).toEqual(["C", "B", "A", "D"]);
    await press("Unpin the column C");
    expect(heads(host)).toEqual(["B", "A", "C", "D"]);
});

test("what one press changes twice is changed twice: the order, the pins and the places", async () => {
    function Twice(): ReactElement {
        const table = useDataTable({
            rows: people,
            idOf: (row) => row.name,
            columns: [
                { id: "name", header: "Name", value: (row) => row.name },
                { id: "city", header: "City", value: (row) => row.city },
                { id: "age", header: "Age", value: (row) => row.age },
                { id: "end", header: "End" },
            ],
        });

        return (
            <>
                <button
                    onClick={() => {
                        table.sortBy("age", false);
                        table.sortBy("name", true);
                    }}
                >
                    Sort both
                </button>
                <button
                    onClick={() => {
                        table.moveColumn("name", "city");
                        table.moveColumn("end", "city");
                    }}
                >
                    Move both
                </button>
                <button
                    onClick={() => {
                        table.togglePin("age");
                        table.togglePin("city", "end");
                    }}
                >
                    Pin both
                </button>
                <DataTable caption="People" table={table} pinnable />
            </>
        );
    }
    const { host } = mount(<Twice />);
    const press = (name: string) =>
        userEvent.click(page.getByRole("button", { name }));

    await press("Sort both");
    expect(names(host)).toEqual(["Bo", "Cy", "Ada"]);
    expect(order("Age")).toBe("ascending");
    expect(order("Name")).toBe("ascending");

    await press("Move both");
    expect(heads(host)).toEqual(["End", "City", "Name", "Age"]);

    await press("Pin both");
    expect(heads(host)).toEqual(["Age", "End", "Name", "City"]);
});

test("a chosen value that no row holds keeps its checkbox, so the filter can be taken off", async () => {
    function Tasks({ states }: { readonly states: readonly string[] }) {
        const table = useDataTable({
            rows: states.map((state, at) => ({
                id: `Task ${String(at)}`,
                state,
            })),
            idOf: (row) => row.id,
            columns: [
                { id: "name", header: "Name", value: (row) => row.id },
                {
                    id: "state",
                    header: "State",
                    value: (row) => row.state,
                    filter: "choice",
                },
            ],
        });

        return (
            <>
                <DataTableFilters table={table} />
                <DataTable caption="Tasks" table={table} />
            </>
        );
    }
    const { host, redraw } = mount(<Tasks states={["Open", "Done"]} />);
    await userEvent.click(page.getByRole("button", { name: "Filters" }));
    await userEvent.click(box("Open"));
    expect(names(host)).toEqual(["Task 0"]);

    redraw(<Tasks states={["Done", "Done"]} />);
    expect(names(host)).toEqual(["Nothing to show"]);
    expect(box("Open").checked).toBe(true);

    await userEvent.click(box("Open"));
    expect(names(host)).toEqual(["Task 0", "Task 1"]);
    expect(page.getByRole("checkbox").all()).toHaveLength(1);
});
