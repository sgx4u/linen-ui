import { beforeEach, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import { ChartFrame } from "../chart-frame.js";
import { PieChart } from "../pie-chart.js";
import { RadialChart } from "../radial-chart.js";

const devices = [
    { name: "Phone", value: 62 },
    { name: "Desktop", value: 36 },
    { name: "Other", value: 2, color: "red" },
];

// The classes are not compiled here, and a figure has a margin of its own.
beforeEach(() => {
    const style = document.createElement("style");
    style.textContent = "figure { margin: 0 }";
    document.body.append(style);

    return () => {
        style.remove();
    };
});

/** Draws a chart in a box of a fixed size, and waits until it has its width. */
async function draw(node: React.ReactNode) {
    const made = mount(<div style={{ width: 400 }}>{node}</div>);
    await expect
        .poll(() => made.host.querySelector("svg")?.getAttribute("viewBox"))
        .toBe("0 0 400 240");

    return made;
}

const tip = (host: HTMLElement) =>
    host.querySelector("[role=status]")?.textContent;
const paths = (host: HTMLElement) => Array.from(host.querySelectorAll("path"));
const texts = (host: HTMLElement) =>
    Array.from(host.querySelectorAll("svg text"), (node) => node.textContent);
const hover = (name: string, x: number, y: number) =>
    userEvent.hover(page.getByRole("group", { name }), {
        position: { x, y },
    });

test("a pie has a slice for each item, and the pointer names the one under it", async () => {
    const { host } = await draw(<PieChart label="Visits" items={devices} />);
    expect(paths(host).map((path) => path.getAttribute("fill"))).toEqual([
        "var(--tone-2-dark)",
        "var(--tone-7-dark)",
        "red",
    ]);
    expect(texts(host)).toEqual([]);
    expect(host.querySelectorAll("li")).toHaveLength(3);
    expect(
        Array.from(host.querySelectorAll("tbody tr"), (row) => row.textContent),
    ).toEqual(["Phone62", "Desktop36", "Other2"]);

    await hover("Visits", 250, 120);
    await expect.poll(() => tip(host)).toBe("62Phone");
    expect(paths(host).map((path) => path.getAttribute("opacity"))).toEqual([
        "1",
        "0.5",
        "0.5",
    ]);
    await hover("Visits", 150, 110);
    await expect.poll(() => tip(host)).toBe("36Desktop");
    await hover("Visits", 20, 120);
    await expect.poll(() => tip(host)).toBe("");

    (
        page.getByRole("group", { name: "Visits" }).element() as HTMLElement
    ).focus();
    await userEvent.keyboard("{ArrowLeft}");
    expect(tip(host)).toBe("2Other");
});

test("a ring shows the shares of the large slices and what is in its hole", async () => {
    const { host } = await draw(
        <PieChart label="Visits" items={devices} hole={0.65} showLabels>
            <strong>100</strong>
        </PieChart>,
    );

    expect(texts(host)).toEqual(["62%", "36%"]);
    expect(page.getByText("100", { exact: true }).query()).not.toBeNull();
    await hover("Visits", 200, 120);
    await expect.poll(() => tip(host)).toBe("");
});

test("one item is a whole circle without a gap or a legend", async () => {
    const { host } = await draw(
        <PieChart label="Visits" items={[{ name: "Phone", value: 5 }]} />,
    );

    expect(paths(host)[0]?.getAttribute("stroke-width")).toBe("0");
    expect(paths(host)[0]?.getBBox().width).toBeCloseTo(232, 0);
    expect(host.querySelector("li")).toBeNull();
});

test("an item of zero draws no line across the one that is the whole", async () => {
    const { host } = await draw(
        <PieChart
            label="Checks"
            items={[
                { name: "Passed", value: 5 },
                { name: "Failed", value: 0 },
            ]}
        />,
    );

    expect(
        paths(host).map((path) => path.getAttribute("stroke-width")),
    ).toEqual(["0", "0"]);
});

test("items that are all zero are no data", () => {
    const { host } = mount(
        <PieChart label="Visits" items={[{ name: "Phone", value: 0 }]} />,
    );

    expect(host.querySelector("figure p")?.textContent).toBe("No data");
    expect(host.querySelector("svg, table")).toBeNull();
});

test.each([
    { name: "pie", Chart: PieChart, slot: "pie-chart-slice" },
    { name: "radial", Chart: RadialChart, slot: "radial-chart-bar" },
])(
    "a $name chart draws a number below zero as 0, and says the real one",
    async ({ Chart, slot }) => {
        /** Draws the numbers, and gives their outlines and their table. */
        const drawn = async (values: readonly number[]) => {
            const { host } = await draw(
                <Chart
                    label={`Net ${values.join()}`}
                    items={values.map((value, index) => ({
                        name: "ABC".charAt(index),
                        value,
                    }))}
                />,
            );

            return {
                host,
                shapes: Array.from(
                    host.querySelectorAll(`[data-slot=${slot}]`),
                    (shape) => shape.getAttribute("d"),
                ),
                cells: Array.from(
                    host.querySelectorAll("tbody td"),
                    (cell) => cell.textContent,
                ),
            };
        };

        const mixed = await drawn([5, -5]);
        expect(mixed.shapes).toEqual((await drawn([5, 0])).shapes);
        expect(mixed.cells).toEqual(["5", "-5"]);

        // It takes nothing off the share of the others.
        const three = await drawn([62, -20, 38]);
        expect(three.shapes).toEqual((await drawn([62, 0, 38])).shapes);

        const below = await drawn([-5, -2]);
        expect(below.shapes).toHaveLength(2);
        for (const shape of below.shapes) {
            // It ends where it starts.
            expect(shape).toMatch(
                /^M0 -116A116 116 0 0 1 0 -116L|^M0 -92A92 92 0 0 1 0 -92L/,
            );
        }
        expect(below.host.innerHTML).not.toContain("NaN");
        expect(below.cells).toEqual(["-5", "-2"]);
        (
            page
                .getByRole("group", { name: "Net -5,-2" })
                .element() as HTMLElement
        ).focus();
        await userEvent.keyboard("{Home}");
        expect(tip(below.host)).toBe("-5A");
    },
);

test("a radial bar is as long as its share of the full number", async () => {
    const { host } = await draw(
        <RadialChart
            label="Storage"
            max={100}
            items={[{ name: "Used", value: 72 }]}
            formatValue={(value) => `${value}%`}
        >
            <strong>Disk</strong>
        </RadialChart>,
    );
    const [track, bar] = paths(host).map((path) => path.getAttribute("d"));
    // The full length is three quarters of a turn, and 72 of 100 is 0.54.
    expect(track).toContain("-116 0L-96 0");
    expect(bar).not.toBe(track);
    expect(host.querySelector("tbody tr")?.textContent).toBe("Used72%");

    // The last quarter of the turn has no bar.
    await hover("Storage", 125, 45);
    await expect.poll(() => tip(host)).toBe("");
    await hover("Storage", 305, 120);
    await expect.poll(() => tip(host)).toBe("72%Used");
});

test("without a full number the largest item fills its bar, and the pointer dims the others", async () => {
    const { host } = await draw(
        <RadialChart label="Visits" items={devices.slice(0, 2)} />,
    );
    const [track, bar, , second] = paths(host).map((path) =>
        path.getAttribute("d"),
    );
    expect(bar).toBe(track);
    expect(second).not.toBe(bar);

    await hover("Visits", 304, 120);
    await expect.poll(() => tip(host)).toBe("62Phone");
    expect(
        Array.from(host.querySelectorAll("svg g g"), (group) =>
            group.getAttribute("opacity"),
        ),
    ).toEqual(["1", "0.5"]);
});

test.each([
    { name: "pie", Chart: PieChart },
    { name: "radial", Chart: RadialChart },
])(
    "the parts of a $name chart draw themselves, unless told not to",
    async ({ Chart }) => {
        const moving = await draw(<Chart label="Visits" items={devices} />);
        expect(
            moving.host.querySelectorAll("svg [class*=animate-chart]"),
        ).toHaveLength(3);

        const still = await draw(
            <Chart label="Visits" items={devices} animate={false} />,
        );
        expect(
            still.host.querySelector("svg [class*=animate-chart]"),
        ).toBeNull();
    },
);

test.each([
    // The middle of the first part is half of 76, of 50, and in a bar of 13.
    {
        name: "pie",
        chart: <PieChart label="Visits" items={devices} />,
        place: 38,
    },
    {
        name: "pie with labels",
        chart: <PieChart label="Visits" items={devices} showLabels />,
        place: 25,
    },
    {
        name: "radial",
        chart: <RadialChart label="Visits" items={devices} />,
        place: 69.64,
    },
])(
    "a $name chart fits a box that is narrower than it is high",
    async ({ chart, place }) => {
        const { host } = mount(<div style={{ width: 160 }}>{chart}</div>);
        // The shares have the size of their words.
        await stylePage();
        const svg = host.querySelector("svg") as SVGSVGElement;
        await expect
            .poll(() => svg.getAttribute("viewBox"))
            .toBe("0 0 160 240");
        const box = svg.getBoundingClientRect();
        for (const part of svg.querySelectorAll("path, text")) {
            const { left, right } = part.getBoundingClientRect();
            expect(left).toBeGreaterThanOrEqual(box.left);
            expect(right).toBeLessThanOrEqual(box.right);
        }

        // Beside the ring there is nothing, and the numbers stand over it.
        await hover("Visits", 80, 30);
        await expect.poll(() => tip(host)).toBe("");
        (
            page.getByRole("group", { name: "Visits" }).element() as HTMLElement
        ).focus();
        await userEvent.keyboard("{Home}");
        const shown = host.querySelector<HTMLElement>("[data-slot=chart-tooltip]")
            ?.style as CSSStyleDeclaration;
        const x = Number(/([\d.]+)px/u.exec(shown.left)?.[1]) - 80;
        // It stands 12 pixels over the place, and the middle is 120 high.
        const y = Number.parseFloat(shown.bottom) - 12 - 120;
        expect(Math.hypot(x, y)).toBeCloseTo(place, 0);
        await hover("Visits", 84, 120 - Math.floor(place));
        await expect.poll(() => tip(host)).toBe("62Phone");
    },
);

test("a radial chart of zeros is an empty track when it has a full number", async () => {
    const { host } = await draw(
        <RadialChart
            label="Storage"
            max={100}
            items={[{ name: "Used", value: 0 }]}
        >
            <strong>0%</strong>
        </RadialChart>,
    );
    const [track, bar] = Array.from(
        host.querySelectorAll<SVGPathElement>("path"),
    );

    expect(track?.getBBox().width).toBeGreaterThan(200);
    expect(bar?.getBBox().width).toBeLessThan(track?.getBBox().width ?? 0);
    expect(bar?.isPointInFill(new DOMPoint(0, -110))).toBe(false);
    expect(host.querySelector("strong")?.textContent).toBe("0%");
    expect(host.querySelector("tbody tr")?.textContent).toBe("Used0");
});

test.each([
    ["no full number", undefined, [{ name: "Used", value: 0 }]],
    ["a full number of 0", 0, [{ name: "Used", value: 0 }]],
    ["no items", 100, []],
] as const)("a radial chart with %s is no data", (_, max, items) => {
    const { host } = mount(
        <RadialChart label="Storage" max={max} items={items} />,
    );

    expect(host.querySelector("figure p")?.textContent).toBe("No data");
    expect(host.querySelector("svg, table")).toBeNull();
});

test("a ref function runs once, however often the chart is drawn", () => {
    const ref = vi.fn();
    /** A frame around some words. */
    const drawn = (label: string) => (
        <ChartFrame
            ref={ref}
            label={label}
            legend={[]}
            columns={["", "Visits"]}
            rows={[["Monday", "120"]]}
        />
    );
    const { host, redraw } = mount(drawn("Visits"));
    redraw(drawn("Views"));

    expect(ref).toHaveBeenCalledExactlyOnceWith(host.querySelector("figure"));
});

test("every element of the numbers has a data-slot, so a Typeset leaves it alone", () => {
    const { host } = mount(
        <ChartFrame
            label="Visits"
            legend={[]}
            columns={["", "Visits"]}
            rows={[["Monday", "120"]]}
        />,
    );

    expect(host.querySelector("table")).not.toBeNull();
    expect(
        host.querySelector(":is(table, caption, tr, th, td):not([data-slot])"),
    ).toBeNull();
});
