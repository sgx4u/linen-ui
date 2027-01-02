import { expect, test } from "vitest";
import { mount } from "../../../../tests/mount.js";
import { CalendarHeatmapModule } from "../calendar-heatmap-module.js";
import { HeatmapModule } from "../heatmap-module.js";
import { SparklineModule } from "../sparkline-module.js";

const empty = "No data";

test("a cell with no number in it is an empty cell", () => {
    const { host } = mount(
        <HeatmapModule
            label="Edits"
            columns={["", "Mon", "Tue", "Wed"]}
            rows={["Morning", "3", "none", "1,200", "Evening", "0", ""]}
            showValues
        />,
    );
    const cells = [...host.querySelectorAll<HTMLElement>("[data-row]")];

    expect(
        [...host.querySelectorAll("th[scope]")].map((head) => head.textContent),
    ).toEqual(["Mon", "Tue", "Wed", "Morning", "Evening"]);
    // The row that is cut short has an empty cell at its end too.
    expect(cells.map((cell) => cell.textContent)).toEqual([
        "3",
        empty,
        "1,200",
        "0",
        empty,
        empty,
    ]);
});

test("a day with no number, or with none in the list, has 0", () => {
    const { host } = mount(
        <CalendarHeatmapModule
            label="Edits"
            dates={["2027-01-04", "2027-01-05", "2027-01-06"]}
            values={["3", "none"]}
        />,
    );
    const names = [...host.querySelectorAll("[data-row]")].map((cell) =>
        cell.textContent.trim(),
    );

    expect(names).toEqual([
        "Jan 4, 2027: 3",
        "Jan 5, 2027: 0",
        "Jan 6, 2027: 0",
    ]);
});

test("a Sparkline leaves out words with no number", () => {
    const { host } = mount(
        <SparklineModule
            label="Edits"
            kind="bar"
            values={["4", "none", "1,200"]}
        />,
    );

    expect(host.querySelectorAll("rect")).toHaveLength(2);
});

test("with no columns yet, it says there is nothing to draw", () => {
    const { host } = mount(
        <HeatmapModule
            label="Edits"
            columns={[]}
            rows={["Morning", "Evening"]}
        />,
    );

    // It draws the words for no numbers, and does not loop on rows of nothing.
    expect(host.querySelector("[data-slot=heatmap-empty]")?.textContent).toBe("No data");
});
