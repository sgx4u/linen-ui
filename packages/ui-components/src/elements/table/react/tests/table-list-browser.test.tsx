import { createRef } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { expect, onTestFinished, test, vi } from "vitest";
import { page } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import {
    Table,
    TableBody,
    TableCell,
    TableFooter,
    TableHead,
    TableHeader,
    TableRow,
} from "../table.js";
import { labelCells } from "../../core/label-cells.js";
import type { TableListBelowType } from "../../core/table-definition.js";

/** Draws a table with cards for phones, or without one. */
function Prices({
    listBelow,
    price = "Price",
    items = ["Tea"],
    tableRef,
    scrollHint,
}: {
    listBelow?: TableListBelowType;
    price?: string;
    items?: string[];
    tableRef?: React.Ref<HTMLTableElement>;
    scrollHint?: boolean;
}): React.ReactElement {
    return (
        <Table listBelow={listBelow} ref={tableRef} scrollHint={scrollHint}>
            <TableHeader>
                <TableRow>
                    <TableHead colSpan={3}>All</TableHead>
                </TableRow>
                <TableRow>
                    <TableHead>Item</TableHead>
                    <TableHead>{price}</TableHead>
                    <TableHead />
                </TableRow>
            </TableHeader>
            <TableBody>
                {items.map((item) => (
                    <TableRow key={item}>
                        <TableHead scope="row">{item}</TableHead>
                        <TableCell>4</TableCell>
                        <TableCell>Edit</TableCell>
                    </TableRow>
                ))}
            </TableBody>
            <TableFooter>
                <TableRow>
                    <TableCell colSpan={2}>Total</TableCell>
                    <TableCell>4</TableCell>
                </TableRow>
            </TableFooter>
        </Table>
    );
}

test("listBelow names each cell by its header and follows a change", async () => {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    const tableRef = createRef<HTMLTableElement>();
    /** The label of every cell under the header. */
    const labels = (): (string | undefined)[] =>
        [...host.querySelectorAll<HTMLElement>("tbody > tr > *, tfoot td")].map(
            (cell) => cell.dataset["label"],
        );

    try {
        flushSync(() => {
            root.render(<Prices listBelow="mobile" tableRef={tableRef} />);
        });
        const rest = ["", "", ""];
        expect(labels()).toEqual(["Item", "Price", ...rest]);
        expect(tableRef.current).toBe(host.querySelector("table"));
        expect(host.querySelector("table")?.getAttribute("role")).toBe("table");
        expect(host.querySelector("td")?.getAttribute("role")).toBe("cell");
        expect(host.querySelector("tbody th")?.getAttribute("role")).toBe("rowheader");

        flushSync(() => {
            root.render(
                <Prices
                    listBelow="mobile"
                    price="Cost"
                    items={["Tea", "Milk"]}
                />,
            );
        });
        await expect
            .poll(labels)
            .toEqual(["Item", "Cost", "", "Item", "Cost", ...rest]);
    } finally {
        root.unmount();
        host.remove();
    }
});

test("a Table without listBelow has no label, role or list class", () => {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);

    try {
        flushSync(() => {
            root.render(<Prices />);
        });
        expect(host.querySelector("[data-label], [role]")).toBeNull();
        expect(host.innerHTML).not.toContain("max-mobile:");
    } finally {
        root.unmount();
        host.remove();
    }
});

test("a table with no header gives its cells empty labels", () => {
    const table = document.createElement("table");
    table.innerHTML = "<tbody><tr><td>Ada</td></tr></tbody>";
    const stop = labelCells(table);

    expect(table.querySelector("td")?.getAttribute("data-label")).toBe("");
    stop();
});

test("a cell over several rows keeps its column, in the header and the body", () => {
    const table = document.createElement("table");
    table.innerHTML = `
        <thead>
            <tr><th rowspan="2">Plan</th><th colspan="2">Price</th></tr>
            <tr><th>Monthly</th><th>Yearly</th></tr>
        </thead>
        <tbody>
            <tr><td rowspan="2">Fruit</td><td>$10</td><td>$100</td></tr>
            <tr><td>$20</td><td>$200</td></tr>
            <tr><td>Nut</td><td rowspan="0">$30</td><td>$300</td></tr>
            <tr><td>Oat</td><td>$400</td></tr>
        </tbody>
        <tbody><tr><td>Tea</td><td>$50</td></tr></tbody>`;
    const stop = labelCells(table);

    expect(
        [...table.querySelectorAll("td")].map(
            (cell) => `${cell.textContent} ${String(cell.dataset["label"])}`,
        ),
    ).toEqual([
        "Fruit Plan",
        "$10 Monthly",
        "$100 Yearly",
        "$20 Monthly",
        "$200 Yearly",
        "Nut Plan",
        "$30 Monthly",
        "$300 Yearly",
        "Oat Plan",
        "$400 Yearly",
        "Tea Plan",
        "$50 Monthly",
    ]);
    stop();
});

test("the ref of the app is not called again by a new render", () => {
    const ref = vi.fn();
    const { redraw } = mount(<Prices tableRef={ref} />);
    redraw(<Prices tableRef={ref} price="Cost" />);

    expect(ref).toHaveBeenCalledOnce();
});

test("the ref and the labels follow the table when scrollHint changes", () => {
    const ref = createRef<HTMLTableElement>();
    const { host, redraw } = mount(
        <Prices listBelow="mobile" tableRef={ref} />,
    );
    redraw(<Prices listBelow="mobile" tableRef={ref} scrollHint />);

    expect(ref.current).toBe(host.querySelector("table"));
    expect(host.querySelector<HTMLElement>("td")?.dataset["label"]).toBe("Price");
});

test("listBelow shows a row as a card on a narrower screen only", async () => {
    const { innerWidth, innerHeight } = window;
    onTestFinished(() => page.viewport(innerWidth, innerHeight));
    await page.viewport(400, 800);
    const { host } = mount(<Prices listBelow="mobile" />);
    await stylePage();
    const row = host.querySelector("tbody tr") as HTMLElement;
    const [title, price, edit] = [...row.children] as HTMLElement[];
    const header = host.querySelector("thead") as HTMLElement;
    /** What stands above the price. */
    const label = (): string =>
        getComputedStyle(price as HTMLElement, "::before").content;

    // The title has a line of its own, and two short values share the next.
    expect(price?.offsetTop).toBeGreaterThan(title?.offsetTop ?? 0);
    expect(edit?.offsetTop).toBe(price?.offsetTop);
    expect(label()).toContain("Price");
    // A screen reader still gets the header.
    expect(header.offsetWidth).toBe(1);
    expect(page.getByRole("columnheader", { name: "Item" }).all()).toHaveLength(
        1,
    );

    await page.viewport(800, 800);
    expect(price?.offsetTop).toBe(title?.offsetTop);
    expect(label()).toBe("none");
});

test("listBelow changes at the width of the theme it names", async () => {
    const { innerWidth, innerHeight } = window;
    onTestFinished(() => page.viewport(innerWidth, innerHeight));
    for (const [below, width] of [
        ["mobile", 576],
        ["tablet", 768],
        ["laptop", 1024],
    ] as const) {
        const { host } = mount(<Prices listBelow={below} />);
        await stylePage();
        const row = host.querySelector("tbody tr") as HTMLElement;

        await page.viewport(width - 1, 800);
        expect(getComputedStyle(row).display, below).toBe("flex");
        await page.viewport(width, 800);
        expect(getComputedStyle(row).display, below).toBe("table-row");
    }
});
