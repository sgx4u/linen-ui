import { expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { DataTableModule } from "../data-table-module.js";

test("the Props for the Parts reach the search, the table and the pages", () => {
    const { host } = mount(
        <DataTableModule
            caption="Prices"
            columns={["Item", "Price"]}
            rows={["Tea", "2", "Coffee", "10"]}
            pageSize={1}
            searchProps={{ label: "Find", className: "max-w-full" }}
            tableProps={{ pickable: true }}
            pagesProps={{ id: "pages" }}
        />,
    );

    const search = host.querySelector("input[aria-label=Find]");
    expect(search?.classList.contains("max-w-full")).toBe(true);
    expect(search?.classList.contains("max-w-60")).toBe(false);
    expect(host.querySelector("tbody input[type=checkbox]")).not.toBeNull();
    expect(host.querySelector("#pages nav")).not.toBeNull();
    expect(host.querySelectorAll("tbody tr")).toHaveLength(1);
});

test("a class and a native Prop go to the div around the Parts", () => {
    const { host } = mount(
        <DataTableModule
            caption="Prices"
            columns={["Item"]}
            rows={["Tea"]}
            className="of-root"
            id="prices"
        />,
    );

    expect(host.querySelector("div.of-root")?.id).toBe("prices");
});

test("with no columns there are no cells", () => {
    const { host } = mount(
        <DataTableModule caption="Prices" columns={[]} rows={["Tea"]} />,
    );

    expect(host.querySelector("table")).not.toBeNull();
    expect(host.querySelectorAll("tbody td")).toHaveLength(0);
    expect(host.textContent).not.toContain("Tea");
});

test("only a column that holds numbers stands at the end", () => {
    const table = (rows: readonly string[]) => (
        <DataTableModule
            caption="Prices"
            columns={["Item", "Price", "Note"]}
            rows={rows}
        />
    );
    const { host, redraw } = mount(table([]));
    /** Says of each column whether its name stands at the end. */
    const atEnd = () =>
        [...host.querySelectorAll("thead th")].map((head) =>
            head.classList.contains("text-end"),
        );
    expect(atEnd()).toEqual([false, false, false]);

    redraw(table(["Tea", "2", "", "Coffee", "", ""]));

    expect(atEnd()).toEqual([false, true, false]);
});

test("a column with only numbers sorts as numbers, and one with words as words", async () => {
    const { host } = mount(
        <DataTableModule
            caption="Prices"
            columns={["Item", "Price"]}
            // The last row has no price.
            rows={["Tea", "1,200", "Coffee", "€90", "Juice", "-5", "Milk"]}
            pagesProps={{ countText: (found) => `${String(found)} drinks` }}
        />,
    );
    /** The names of the items, from the top. */
    const items = () =>
        [...host.querySelectorAll("tbody td:first-child")].map(
            (cell) => cell.textContent,
        );
    expect(host.textContent).toContain("4 drinks");

    await userEvent.click(page.getByRole("button", { name: "Price" }));
    expect(items()).toEqual(["Juice", "Coffee", "Tea", "Milk"]);
    await userEvent.click(page.getByRole("button", { name: "Item" }));
    expect(items()).toEqual(["Coffee", "Juice", "Milk", "Tea"]);
});
