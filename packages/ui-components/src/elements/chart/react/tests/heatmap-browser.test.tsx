import { act } from "react";
import { expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { renderToString } from "react-dom/server";
import { hydrateRoot } from "react-dom/client";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import { CalendarHeatmap } from "../calendar-heatmap.js";
import { Heatmap } from "../heatmap.js";
import { takesAltArrows } from "../../../../tests/takes-alt-arrows.js";

const grid = (
    <Heatmap
        label="Edits"
        rows={["Mon", "Tue"]}
        columns={["9:00", "10:00"]}
        values={[
            [1, 8],
            [null, 4],
        ]}
        showValues
    />
);

const cell = (host: HTMLElement, row: number, column: number) =>
    host.querySelector<HTMLElement>(
        `[data-row="${row}"][data-column="${column}"]`,
    ) as HTMLElement;
const tip = (host: HTMLElement) =>
    host.querySelector("[data-slot=chart-tooltip]")?.textContent;

test("is a grid with headers, numbers and empty cells", async () => {
    const { host } = mount(grid);

    await expect
        .element(page.getByRole("grid", { name: "Edits" }))
        .toBeInTheDocument();
    expect(cell(host, 0, 1).textContent).toBe("8");
    expect(cell(host, 0, 1).dataset["level"]).toBe("4");
    expect(cell(host, 1, 0).textContent).toBe("No data");
    expect(host.querySelectorAll("th[scope=row]")).toHaveLength(2);
});

test("has one Tab stop and moves with the arrows", async () => {
    const { host } = mount(grid);

    expect(host.querySelectorAll("td[tabindex='0']")).toHaveLength(1);
    await userEvent.tab();
    expect(document.activeElement).toBe(cell(host, 0, 0));
    expect(tip(host)).toBe("Mon · 9:001");
    expect(takesAltArrows()).toBe(false);
    await userEvent.keyboard("{ArrowRight}{ArrowDown}");
    expect(document.activeElement).toBe(cell(host, 1, 1));
    await userEvent.keyboard("{Home}");
    expect(document.activeElement).toBe(cell(host, 1, 0));
    await userEvent.keyboard("{Control>}{Home}{/Control}");
    expect(document.activeElement).toBe(cell(host, 0, 0));
    expect(cell(host, 0, 0).tabIndex).toBe(0);
    await userEvent.keyboard("{Meta>}{End}{/Meta}");
    expect(document.activeElement).toBe(cell(host, 1, 1));
    await userEvent.keyboard("{Escape}");
    expect(tip(host)).toBeUndefined();
});

test("the arrows follow a page from right to left", async () => {
    const { host } = mount(<div dir="rtl">{grid}</div>);

    await userEvent.tab();
    await userEvent.keyboard("{ArrowLeft}");
    expect(document.activeElement).toBe(cell(host, 0, 1));
});

test("a calendar has a day in each cell and moves by day and week", async () => {
    const { host } = mount(
        <CalendarHeatmap
            label="Activity"
            days={[{ date: "2026-03-02", value: 4 }]}
            start="2026-03-02"
            end="2026-03-31"
            valueName="edits"
        />,
    );

    expect(cell(host, 0, 0).textContent).toBe("Mar 2, 2026: 4 edits");
    expect(cell(host, 1, 0).dataset["level"]).toBe("0");
    await userEvent.tab();
    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement?.textContent).toBe("Mar 9, 2026: 0 edits");
    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement?.textContent).toBe("Mar 10, 2026: 0 edits");
});

test("a day is of the same calendar as the month over it, in a language with its own", () => {
    const { host } = mount(
        <CalendarHeatmap
            label="Activity"
            days={[{ date: "2026-03-02", value: 4 }]}
            end="2026-03-31"
            locale="fa"
        />,
    );

    const month = host.querySelector("th[scope=colgroup]")?.textContent ?? "";
    expect(month).toBe("مارس");
    expect(cell(host, 0, 0).textContent).toContain(month);
});

test("renders on the server and hydrates without errors", async () => {
    const node = (
        <CalendarHeatmap
            label="Activity"
            days={[{ date: "2026-03-02", value: 4 }]}
        />
    );
    const host = document.createElement("div");
    host.innerHTML = renderToString(node);
    document.body.append(host);
    const errors: unknown[] = [];
    const root = hydrateRoot(host, node, {
        onRecoverableError: (error) => errors.push(error),
    });
    await new Promise((resolve) => setTimeout(resolve, 50));

    expect(errors).toEqual([]);
    root.unmount();
    host.remove();
});

test("says so when there is nothing to show", async () => {
    mount(<CalendarHeatmap label="Activity" days={[]} />);

    await expect.element(page.getByText("No data")).toBeInTheDocument();
});

test("rows and columns with no numbers are empty cells, and no columns are no data", () => {
    const { host, redraw } = mount(
        <Heatmap
            label="Edits"
            rows={["Mon"]}
            columns={["9:00", "10:00"]}
            values={[]}
            empty="Nothing yet"
        />,
    );
    expect(host.querySelectorAll("[data-slot=heatmap-cell]")).toHaveLength(2);
    expect(host.querySelector("[data-slot=heatmap-empty]")).toBeNull();

    redraw(
        <Heatmap
            label="Edits"
            rows={["Mon"]}
            columns={[]}
            values={[]}
            empty="Nothing yet"
        />,
    );
    expect(host.querySelector("[data-slot=heatmap-empty]")?.textContent).toBe("Nothing yet");
    expect(host.querySelector("table")).toBeNull();
});

test.each(["ltr", "rtl"] as const)(
    "a calendar wider than its place starts at the latest days in %s",
    (dir) => {
        const { host } = mount(
            <div dir={dir} style={{ width: 200 }}>
                <CalendarHeatmap
                    label="Edits"
                    days={[]}
                    start="2026-01-01"
                    end="2026-12-31"
                    // The tests have no CSS of the classes.
                    className="narrow"
                />
                <style>{`.narrow [data-slot=heatmap-scroll] { overflow: auto; direction: inherit } .narrow td { min-width: 20px }`}</style>
            </div>,
        );
        const { scrollLeft } = host.querySelector("[data-slot=heatmap-scroll]") as HTMLElement;

        expect(Math.sign(scrollLeft)).toBe(dir === "rtl" ? -1 : 1);
    },
);

test("a calendar that is hidden at first starts at the latest days once it is shown", async () => {
    const { host } = mount(
        <div style={{ width: 200, display: "none" }}>
            <CalendarHeatmap
                label="Edits"
                days={[]}
                start="2026-01-01"
                end="2026-12-31"
                className="narrow"
            />
            <style>{`.narrow [data-slot=heatmap-scroll] { overflow: auto } .narrow td { min-width: 20px }`}</style>
        </div>,
    );
    const scroller = host.querySelector("[data-slot=heatmap-scroll]") as HTMLElement;
    (host.firstElementChild as HTMLElement).style.display = "block";
    const end = scroller.scrollWidth - scroller.clientWidth;
    expect(end).toBeGreaterThan(200);
    await expect.poll(() => scroller.scrollLeft).toBeCloseTo(end, 0);

    // Where the reader scrolls to stays, also when the width changes.
    scroller.scrollLeft = 10;
    (host.firstElementChild as HTMLElement).style.width = "220px";
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(scroller.scrollLeft).toBe(10);
});

test("the numbers stay with a cell that the focus scrolls into view", async () => {
    const { host } = mount(
        <Heatmap
            label="Edits"
            rows={["Mon"]}
            columns={["9:00", "10:00"]}
            values={[[1, 8]]}
        />,
    );
    const scroller = host.querySelector("[data-slot=heatmap-scroll]") as HTMLElement;
    scroller.style.cssText = "width: 60px; overflow: auto";
    (scroller.firstElementChild as HTMLElement).style.width = "800px";
    const scrolled = () =>
        new Promise((done) => {
            scroller.addEventListener("scroll", done, { once: true });
        });

    let done = scrolled();
    act(() => {
        cell(host, 0, 1).focus();
    });
    await act(() => done);
    expect(tip(host)).toBe("Mon · 10:008");

    done = scrolled();
    scroller.scrollLeft = 0;
    await act(() => done);
    expect(tip(host)).toBeUndefined();
});

test("End goes to the end of the row and ArrowUp to the row over it", async () => {
    const { host } = mount(grid);

    await userEvent.tab();
    await userEvent.keyboard("{ArrowDown}{End}");
    expect(document.activeElement).toBe(cell(host, 1, 1));
    await userEvent.keyboard("{ArrowUp}");
    expect(document.activeElement).toBe(cell(host, 0, 1));
});

test("the pointer over a cell shows its number until it leaves the table", async () => {
    const { host } = mount(
        <>
            {grid}
            <p>Outside</p>
        </>,
    );

    await userEvent.hover(cell(host, 0, 1));
    await expect.poll(() => tip(host)).toBe("Mon · 10:008");
    await userEvent.hover(page.getByText("Outside"));
    await expect.poll(() => tip(host)).toBeUndefined();
});

test("the name can be for a screen reader only", () => {
    const { host } = mount(
        <Heatmap
            label="Edits"
            labelHidden
            rows={["Mon"]}
            columns={["9:00"]}
            values={[[1]]}
        />,
    );

    expect(host.querySelector("figcaption")?.className).toBe("sr-only");
});

test("a large number on a day that is not shown does not make the others faint", () => {
    const days = [
        { date: "2026-01-05", value: 1000 },
        { date: "2026-12-01", value: 8 },
        { date: "2026-12-02", value: 1 },
    ];
    /** The classes of each cell that is colored in December. */
    const cells = (shown: typeof days) => {
        const { host } = mount(
            <CalendarHeatmap
                label="Edits"
                days={shown}
                start="2026-12-01"
                end="2026-12-31"
            />,
        );

        return host.querySelector("tbody")?.innerHTML;
    };
    expect(cells(days)).toBe(cells(days.slice(1)));
});

test.each([false, true])(
    "what a number counts is said after it, with showValues %s",
    async (showValues) => {
        const { host } = mount(
            <Heatmap
                label="Edits"
                rows={["Mon"]}
                columns={["9:00", "10:00"]}
                values={[[8, null]]}
                valueName="edits"
                showValues={showValues}
            />,
        );

        await expect
            .element(
                page.getByRole("gridcell", { name: "8 edits", exact: true }),
            )
            .toBeInTheDocument();
        expect(cell(host, 0, 0).textContent).toBe("8 edits");
        expect(cell(host, 0, 1).textContent).toBe("No data");
    },
);

test("every cell of both heatmaps has a data-slot, also an empty one", () => {
    const { host } = mount(
        <>
            {grid}
            <CalendarHeatmap
                label="Activity"
                days={[{ date: "2026-03-04", value: 4 }]}
            />
        </>,
    );

    expect(host.querySelectorAll("table")).toHaveLength(2);
    expect(host.querySelector("tbody td:empty")).not.toBeNull();
    expect(host.querySelector(":is(th, td):not([data-slot])")).toBeNull();
});

test.each(["ltr", "rtl"])(
    "the tooltip stays inside the heatmap at both ends, %s",
    async (dir) => {
        const { host } = mount(
            <div dir={dir} style={{ width: 343 }}>
                <Heatmap
                    label="Edits"
                    rows={["Mon"]}
                    columns={["9:00", "10:00", "11:00", "12:00", "13:00"]}
                    values={[[1, 2, 3, 4, 5]]}
                    valueName="edits made by everyone this week"
                />
            </div>,
        );
        await stylePage();
        const box = host.querySelector("[data-heatmap-box]") as HTMLElement;

        for (const column of [0, 4]) {
            act(() => {
                cell(host, 0, column).focus();
            });
            await stylePage();
            const tooltip = host.querySelector("[data-slot=chart-tooltip]") as HTMLElement;
            for (const move of tooltip.getAnimations()) move.finish();
            const around = box.getBoundingClientRect();
            const place = tooltip.getBoundingClientRect();
            expect(place.width).toBeGreaterThan(200);
            expect(place.left).toBeGreaterThanOrEqual(around.left - 0.5);
            expect(place.right).toBeLessThanOrEqual(around.right + 0.5);
        }
    },
);

test("the numbers of a cell that is gone do not come back with new ones", async () => {
    const edits = (values: readonly (readonly number[])[]) => (
        <>
            <Heatmap
                label="Edits"
                rows={values.map(() => "Mon")}
                columns={["9:00"]}
                values={values}
            />
            <div style={{ height: 300 }} />
            <button type="button">Away</button>
        </>
    );
    const { host, redraw } = mount(edits([[1]]));
    await userEvent.hover(cell(host, 0, 0));
    expect(tip(host)).toBe("Mon · 9:001");

    redraw(edits([]));
    await userEvent.hover(page.getByRole("button", { name: "Away" }));
    redraw(edits([[2]]));

    expect(cell(host, 0, 0).textContent).toContain("2");
    expect(tip(host)).toBeUndefined();
});
