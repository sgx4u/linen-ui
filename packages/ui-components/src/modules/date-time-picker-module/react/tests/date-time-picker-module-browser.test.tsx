import { expect, onTestFinished, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import { DatePickerModule } from "../date-picker-module.js";
import { DateRangePickerModule } from "../date-range-picker-module.js";
import { DateTimePickerModule } from "../date-time-picker-module.js";

/** Opens the picker with this name. */
async function open(name: string): Promise<void> {
    await userEvent.click(page.getByRole("combobox", { name }));
}

test.each([
    ["DatePickerModule", DatePickerModule],
    ["DateRangePickerModule", DateRangePickerModule],
])("%s passes the Props of its Parts on", async (_, Picker) => {
    mount(
        <Picker
            aria-label="Day"
            triggerProps={{ className: "own-button" }}
            contentProps={{ className: "own-layer" }}
            calendarProps={{ label: "Own calendar" }}
        />,
    );
    const button = page.getByRole("combobox", { name: "Day" });
    expect(button.element().classList).toContain("own-button");
    await open("Day");

    await expect.element(page.getByRole("dialog")).toHaveClass("own-layer");
    await expect
        .element(page.getByRole("group", { name: "Own calendar" }))
        .toBeVisible();
});

test("a DateTimePickerModule passes on those of the time and of Done too", async () => {
    mount(
        <DateTimePickerModule
            aria-label="Start"
            triggerProps={{ className: "own-button" }}
            contentProps={{ className: "own-layer" }}
            calendarProps={{ label: "Own calendar" }}
            timeProps={{ className: "own-time" }}
            closeProps={{ label: "Fertig" }}
        />,
    );
    await open("Start");

    await expect.element(page.getByRole("dialog")).toHaveClass("own-layer");
    expect(document.querySelector(".own-time [role=listbox]")).not.toBeNull();
    await userEvent.click(page.getByRole("button", { name: "Fertig" }));
    await expect.poll(() => document.querySelector("[role=dialog]")).toBeNull();
});

test("an empty DateTimePickerModule opens its columns at the first time of the first day", async () => {
    const onValueChange = vi.fn();
    mount(
        <DateTimePickerModule
            aria-label="Start"
            min="2999-01-05T18:00"
            onValueChange={onValueChange}
        />,
    );
    await open("Start");
    await stylePage();
    const hours = page
        .getByRole("listbox", { name: "Hour" })
        .element() as HTMLElement;
    const first = hours.querySelectorAll<HTMLElement>("[role=option]")[18];
    /** How far the first hour is from the middle of its column. */
    const away = (): number => {
        const box = hours.getBoundingClientRect();
        const row = (first as HTMLElement).getBoundingClientRect();

        return Math.abs(box.top + box.height / 2 - row.top - row.height / 2);
    };

    await expect.poll(away).toBeLessThan(2);
    expect(hours.querySelector("[aria-selected=true]")).toBeNull();
    expect(onValueChange).not.toHaveBeenCalled();
});

test("a time chosen first goes on the day of the press, also in a page left open past midnight", async () => {
    vi.useFakeTimers({
        toFake: ["Date"],
        now: new Date(2027, 0, 1, 23, 50),
    });
    onTestFinished(() => {
        vi.useRealTimers();
    });
    const onValueChange = vi.fn();
    mount(
        <DateTimePickerModule
            aria-label="Start"
            onValueChange={onValueChange}
        />,
    );
    vi.setSystemTime(new Date(2027, 0, 2, 9));
    await open("Start");
    await userEvent.click(
        page.getByRole("option", { name: "10", exact: true }).first(),
    );

    expect(onValueChange).toHaveBeenLastCalledWith("2027-01-02T10:00");
});
