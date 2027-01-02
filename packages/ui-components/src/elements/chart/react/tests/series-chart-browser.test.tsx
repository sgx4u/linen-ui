import { act, createRef } from "react";
import { beforeEach, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { conformanceOf } from "linen-ui";
import {
    chartDefinition,
    chartDrawingClassName,
} from "../../core/chart-definition.js";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import { BarChart } from "../bar-chart.js";
import { AreaChart, LineChart } from "../line-chart.js";
import { RadarChart } from "../radar-chart.js";
import { ChartFrame, ChartLegend } from "../chart-frame.js";
import { ChartTooltip } from "../chart-plot.js";
import { Chart } from "../chart.js";
import { takesAltArrows } from "../../../../tests/takes-alt-arrows.js";

const orders = {
    label: "Orders",
    labels: ["Mon", "Tue"],
    series: [
        { name: "Web", values: [12, 18] },
        { name: "Shop", values: [7, 9], color: "red" },
    ],
};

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
async function draw(node: React.ReactNode, width = 400) {
    const made = mount(<div style={{ width }}>{node}</div>);
    await expect.poll(() => viewBox(made.host)).toBe(`0 0 ${width} 240`);

    return made;
}

const viewBox = (host: HTMLElement) =>
    host.querySelector("svg")?.getAttribute("viewBox");
const plot = (name: string) => page.getByRole("group", { name });
const tip = (host: HTMLElement) =>
    host.querySelector("[role=status]")?.textContent;
const texts = (host: HTMLElement) =>
    Array.from(host.querySelectorAll("svg text"), (node) => node.textContent);
const paths = (host: HTMLElement, filter = "path") =>
    Array.from(host.querySelectorAll<SVGPathElement>(filter));
const table = (host: HTMLElement) =>
    Array.from(host.querySelectorAll("tr"), (row) =>
        Array.from(row.children, (cell) => cell.textContent),
    );
const hover = (name: string, x: number, y: number) =>
    userEvent.hover(plot(name), { position: { x, y } });

test("bars stand on zero, with a legend and a table of the numbers", async () => {
    const { host } = await draw(<BarChart {...orders} />);

    const bars = paths(host).map((path) => path.getBBox());
    expect(bars).toHaveLength(4);
    for (const bar of bars) expect(bar.y + bar.height).toBeCloseTo(212);
    // 12 and 18 of 20, over the 204 pixels of the axis.
    expect(bars[0]?.height).toBeCloseTo(122.4);
    expect(bars[1]?.height).toBeCloseTo(183.6);
    expect(paths(host)[0]?.getAttribute("fill")).toBe("var(--tone-2-dark)");
    expect(paths(host)[2]?.getAttribute("fill")).toBe("red");
    expect(texts(host)).toEqual(["0", "5", "10", "15", "20", "Mon", "Tue"]);
    expect(host.querySelectorAll("[role=group] > svg line")).toHaveLength(5);
    expect(
        Array.from(host.querySelectorAll("li"), (item) => item.textContent),
    ).toEqual(["Web", "Shop"]);
    expect(table(host)).toEqual([
        ["", "Web", "Shop"],
        ["Mon", "12", "7"],
        ["Tue", "18", "9"],
    ]);
    expect(host.querySelector("caption")?.textContent).toBe("Orders");
    expect(conformanceOf(chartDefinition).run({ root: host })).toEqual([]);
});

test("the pointer shows the numbers of the label under it, and dims the others", async () => {
    const { host } = await draw(
        <>
            <BarChart {...orders} />
            <p>Outside</p>
        </>,
    );

    await hover("Orders", 300, 100);
    await expect.poll(() => tip(host)).toBe("Tue18Web9Shop");
    expect(paths(host).map((path) => path.getAttribute("opacity"))).toEqual([
        "0.5",
        "1",
        "0.5",
        "1",
    ]);

    // Left of the first label there is nothing.
    await hover("Orders", 5, 100);
    await expect.poll(() => tip(host)).toBe("");
    await hover("Orders", 100, 100);
    await expect.poll(() => tip(host)).toBe("Mon12Web7Shop");
    await userEvent.hover(page.getByText("Outside"));
    await expect.poll(() => tip(host)).toBe("");
});

test("Escape hides the numbers the pointer shows, without focus in the chart", async () => {
    const { host } = await draw(<BarChart {...orders} />);
    await hover("Orders", 300, 100);
    await expect.poll(() => tip(host)).toBe("Tue18Web9Shop");
    await userEvent.keyboard("{Escape}");
    await expect.poll(() => tip(host)).toBe("");
});

test("the arrow keys go through the labels and stop at the ends, and Escape or leaving hides the numbers", async () => {
    const { host, redraw } = await draw(<BarChart {...orders} />);
    const box = plot("Orders").element() as HTMLElement;
    box.focus();

    expect(takesAltArrows()).toBe(false);
    await userEvent.keyboard("{ArrowRight}");
    expect(tip(host)).toBe("Mon12Web7Shop");
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    expect(tip(host)).toBe("Tue18Web9Shop");
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
    expect(tip(host)).toBe("Mon12Web7Shop");
    await userEvent.keyboard("{Escape}");
    expect(tip(host)).toBe("");
    await userEvent.keyboard("{ArrowLeft}a");
    expect(tip(host)).toBe("Tue18Web9Shop");
    await userEvent.keyboard("{Home}");
    expect(tip(host)).toBe("Mon12Web7Shop");
    await userEvent.keyboard("{End}");
    expect(tip(host)).toBe("Tue18Web9Shop");
    box.blur();
    await expect.poll(() => tip(host)).toBe("");

    // The place in use can leave with the numbers.
    box.focus();
    await userEvent.keyboard("{ArrowLeft}");
    redraw(
        <div style={{ width: 400 }}>
            <BarChart
                {...orders}
                labels={["Mon"]}
                series={[{ name: "Web", values: [3] }]}
            />
        </div>,
    );
    expect(tip(host)).toBe("");
});

test("a bar of a negative number hangs under zero, and each bar can have its number", async () => {
    const { host } = await draw(
        <BarChart
            label="Change"
            labels={["Mon", "Tue"]}
            series={[{ name: "Net", values: [-10, 20] }]}
            showValues
            showGrid={false}
        />,
    );

    const [down, up] = paths(host).map((path) => path.getBBox());
    expect(down?.y).toBeCloseTo((up?.y ?? 0) + (up?.height ?? 0));
    expect(down?.height).toBeCloseTo((up?.height ?? 0) / 2);
    expect(host.querySelector("[role=group] > svg line")).toBeNull();
    expect(host.querySelector("li")).toBeNull();
    const numbers = paths(host, "svg text.fill-foreground");
    expect(numbers.map((node) => node.textContent)).toEqual(["-10", "20"]);
    expect(Number(numbers[0]?.getAttribute("y"))).toBeGreaterThan(
        (down?.y ?? 0) + (down?.height ?? 0),
    );
    expect(Number(numbers[1]?.getAttribute("y"))).toBeLessThan(up?.y ?? 0);
});

test("horizontal bars go from the names, which are cut to fit their column", async () => {
    const long = "A very long name of a shop";
    const { host } = await draw(
        <BarChart
            label="Sales"
            labels={[long, "Web"]}
            series={[{ name: "Sold", values: [5, 10] }]}
            orientation="horizontal"
        />,
    );

    expect(texts(host)).toContain("A very long name …");
    expect(texts(host)).toContain("Web");
    const bars = paths(host).map((path) => path.getBBox());
    expect(bars.map((bar) => bar.x)).toEqual([140, 140]);
    expect(bars[1]?.width).toBeCloseTo((bars[0]?.width ?? 0) * 2);
    expect(table(host)[1]).toEqual([long, "5"]);

    await hover("Sales", 200, 160);
    await expect.poll(() => tip(host)).toBe("Web10Sold");
    await hover("Sales", 200, 230);
    await expect.poll(() => tip(host)).toBe("");
});

test("the number of a negative horizontal bar stays clear of the names", async () => {
    const { host } = await draw(
        <BarChart
            label="Change"
            labels={["Loss", "Gain"]}
            series={[{ name: "Net", values: [-40, 20] }]}
            orientation="horizontal"
            showValues
        />,
    );
    const nodes = paths(host, "svg text");
    const box = (text: string, filter: (node: Element) => boolean) =>
        (
            nodes.find(
                (node) => node.textContent === text && filter(node),
            ) as SVGPathElement
        ).getBBox();
    const own = (node: Element) => node.classList.contains("fill-foreground");

    const name = box("Loss", () => true);
    const number = box("-40", own);
    expect(number.x).toBeGreaterThanOrEqual(name.x + name.width);
    const gain = box("20", own);
    const bar = paths(host)[1]?.getBBox();
    expect(gain.x).toBeGreaterThanOrEqual((bar?.x ?? 0) + (bar?.width ?? 0));
    expect(gain.x + gain.width).toBeLessThanOrEqual(400);
});

test("a chart without numbers says so, and draws when they come", async () => {
    const tree = (labels: string[], empty?: string) => (
        <div style={{ width: 400 }}>
            <BarChart
                label="Orders"
                labels={labels}
                series={[{ name: "Web", values: [1] }]}
                empty={empty}
                showLegend
                labelHidden
                formatValue={(value) => `€${value}`}
            />
        </div>
    );
    const { host, redraw } = mount(tree([]));
    expect(host.querySelector("figure p")?.textContent).toBe("No data");
    expect(host.querySelector("svg, table, li")).toBeNull();
    expect(host.querySelector("figcaption")?.className).toBe("sr-only");

    redraw(tree([], "Nothing yet"));
    expect(host.querySelector("figure p")?.textContent).toBe("Nothing yet");

    redraw(tree(["Mon"]));
    await expect.poll(() => viewBox(host)).toBe("0 0 400 240");
    expect(texts(host)).toContain("€1");
    expect(host.querySelector("li")?.textContent).toBe("Web");
    expect(table(host)[1]).toEqual(["Mon", "€1"]);
});

test("the drawing is as wide as its parent, and keeps its width while hidden", async () => {
    const { host } = await draw(<LineChart {...orders} />);
    const parent = host.firstElementChild as HTMLElement;

    parent.style.width = "300px";
    await expect.poll(() => viewBox(host)).toBe("0 0 300 240");

    parent.style.display = "none";
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(viewBox(host)).toBe("0 0 300 240");
});

test("a line joins the numbers in the asked way, and the pointer marks the nearest one", async () => {
    const visits = {
        label: "Visits",
        labels: ["Mon", "Tue", "Wed"],
        series: [{ name: "Visits", values: [120, -60, 150] }],
    };
    const tree = (props: object) => (
        <div style={{ width: 400 }}>
            <LineChart {...visits} {...props} />
        </div>
    );
    const { host, redraw } = await draw(<LineChart {...visits} />);
    const line = () => paths(host)[0]?.getAttribute("d") ?? "";
    expect(line()).toMatch(/^M[^CLH]+C/);
    expect(host.querySelector("circle")).toBeNull();
    expect(texts(host)).toContain("-100");

    redraw(tree({ curve: "linear" }));
    expect(line()).toMatch(/^M[^CH]+L[^CH]+$/);
    redraw(tree({ curve: "step", showDots: true, showGrid: false }));
    expect(line()).toMatch(/H.+V.+H/);
    expect(host.querySelectorAll("circle")).toHaveLength(3);
    expect(host.querySelector("[role=group] > svg line")).toBeNull();

    redraw(tree({ showGrid: false }));
    await hover("Visits", 2, 100);
    await expect.poll(() => tip(host)).toBe("Mon120Visits");
    expect(host.querySelectorAll("circle")).toHaveLength(1);
    expect(host.querySelectorAll("[role=group] > svg line")).toHaveLength(1);
    await hover("Visits", 220, 100);
    await expect.poll(() => tip(host)).toBe("Tue-60Visits");
    await hover("Visits", 399, 100);
    await expect.poll(() => tip(host)).toBe("Wed150Visits");
});

test("the marker and the tooltip glide between places and fade out after the last", async () => {
    const { host } = await draw(
        <LineChart
            label="Visits"
            labels={["Mon", "Tue", "Wed"]}
            series={[{ name: "Visits", values: [120, 60, 150] }]}
        />,
    );
    const dot = () => host.querySelector("circle");
    const cursor = () => host.querySelector("[data-slot=chart-cursor]");
    const plot = page.getByRole("group", { name: "Visits" }).element();
    const press = (key: string) =>
        plot.dispatchEvent(
            new KeyboardEvent("keydown", { key, bubbles: true }),
        );

    press("ArrowRight");
    await expect.poll(() => tip(host)).toBe("Mon120Visits");
    const first = dot();
    const place = first?.getAttribute("style");
    press("ArrowRight");
    await expect.poll(() => tip(host)).toBe("Tue60Visits");
    // The same dot moves, so it can glide.
    expect(dot()).toBe(first);
    expect(first?.getAttribute("style")).not.toBe(place);

    press("Escape");
    await expect.poll(() => tip(host)).toBe("");
    expect(dot()?.classList).toContain("opacity-0");
    expect(cursor()?.classList).toContain("opacity-0");
    const gone = host.querySelector("[data-slot=chart-tooltip]");
    expect(gone?.getAttribute("aria-hidden")).toBe("true");
    expect(gone?.textContent).toBe("Tue60Visits");

    // Coming back, a new one fades in where it is.
    press("ArrowLeft");
    await expect.poll(() => tip(host)).toBe("Wed150Visits");
    expect(dot()).not.toBe(first);
    expect(dot()?.classList).not.toContain("opacity-0");
});

test("one label alone is a dot in the middle, which any place points to", async () => {
    const { host } = await draw(
        <LineChart
            label="Visits"
            labels={["Mon"]}
            series={[{ name: "Visits", values: [4] }]}
        />,
    );
    const dot = host.querySelector("circle");
    const axis = Number(dot?.getAttribute("cx"));
    expect(axis).toBeGreaterThan(190);
    expect(axis).toBeLessThan(220);

    await hover("Visits", 390, 100);
    await expect.poll(() => tip(host)).toBe("Mon4Visits");
});

test("an area chart fills the space between each line and zero", async () => {
    const { host } = await draw(<AreaChart {...orders} />);
    const filled = paths(host, "path[fill^='url']");

    expect(filled).toHaveLength(2);
    for (const area of filled) {
        const id = area.getAttribute("fill")?.slice(5, -1) ?? "";
        expect(document.getElementById(id)?.tagName).toBe("linearGradient");
        expect(area.getBBox().y + area.getBBox().height).toBeCloseTo(212);
    }
});

test("a radar chart puts each label on a spoke, and points to the one nearest in turn", async () => {
    const skills = {
        label: "Skills",
        labels: ["Design", "Code", "Writing", "Sales"],
        series: [{ name: "Team", values: [4, 5, 3, 2] }],
    };
    const { host, redraw } = await draw(<RadarChart {...skills} />);
    const anchors = () =>
        paths(host, "svg text").map((node) => node.getAttribute("text-anchor"));
    expect(anchors()).toEqual(["middle", "start", "middle", "end"]);
    expect(host.querySelectorAll("[role=group] > svg line")).toHaveLength(4);
    const shape = () => paths(host, "path[stroke]")[0] as SVGPathElement;
    expect(shape().getAttribute("d")).toMatch(/^M0 -73.6L92 0L.+Z$/);
    expect(shape().getAttribute("stroke")).toBe("var(--tone-2-dark)");
    expect(
        paths(host, "[data-slot=radar-chart-area]")[0]?.getAttribute("fill"),
    ).toBe("var(--tone-2-dark)");
    expect(host.querySelector("circle")).toBeNull();

    await hover("Skills", 290, 120);
    await expect.poll(() => tip(host)).toBe("Code5Team");
    expect(host.querySelectorAll("circle")).toHaveLength(1);
    await hover("Skills", 190, 40);
    await expect.poll(() => tip(host)).toBe("Design4Team");
    await hover("Skills", 110, 120);
    await expect.poll(() => tip(host)).toBe("Sales2Team");

    redraw(
        <div style={{ width: 400 }}>
            <RadarChart
                {...skills}
                showDots
                showGrid={false}
                showFill={false}
            />
        </div>,
    );
    expect(host.querySelectorAll("circle")).toHaveLength(4);
    expect(host.querySelector("[role=group] > svg line")).toBeNull();
    expect(shape().getAttribute("fill")).toBe("none");
});

test("a series with fewer numbers than labels has zero for the rest", async () => {
    const short = {
        labels: ["Mon", "Tue", "Wed"],
        series: [{ name: "Net", values: [6] }],
    };
    const { host } = mount(
        <div style={{ width: 400 }}>
            <BarChart label="Bars" {...short} showValues />
            <LineChart label="Line" {...short} />
            <RadarChart label="Radar" {...short} showDots />
        </div>,
    );
    await expect
        .poll(() =>
            Array.from(host.querySelectorAll("svg"), (svg) =>
                svg.getAttribute("viewBox"),
            ),
        )
        .toEqual(Array(3).fill("0 0 400 240"));
    const figures = Array.from(host.querySelectorAll("figure"));

    for (const [index, name] of ["Bars", "Line", "Radar"].entries()) {
        const figure = figures[index] as HTMLElement;
        (plot(name).element() as HTMLElement).focus();
        await userEvent.keyboard("{ArrowLeft}");
        expect(tip(figure)).toBe("Wed0Net");
        expect(table(figure)[3]).toEqual(["Wed", "0"]);
        expect(figure.innerHTML).not.toContain("NaN");
    }
    expect(texts(figures[0] as HTMLElement).slice(-3)).toEqual(["6", "0", "0"]);
});

test.each([
    ["line", LineChart],
    ["area", AreaChart],
    ["radar", RadarChart],
])(
    "the lines of a %s chart have dashes of their own, also in the legend and the tooltip",
    async (_, View) => {
        const { host } = await draw(<View {...orders} />);
        const dashes = (selector: string) =>
            Array.from(host.querySelectorAll(selector), (line) =>
                line.getAttribute("stroke-dasharray"),
            );

        expect(dashes("path[stroke-dasharray]")).toEqual(["", "6 5"]);
        expect(dashes("li line")).toEqual(["", "6 5"]);

        (plot("Orders").element() as HTMLElement).focus();
        await userEvent.keyboard("{ArrowRight}");
        expect(dashes("[role=status] line")).toEqual(["", "6 5"]);
    },
);

test("the frame, the legend and the tooltip take a className and native props", () => {
    mount(
        <>
            <ChartFrame
                label="Own"
                legend={[]}
                columns={["Day", "Visits"]}
                rows={[["Monday", "1"]]}
                className="frame-extra"
                data-kind="frame"
            />
            <ChartLegend
                keys={[{ name: "Web", color: "red" }]}
                className="legend-extra"
            />
            <ChartTooltip
                width={400}
                height={100}
                tip={{
                    x: 10,
                    y: 20,
                    title: "Mon",
                    values: [{ name: "Web", color: "red", value: "3" }],
                }}
                className="tip-extra"
                data-kind="tip"
            />
        </>,
    );

    expect(
        document.querySelector("figure.frame-extra")?.getAttribute("data-kind"),
    ).toBe("frame");
    expect(document.querySelector("ul.legend-extra")?.textContent).toBe("Web");
    expect(document.querySelector("[data-kind=tip]")?.textContent).toBe("Mon3Web");
});

test.each([
    { name: "bar", Chart: BarChart },
    { name: "line", Chart: LineChart },
    { name: "area", Chart: AreaChart },
    { name: "radar", Chart: RadarChart },
])(
    "the marks of a $name chart draw themselves, unless told not to",
    async ({ Chart }) => {
        const props = { ...orders, labels: ["Mon", "Tue", "Wed"] };
        const moving = await draw(<Chart {...props} />);
        expect(
            moving.host.querySelectorAll("svg [class*=animate-chart]").length,
        ).toBeGreaterThan(1);

        const still = await draw(<Chart {...props} animate={false} />);
        expect(
            still.host.querySelector("svg [class*=animate-chart]"),
        ).toBeNull();
    },
);

test("a bar below zero grows away from zero, and the bars start one after another", async () => {
    const { host } = await draw(
        <BarChart
            label="Change"
            labels={["Mon", "Tue", "Wed"]}
            series={[{ name: "Web", values: [4, -4, 2] }]}
        />,
    );
    const bars = paths(host, "[data-slot=bar-chart-bar]");
    expect(bars.map((bar) => bar.style.transformOrigin)).toEqual([
        "",
        expect.stringContaining("top"),
        "",
    ]);
    expect(bars.map((bar) => bar.style.animationDelay)).toEqual([
        "0ms",
        "260ms",
        "520ms",
    ]);
});

test("a dashed line keeps its dashes while it draws itself", async () => {
    const series = [
        { name: "Web", values: [12, 18] },
        { name: "Shop", values: [7, 9] },
    ];
    const { host } = await draw(<LineChart {...orders} series={series} />);
    const dashed = paths(host, "path[mask]");
    expect(dashed.length).toBeGreaterThan(0);
    for (const line of dashed) {
        expect(line.getAttribute("stroke-dasharray")).toBeTruthy();
        const id = line.getAttribute("mask")?.slice(5, -1) ?? "";
        expect(
            document.getElementById(id)?.querySelector("path")?.classList[0],
        ).toBe("animate-chart-draw");
    }
});

test("a chart waits until it is in view, and draws itself once", async () => {
    const { host } = await draw(
        <>
            <div style={{ height: 3000 }} />
            <BarChart {...orders} />
            <div style={{ height: 3000 }} />
        </>,
    );
    const frame = host.querySelector("figure")!;
    const has = (part: "waiting" | "drawn"): boolean =>
        frame.className.includes(chartDrawingClassName(part));
    // The time a wrong start would need.
    await new Promise((resolve) => setTimeout(resolve, 200));
    expect(has("waiting")).toBe(true);

    frame.scrollIntoView({ block: "center" });
    await expect.poll(() => has("waiting")).toBe(false);
    await expect.poll(() => has("drawn"), { timeout: 3000 }).toBe(true);

    window.scrollTo(0, 0);
    await new Promise((resolve) => setTimeout(resolve, 200));
    expect(has("waiting")).toBe(false);
    expect(has("drawn")).toBe(true);
});

test("a chart in the lowest quarter waits, unless the page ends there", async () => {
    const { host } = await draw(
        <>
            <div style={{ height: 3000 }} />
            <BarChart {...orders} />
            <div data-rest="" style={{ height: 3000 }} />
        </>,
    );
    const frame = host.querySelector("figure")!;
    const waits = (): boolean =>
        frame.className.includes(chartDrawingClassName("waiting"));
    window.scrollTo(
        0,
        frame.getBoundingClientRect().top + scrollY - innerHeight * 0.8,
    );
    await new Promise((resolve) => setTimeout(resolve, 500));
    expect(waits()).toBe(true);

    // Less room than would bring it over the line.
    host.querySelector<HTMLElement>("[data-rest]")!.style.display = "none";
    frame.style.height = `${innerHeight * 0.2}px`;
    frame.style.overflow = "hidden";
    window.scrollTo(0, document.documentElement.scrollHeight);
    await expect.poll(waits).toBe(false);
});

test("a chart that does not animate has nothing to wait for", async () => {
    const { host } = await draw(<BarChart {...orders} animate={false} />);

    expect(host.querySelector("figure")!.className).not.toContain("animat");
});

test("a tap shows the numbers until the focus goes, and a scroll does not", async () => {
    const { host } = await draw(<BarChart {...orders} />);
    const box = plot("Orders").element() as HTMLElement;
    const { left, top } = box.getBoundingClientRect();
    const finger = (type: string) => {
        act(() => {
            box.dispatchEvent(
                new PointerEvent(type, {
                    bubbles: true,
                    pointerType: "touch",
                    clientX: left + 300,
                    clientY: top + 100,
                }),
            );
        });
    };
    finger("pointerdown");
    finger("pointerout");
    expect(tip(host)).toBe("Tue18Web9Shop");

    finger("pointercancel");
    expect(tip(host)).toBe("");
});

const mixed = {
    label: "Mixed",
    labels: ["Mon", "Tue"],
    series: [
        { name: "Web", values: [10, -10] },
        { name: "Shop", values: [30, -10] },
        { name: "New", values: [20] },
    ],
};

test("stacked bars stand on each other, with one total on each side of zero", async () => {
    const { host } = await draw(<BarChart {...mixed} stacked showValues />);
    const bars = paths(host, "[data-slot=bar-chart-bar]");
    const boxes = bars.map((bar) => bar.getBBox());

    // One column for each label, in the order Web, Shop, New.
    expect(boxes[2]?.x).toBe(boxes[0]?.x);
    expect(boxes[4]?.x).toBe(boxes[0]?.x);
    // A gap sets a bar apart from the one over it.
    expect((boxes[0]?.y ?? 0) - 1).toBeCloseTo(
        (boxes[2]?.y ?? 0) + (boxes[2]?.height ?? 0),
    );
    expect(
        paths(host, "svg text.fill-foreground").map((n) => n.textContent),
    ).toEqual(["60", "-20"]);
    // The whole stack grows from the line of zero.
    expect(bars[0]?.style.transformBox).toBe("view-box");
    expect(bars[0]?.style.transformOrigin).toMatch(/^0(px)? [\d.]+px/);
});

test("the total of a stack has no digits that adding decimals leaves behind", async () => {
    const { host } = await draw(
        <BarChart
            label="Sales"
            labels={["Mon", "Tue", "Wed"]}
            series={[
                { name: "Web", values: [1.1, 123_456_789_012_345, 120.35] },
                { name: "Shop", values: [2.2, 1, -118.2] },
            ]}
            stacked
            showValues
            formatValue={(value) => `€${value}`}
        />,
    );

    expect(
        paths(host, "svg text.fill-foreground").map((n) => n.textContent),
    ).toEqual(["€3.3", "€123456789012346", "€2.15"]);
});

test("a radar chart fits a box that is narrower than it is high", async () => {
    const { host } = await draw(
        <RadarChart
            label="Skills"
            labels={["A", "B", "C", "D"]}
            series={[{ name: "Team", values: [5, 5, 5, 5] }]}
        />,
        160,
    );
    const shape = paths(host, "path[stroke]")[0] as SVGPathElement;
    // The room for the labels is the same as in a wide box.
    expect(shape.getAttribute("d")).toMatch(/^M0 -52L52 0L/);

    // The pointer and the numbers go by the same places.
    await hover("Skills", 130, 120);
    await expect.poll(() => tip(host)).toBe("B5Team");
    expect(
        host.querySelector<HTMLElement>("[data-slot=chart-tooltip]")?.style
            .left,
    ).toContain("132px");
});

test("percent stacks fill the axis, also sideways", async () => {
    const { host } = await draw(
        <BarChart {...mixed} stacked="percent" orientation="horizontal" />,
    );

    expect(texts(host)).toContain("100%");
    expect(texts(host)).toContain("-100%");
    const bar = paths(host, "[data-slot=bar-chart-bar]")[0];
    expect(bar?.style.transformOrigin).toMatch(/^[\d.]+px 0/);
});

test("a percent area chart has a percent axis and stronger washes", async () => {
    const { host } = await draw(<AreaChart {...orders} stacked="percent" />);

    expect(texts(host)).toContain("100%");
    expect(
        Array.from(host.querySelectorAll("stop"), (stop) =>
            stop.getAttribute("stop-opacity"),
        ),
    ).toEqual(["0.5", "0.25", "0.5", "0.25"]);
});

test("a chart with no columns says it has no data", () => {
    const { host } = mount(<Chart label="Empty" columns={[]} rows={[]} />);

    expect(host.querySelector("figure p")?.textContent).toBe("No data");
});

test("the frame gives its figure to a ref", () => {
    const ref = createRef<HTMLElement>();
    mount(
        <ChartFrame label="Own" legend={[]} columns={[]} rows={[]} ref={ref} />,
    );

    expect(ref.current?.tagName).toBe("FIGURE");
});

test("a chart that is hidden at first draws itself once it is shown", async () => {
    const { host } = mount(
        <div style={{ width: 400, display: "none" }}>
            <BarChart {...orders} />
        </div>,
    );
    const frame = host.querySelector("figure")!;
    const waits = (): boolean =>
        frame.className.includes(chartDrawingClassName("waiting"));
    expect(waits()).toBe(true);

    (host.firstElementChild as HTMLElement).style.display = "block";
    await expect.poll(waits, { timeout: 3000 }).toBe(false);
});

test("a chart fixed low on the screen draws, as no scroll of the page moves it", async () => {
    const { host } = mount(
        <>
            <div style={{ height: 3000 }} />
            <div style={{ position: "fixed", bottom: 0, left: 0, width: 400 }}>
                <BarChart
                    label="Orders"
                    labels={["Mon"]}
                    series={[{ name: "Web", values: [1] }]}
                    height={60}
                />
            </div>
        </>,
    );
    const frame = host.querySelector("figure")!;

    await expect
        .poll(
            () => frame.className.includes(chartDrawingClassName("waiting")),
            { timeout: 3000 },
        )
        .toBe(false);
});

test("labels that are alike stay apart when they change", async () => {
    const chart = (labels: readonly string[]) => (
        <div style={{ width: 400 }}>
            <BarChart
                label="Week"
                labels={labels}
                series={[
                    {
                        name: "Web",
                        values: labels.map((_, index) => index + 1),
                    },
                ]}
            />
        </div>
    );
    const { host, redraw } = mount(chart([..."MTWTFSS"]));
    await expect.poll(() => viewBox(host)).toBe("0 0 400 240");

    redraw(chart([..."TWT"]));

    expect(table(host).slice(1)).toEqual([
        ["T", "1"],
        ["W", "2"],
        ["T", "3"],
    ]);
});

test.each([
    { Drawn: LineChart, slot: "chart-line" },
    { Drawn: AreaChart, slot: "chart-area" },
    { Drawn: RadarChart, slot: "radar-chart-line" },
])(
    "series that are alike stay apart when they change ($slot)",
    async ({ Drawn, slot }) => {
        const chart = (names: readonly string[]) => (
            <div style={{ width: 400 }}>
                <Drawn
                    label="Visits"
                    labels={["Mon", "Tue", "Wed"]}
                    series={names.map((name) => ({ name, values: [1, 2, 3] }))}
                />
            </div>
        );
        const { host, redraw } = mount(chart(["Web", "Web"]));
        await expect.poll(() => viewBox(host)).toBe("0 0 400 240");
        expect(paths(host, `[data-slot=${slot}]`)).toHaveLength(2);

        redraw(chart(["Shop"]));

        expect(paths(host, `[data-slot=${slot}]`)).toHaveLength(1);
    },
);

test.each([
    { name: "BarChart", Drawn: BarChart },
    { name: "LineChart", Drawn: LineChart },
    { name: "AreaChart", Drawn: AreaChart },
    { name: "RadarChart", Drawn: RadarChart },
])("a $name with labels and no series says it has no data", ({ Drawn }) => {
    const { host } = mount(
        <Drawn label="Visits" labels={["Mon", "Tue", "Wed"]} series={[]} />,
    );

    expect(host.querySelector("figure p")?.textContent).toBe("No data");
    expect(host.querySelector("[role=group]")).toBeNull();
    expect(host.querySelector("table")).toBeNull();
});

test("Escape hides the numbers, and the Dialog around the chart stays", async () => {
    const { host } = await draw(<BarChart {...orders} />);
    const outside = vi.fn();
    document.addEventListener("keydown", outside);
    await hover("Orders", 300, 100);
    await expect.poll(() => tip(host)).toBe("Tue18Web9Shop");

    await userEvent.keyboard("{Escape}");
    await expect.poll(() => tip(host)).toBe("");
    expect(outside).not.toHaveBeenCalled();

    // With nothing left to hide, the key is of the layer again.
    await userEvent.keyboard("{Escape}");
    expect(outside).toHaveBeenCalledOnce();
    document.removeEventListener("keydown", outside);
});

test.each([
    { name: "bar", Chart: BarChart, dir: "ltr" },
    { name: "line", Chart: LineChart, dir: "ltr" },
    { name: "area", Chart: AreaChart, dir: "rtl" },
    { name: "radar", Chart: RadarChart, dir: "rtl" },
])(
    "the tooltip of a $name chart stays inside it, at the first and the last place",
    async ({ Chart, dir }) => {
        const names = [
            "Docs",
            "Search engines",
            "Visitors who came back this week",
        ];
        for (const width of [343, 200]) {
            for (const name of names) {
                const { host } = await draw(
                    <div dir={dir}>
                        <Chart
                            label={`${name} ${String(width)}`}
                            labels={["M", "T", "W", "T", "F", "S", "S"]}
                            series={[{ name, values: [1, 2, 3, 4, 5, 6, 7] }]}
                        />
                    </div>,
                    width,
                );
                const box = host.querySelector("[data-slot=chart-plot]") as HTMLElement;
                box.focus();
                for (const key of ["Home", "End"]) {
                    await userEvent.keyboard(`{${key}}`);
                    await stylePage();
                    const tooltip = host.querySelector("[data-slot=chart-tooltip]") as HTMLElement;
                    for (const move of tooltip.getAnimations()) move.finish();
                    const plotted = box.getBoundingClientRect();
                    const place = tooltip.getBoundingClientRect();
                    expect(place.left).toBeGreaterThanOrEqual(
                        plotted.left - 0.5,
                    );
                    expect(place.right).toBeLessThanOrEqual(
                        plotted.right + 0.5,
                    );
                }
            }
        }
    },
);

test("the labels of a radar chart stay inside it on a phone", async () => {
    const width = 319;
    const { host } = await draw(
        <RadarChart
            label="Scores"
            labels={[
                "Price",
                "Customer support",
                "Ease of use",
                "Documentation",
                "Security",
            ]}
            series={[{ name: "Ours", values: [4, 5, 3, 4, 2] }]}
        />,
        width,
    );
    await stylePage();
    const plotted = host.querySelector("svg")!.getBoundingClientRect();

    for (const label of host.querySelectorAll("svg text")) {
        const place = label.getBoundingClientRect();
        expect(place.left).toBeGreaterThanOrEqual(plotted.left);
        expect(place.right).toBeLessThanOrEqual(plotted.right);
    }
});

test("very long labels leave a radar chart a web of 24 pixels", async () => {
    const { host } = await draw(
        <RadarChart
            label="Scores"
            labels={["A", "A very long label ".repeat(4), "C"]}
            series={[{ name: "Ours", values: [10, 10, 10] }]}
        />,
    );

    expect(
        paths(host, "[data-slot=radar-chart-line]")[0]?.getAttribute("d"),
    ).toMatch(/^M0 -24L/);
});

/** Gives the box of each label under a chart, from the left of the drawing. */
function labelBoxes(host: HTMLElement, labels: readonly string[]) {
    const plotted = host.querySelector("svg")!.getBoundingClientRect();

    return Array.from(host.querySelectorAll("svg text"))
        .filter((node) => labels.includes(node.textContent))
        .map((node) => {
            const box = node.getBoundingClientRect();

            return {
                text: node.textContent,
                left: box.left - plotted.left,
                right: box.right - plotted.left,
                end: plotted.width,
            };
        });
}

test.each([
    { name: "line", Drawn: LineChart, dir: "ltr" },
    { name: "area", Drawn: AreaChart, dir: "rtl" },
    { name: "bar", Drawn: BarChart, dir: "ltr" },
])(
    "the labels under a $name chart stay inside it and never touch ($dir)",
    async ({ Drawn, dir }) => {
        const months = [
            "September 2026",
            "October 2026",
            "November 2026",
            "December 2026",
            "January 2027",
            "February 2027",
            "March 2027",
        ];
        for (const width of [343, 260, 180]) {
            for (let count = 1; count <= months.length; count++) {
                const labels = months.slice(0, count);
                const { host } = await draw(
                    <div dir={dir}>
                        <Drawn
                            label={`Visits ${String(width)} ${String(count)}`}
                            labels={labels}
                            series={[{ name: "Web", values: [1, 2, 3] }]}
                        />
                    </div>,
                    width,
                );
                await stylePage();

                const boxes = labelBoxes(host, labels);
                expect(boxes[0]?.text).toBe("September 2026");
                for (const [index, { left, right, end }] of boxes.entries()) {
                    expect(left).toBeGreaterThanOrEqual(-1);
                    expect(right).toBeLessThanOrEqual(end + 1);
                    expect(left).toBeGreaterThan(boxes[index - 1]?.right ?? -2);
                }
            }
        }
    },
);

test("a label that is too wide for its place starts or ends at the edge of the chart, and the others are under their point", async () => {
    const labels = ["September 2026", "Oct", "November 2026"];
    const { host } = await draw(
        <LineChart
            label="Visits"
            labels={labels}
            series={[{ name: "Web", values: [1, 2, 3] }]}
            showDots
        />,
        343,
    );
    await stylePage();
    const shown = labelBoxes(host, labels);

    expect(shown.map(({ text }) => text)).toEqual(labels);
    // A box of text is up to a pixel wider than its letters.
    expect(Math.abs(shown[0]?.left ?? 9)).toBeLessThanOrEqual(1);
    expect(Math.abs((shown[2]?.right ?? 9) - 343)).toBeLessThanOrEqual(1);

    const short = ["Mon", "Tue", "Wed"];
    const { host: plain } = await draw(
        <LineChart
            label="Days"
            labels={short}
            series={[{ name: "Web", values: [1, 2, 3] }]}
            showDots
        />,
        343,
    );
    const dots = paths(plain, "[data-slot=chart-dot]").map((dot) =>
        Number(dot.getAttribute("cx")),
    );
    for (const [index, { left, right }] of labelBoxes(plain, short).entries()) {
        expect(
            Math.abs((left + right) / 2 - (dots[index] as number)),
        ).toBeLessThanOrEqual(1);
    }
});
