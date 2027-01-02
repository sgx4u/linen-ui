import { expect, test } from "vitest";
import { mount } from "../../../../tests/mount.js";
import { FieldModule } from "../../../field-module/react/field-module.js";
import { CalendarModule } from "../calendar-module.js";
import { RangeCalendarModule } from "../range-calendar-module.js";

test("the Props of the Parts reach them, in every month", () => {
    const { host } = mount(
        <CalendarModule
            label="Day"
            defaultValue="2026-12-26"
            months={2}
            monthSelectProps={{ disabled: true }}
            yearSelectProps={{ "aria-label": "Which year" }}
            gridProps={{ className: "own-grid" }}
        />,
    );

    expect(host.querySelectorAll("[aria-label=Month]:disabled")).toHaveLength(
        2,
    );
    expect(host.querySelectorAll("[aria-label='Which year']")).toHaveLength(2);
    expect(host.querySelectorAll("table.own-grid")).toHaveLength(2);
});

test("a RangeCalendarModule passes them on too", () => {
    const { host } = mount(
        <RangeCalendarModule
            label="Stay"
            gridProps={{ className: "own-grid" }}
        />,
    );

    expect(host.querySelectorAll("table.own-grid")).toHaveLength(1);
});

test.each([
    ["CalendarModule", <CalendarModule label="Day" />],
    ["RangeCalendarModule", <RangeCalendarModule label="Stay" />],
])("the state a Field gives a %s says that it is wrong", (_, control) => {
    const { host, redraw } = mount(
        <FieldModule label="When" error="Choose a day">
            {control}
        </FieldModule>,
    );
    const group = host.querySelector("[role=group]");
    expect(group?.hasAttribute("state")).toBe(false);
    expect(group?.getAttribute("aria-invalid")).toBe("true");

    redraw(<FieldModule label="When">{control}</FieldModule>);
    expect(group?.hasAttribute("aria-invalid")).toBe(false);
});
