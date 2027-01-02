import { expect, test } from "vitest";
import { draw, host } from "../../../../tests/core/draw.js";
import {
    calendarCellClassName,
    type CalendarDayPlaceType,
} from "../calendar-definition.js";

/** Draws one week, and tells which sides of each cell are round. */
function sidesOf(...week: (CalendarDayPlaceType | null)[]): string[] {
    const cells = week.map((place) =>
        place === null
            ? "<td></td>"
            : `<td class="${calendarCellClassName(place)}">1</td>`,
    );
    draw(`<table><tbody><tr>${cells.join("")}</tr></tbody></table>`);

    return [...host.querySelectorAll("td")].map((cell) => {
        const { borderTopLeftRadius: left, borderTopRightRadius: right } =
            getComputedStyle(cell);

        return `${left === "0px" ? "" : "left"}${right === "0px" ? "" : "right"}`;
    });
}

test("a range is round where it starts and ends, and at the ends of each row", () => {
    expect(sidesOf("none", "start", "middle", "middle")).toEqual([
        "",
        "left",
        "",
        "right",
    ]);
    expect(sidesOf("middle", "middle", "end", "none")).toEqual([
        "left",
        "",
        "right",
        "",
    ]);
    // A day alone in its row is round on both sides.
    expect(sidesOf("none", "none", "start")).toEqual(["", "", "leftright"]);
    expect(sidesOf("end", "none", "none")).toEqual(["leftright", "", ""]);
});

test("a range is round where the month starts and ends", () => {
    expect(sidesOf(null, null, "middle", "middle")).toEqual([
        "",
        "",
        "left",
        "right",
    ]);
    expect(sidesOf("middle", "middle", null, null)).toEqual([
        "left",
        "right",
        "",
        "",
    ]);
});
