import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { conformanceOf } from "linen-ui";
import { dateTimePickerDefinition } from "../../core/date-time-picker-definition.js";
import { mount } from "../../../../tests/mount.js";
import { DatePickerModule } from "../../../../modules/date-time-picker-module/react/date-picker-module.js";
import { DateRangePickerModule } from "../../../../modules/date-time-picker-module/react/date-range-picker-module.js";
import { DateTimePickerModule } from "../../../../modules/date-time-picker-module/react/date-time-picker-module.js";
import { renderToString } from "react-dom/server";
import {
    DatePickerCalendar,
    DatePickerClose,
    DatePickerContent,
    DatePickerTime,
    DatePickerTrigger,
} from "../date-time-picker-parts.js";
import { DatePicker } from "../date-picker.js";
import { DateTimePicker } from "../date-time-picker.js";
import { CalendarGrid } from "../../../calendar/react/calendar-grid-parts.js";

/** The button of a day. */
function dayOf(day: string): HTMLElement {
    return document.querySelector(`[data-day='${day}']`) as HTMLElement;
}

/** An option of a column of the time. */
function option(name: string, text: string): HTMLElement {
    const column = page.getByRole("listbox", { name }).element();

    return [...column.querySelectorAll<HTMLElement>("[role=option]")].find(
        (one) => one.textContent === text,
    ) as HTMLElement;
}

/** The layer that is open, or `null`. */
function layer(): Element | null {
    return document.querySelector("[role=dialog]");
}

/** What the form of the page sends under a name. */
function sent(name: string): FormDataEntryValue[] {
    return new FormData(
        document.querySelector("form") as HTMLFormElement,
    ).getAll(name);
}

test("a day opens with focus, and choosing one closes the layer", async () => {
    const onValueChange = vi.fn();
    mount(
        <form>
            <DatePickerModule
                aria-label="Birthday"
                name="birthday"
                defaultValue="2026-12-26"
                onValueChange={onValueChange}
            />
        </form>,
    );

    expect(sent("birthday")).toEqual(["2026-12-26"]);
    await userEvent.click(page.getByRole("combobox", { name: "Birthday" }));
    await expect.poll(() => document.activeElement).toBe(dayOf("2026-12-26"));
    await userEvent.keyboard("{ArrowLeft}{Enter}");

    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("2026-12-25");
    await expect.poll(layer).toBeNull();
    expect(sent("birthday")).toEqual(["2026-12-25"]);
    await expect
        .element(page.getByRole("combobox", { name: "Birthday" }))
        .toHaveFocus();
});

test("an empty DatePicker shows its placeholder and passes its limits on", async () => {
    mount(
        <form>
            <DatePickerModule
                name="day"
                min="9000-01-10"
                isDayDisabled={(day) => day === "9000-01-12"}
                weekStart={1}
                months={2}
                locale="en-GB"
            />
        </form>,
    );

    await userEvent.click(page.getByRole("combobox", { name: "Choose a day" }));

    await expect
        .element(page.getByRole("dialog", { name: "Choose a day" }))
        .toBeVisible();
    expect(dayOf("9000-01-09").getAttribute("aria-disabled")).toBe("true");
    expect(dayOf("9000-01-12").getAttribute("aria-disabled")).toBe("true");
    expect(document.querySelectorAll("[role=grid]")).toHaveLength(2);
    expect(sent("day")).toEqual([]);
});

test("the second day of a range closes the layer, and the form gets both", async () => {
    const onValueChange = vi.fn();
    mount(
        <form>
            <DateRangePickerModule
                aria-label="Stay"
                name="stay"
                defaultValue={["2026-12-24", "2026-12-26"]}
                onValueChange={onValueChange}
            />
        </form>,
    );

    await userEvent.click(page.getByRole("combobox", { name: "Stay" }));
    await userEvent.click(dayOf("2026-12-10"));
    expect(onValueChange).not.toHaveBeenCalled();
    await userEvent.click(dayOf("2026-12-08"));

    expect(onValueChange).toHaveBeenCalledExactlyOnceWith([
        "2026-12-08",
        "2026-12-10",
    ]);
    await expect.poll(layer).toBeNull();
    expect(sent("stay")).toEqual(["2026-12-08", "2026-12-10"]);
});

test("a range of the parent may be empty", async () => {
    mount(<DateRangePickerModule value={null} />);

    await userEvent.click(
        page.getByRole("combobox", { name: "Choose the days" }),
    );

    await expect
        .element(page.getByRole("dialog", { name: "Choose the days" }))
        .toBeVisible();
    expect(document.querySelector("[aria-selected=true]")).toBeNull();
});

test("a day is at midnight until a time is chosen, and Done closes", async () => {
    const onValueChange = vi.fn();
    const { host } = mount(
        <form>
            <DateTimePickerModule
                aria-label="Start"
                name="start"
                defaultValue="2026-12-26T14:30"
                onValueChange={onValueChange}
            />
        </form>,
    );

    await userEvent.click(page.getByRole("combobox", { name: "Start" }));
    await userEvent.click(dayOf("2026-12-24"));
    expect(onValueChange).toHaveBeenLastCalledWith("2026-12-24T14:30");
    await userEvent.click(option("Hour", "00"));
    await userEvent.click(option("Minute", "00"));
    expect(sent("start")).toEqual(["2026-12-24T00:00"]);
    expect(host.querySelector("button")?.textContent).toMatch(/00:00$/);
    expect(conformanceOf(dateTimePickerDefinition).run({ root: host })).toEqual(
        [],
    );

    await userEvent.click(page.getByRole("button", { name: "Done" }));
    await expect.poll(layer).toBeNull();
});

test("a day or a time chosen first stays between min and max", async () => {
    const onValueChange = vi.fn();
    const { redraw } = mount(
        <DateTimePickerModule
            min="9000-01-10T09:30"
            max="9000-01-20T17:00"
            onValueChange={onValueChange}
        />,
    );

    await userEvent.click(
        page.getByRole("combobox", { name: "Choose a day and a time" }),
    );
    // With no day chosen, a time is on the first day that can be chosen.
    await userEvent.click(option("Hour", "12"));
    expect(onValueChange).toHaveBeenLastCalledWith("9000-01-10T12:00");
    await userEvent.click(dayOf("9000-01-20"));
    expect(onValueChange).toHaveBeenLastCalledWith("9000-01-20T12:00");
    expect(option("Hour", "18").getAttribute("aria-disabled")).toBe("true");

    redraw(
        <DateTimePickerModule
            value=""
            min="9000-01-10T09:30"
            max="9000-01-20T17:00"
            onValueChange={onValueChange}
        />,
    );
    await userEvent.click(dayOf("9000-01-10"));
    expect(onValueChange).toHaveBeenLastCalledWith("9000-01-10T09:30");

    redraw(
        <DateTimePickerModule
            value="9000-01-11T23:00"
            max="9000-01-20T17:00"
            onValueChange={onValueChange}
        />,
    );
    await userEvent.click(dayOf("9000-01-20"));
    expect(onValueChange).toHaveBeenLastCalledWith("9000-01-20T17:00");
});

test("seconds and a day of twelve hours are written in words, and disabled leaves the form out", () => {
    const { host } = mount(
        <form>
            <DateTimePickerModule
                name="start"
                value="2026-12-26T14:30:05"
                seconds
                hour12
                disabled
            />
        </form>,
    );

    expect(host.querySelector("button")?.textContent).toMatch(/2:30:05\sPM$/);
    expect(sent("start")).toEqual([]);
});

test("a time chosen first skips the days that are refused", async () => {
    const onValueChange = vi.fn();
    mount(
        <DateTimePickerModule
            min="9000-01-10T00:00"
            isDayDisabled={(day) => day < "9000-01-13"}
            onValueChange={onValueChange}
        />,
    );

    await userEvent.click(
        page.getByRole("combobox", { name: "Choose a day and a time" }),
    );
    await userEvent.click(option("Hour", "12"));

    expect(onValueChange).toHaveBeenLastCalledWith("9000-01-13T12:00");
});

test.each([
    ["1000-01-31T18:00", "1000-01-29T09:00"],
    ["1000-01-28T18:00", "1000-01-28T09:00"],
])(
    "a time chosen first is on the last day allowed before %s",
    async (max, chosen) => {
        const onValueChange = vi.fn();
        mount(
            <DateTimePickerModule
                max={max}
                isDayDisabled={(day) => day > "1000-01-29"}
                onValueChange={onValueChange}
            />,
        );

        await userEvent.click(
            page.getByRole("combobox", { name: "Choose a day and a time" }),
        );
        await userEvent.click(option("Hour", "09"));

        expect(onValueChange).toHaveBeenLastCalledWith(chosen);
    },
);

test("a time chosen first asks for nothing when every day is refused", async () => {
    const onValueChange = vi.fn();
    mount(
        <DateTimePickerModule
            isDayDisabled={() => true}
            onValueChange={onValueChange}
        />,
    );

    await userEvent.click(
        page.getByRole("combobox", { name: "Choose a day and a time" }),
    );
    await userEvent.click(option("Hour", "09"));

    expect(onValueChange).not.toHaveBeenCalled();
});

test("a picker that is disabled while it is open closes, and stays closed", async () => {
    const picker = (disabled: boolean) => (
        <DatePickerModule
            aria-label="Due"
            defaultValue="2026-12-26"
            disabled={disabled}
        />
    );
    const { redraw } = mount(picker(false));
    await userEvent.click(page.getByRole("combobox", { name: "Due" }));
    await expect.poll(layer).not.toBeNull();

    redraw(picker(true));
    await expect.poll(layer).toBeNull();
    redraw(picker(false));
    await expect
        .element(page.getByRole("combobox", { name: "Due" }))
        .toHaveAttribute("aria-expanded", "false");
});

test("the Parts composed by hand choose a day, and take classes and Props", async () => {
    const onClick = vi.fn();
    const onValueChange = vi.fn();
    mount(
        <DatePicker
            aria-label="Due"
            defaultValue="2026-12-26"
            onValueChange={onValueChange}
        >
            <DatePickerTrigger className="w-64" data-testid="trigger" />
            <DatePickerContent data-testid="layer">
                <DatePickerCalendar
                    label="Days only"
                    className="p-1"
                    data-testid="calendar"
                >
                    <CalendarGrid />
                </DatePickerCalendar>
                <DatePickerClose onClick={onClick}>Never mind</DatePickerClose>
            </DatePickerContent>
        </DatePicker>,
    );
    const trigger = page.getByTestId("trigger");
    expect(trigger.element().className).toContain("w-64");

    await userEvent.click(trigger);
    await expect
        .element(page.getByRole("group", { name: "Days only" }))
        .toBeVisible();
    expect(page.getByTestId("calendar").element().className).toContain("p-1");
    await userEvent.click(page.getByRole("button", { name: "Never mind" }));
    expect(onClick).toHaveBeenCalledOnce();
    await expect.poll(layer).toBeNull();

    await userEvent.click(trigger);
    await userEvent.click(dayOf("2026-12-24"));
    expect(onValueChange).toHaveBeenLastCalledWith("2026-12-24");
});

test("the time needs a DateTimePicker, and every Part its root", async () => {
    mount(
        <DateTimePicker>
            <DatePickerTrigger />
            <DatePickerContent>
                <DatePickerTime className="gap-4" data-testid="time" />
                <DatePickerClose />
            </DatePickerContent>
        </DateTimePicker>,
    );
    await userEvent.click(
        page.getByRole("combobox", { name: "Choose a day and a time" }),
    );
    expect(page.getByTestId("time").element().className).toContain("gap-4");
    await userEvent.click(page.getByRole("button", { name: "Done" }));
    await expect.poll(layer).toBeNull();

    expect(() =>
        renderToString(
            <DatePicker>
                <DatePickerTime />
            </DatePicker>,
        ),
    ).toThrow("DatePickerTime must be inside a DateTimePicker.");
    expect(() => renderToString(<DatePickerTrigger />)).toThrow("DatePickerTrigger must be inside a DatePicker.");
});

test.each([
    [undefined, 50],
    ["start", 0],
    ["end", 100],
] as const)(
    "the calendar lines up with its button: %s",
    async (align, left) => {
        mount(
            <DatePicker aria-label="Day">
                <DatePickerTrigger style={{ width: 300, marginLeft: 40 }} />
                <DatePickerContent
                    align={align}
                    style={{ width: 200, boxSizing: "border-box", margin: 0 }}
                >
                    <DatePickerCalendar />
                </DatePickerContent>
            </DatePicker>,
        );
        const button = page.getByRole("combobox", { name: "Day" });
        await userEvent.click(button);

        await expect
            .poll(() =>
                Math.round(
                    (layer()?.getBoundingClientRect().left ?? 0) -
                        button.element().getBoundingClientRect().left,
                ),
            )
            .toBe(left);
    },
);

/** What the field to type in says the words stand for. */
function read(): string | null | undefined {
    return document.querySelector("[data-slot=date-picker-typed-day]")
        ?.textContent;
}

/** Opens the picker with a name and types a day in words. */
async function typeDay(name: string, words: string): Promise<void> {
    await userEvent.click(page.getByRole("combobox", { name }));
    await userEvent.fill(
        page.getByRole("textbox", { name: "Type a day" }),
        words,
    );
}

test("a typed day or range is read, and Enter chooses it", async () => {
    const onDay = vi.fn();
    const onRange = vi.fn();
    mount(
        <>
            <DatePickerModule aria-label="Due" typed onValueChange={onDay} />
            <DateRangePickerModule
                aria-label="Stay"
                typed
                onValueChange={onRange}
            />
        </>,
    );

    await typeDay("Due", "Dec 24 9000");
    await expect.poll(read).toContain("December 24, 9000");
    await userEvent.keyboard("{Enter}");
    expect(onDay).toHaveBeenCalledExactlyOnceWith("9000-12-24");
    await expect.poll(layer).toBeNull();

    await typeDay("Stay", "Dec 24 9000");
    await expect.poll(read).toContain("Dec 24, 9000");
    await userEvent.keyboard("{Enter}");
    expect(onRange).toHaveBeenCalledExactlyOnceWith([
        "9000-12-24",
        "9000-12-24",
    ]);
});

test("words that are no day say so, and Enter keeps the layer open", async () => {
    const onDay = vi.fn();
    mount(
        <>
            <DatePickerModule aria-label="Due" typed onValueChange={onDay} />
            <DateRangePickerModule aria-label="Stay" typed />
        </>,
    );

    for (const name of ["Due", "Stay"]) {
        await typeDay(name, "no such day");
        await expect.poll(read).toContain("No day found");
        await userEvent.keyboard("{Enter}");
        expect(layer()).not.toBeNull();
        await userEvent.keyboard("{Escape}");
        await expect.poll(layer).toBeNull();
    }
    expect(onDay).not.toHaveBeenCalled();
});

test("a typed time is chosen, and a day with none keeps the chosen time", async () => {
    const onValueChange = vi.fn();
    mount(
        <DateTimePickerModule
            aria-label="Start"
            typed
            onValueChange={onValueChange}
        />,
    );

    await typeDay("Start", "Dec 24 9000");
    await userEvent.keyboard("{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith("9000-12-24T00:00");

    await typeDay("Start", "Dec 25 9000 at 5pm");
    await userEvent.keyboard("{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith("9000-12-25T17:00");

    await typeDay("Start", "Dec 26 9000");
    await userEvent.keyboard("{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith("9000-12-26T17:00");

    await typeDay("Start", "Dec 27 9000 at 12am");
    await userEvent.keyboard("{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith("9000-12-27T00:00");

    await typeDay("Start", "no such day");
    await expect.poll(read).toContain("No day found");
});

test("with a finger the layer opens on the days, not on the field to type in", async () => {
    const match = window.matchMedia.bind(window);
    const spy = vi
        .spyOn(window, "matchMedia")
        .mockImplementation((query) =>
            match(query === "(pointer: fine)" ? "not all" : query),
        );
    mount(
        <DatePickerModule aria-label="Due" defaultValue="2026-12-26" typed />,
    );

    await userEvent.click(page.getByRole("combobox", { name: "Due" }));
    await expect.poll(() => document.activeElement).toBe(dayOf("2026-12-26"));
    spy.mockRestore();
});

test("the chosen day closes the layer again, with no new value", async () => {
    const onValueChange = vi.fn();
    mount(
        <DatePickerModule
            label="Birthday"
            defaultValue="2026-12-26"
            onValueChange={onValueChange}
        />,
    );
    await userEvent.click(page.getByRole("combobox", { name: "Birthday" }));
    await userEvent.click(dayOf("2026-12-26"));

    await expect.poll(layer).toBeNull();
    expect(onValueChange).not.toHaveBeenCalled();
});

test("the button Clear takes away a day, a range and a moment", async () => {
    const onDay = vi.fn();
    const onRange = vi.fn();
    const onMoment = vi.fn();
    mount(
        <form>
            <DatePickerModule
                clearable
                name="day"
                aria-label="Day"
                defaultValue="2026-12-26"
                onValueChange={onDay}
            />
            <DateRangePickerModule
                clearable
                name="range"
                aria-label="Range"
                defaultValue={["2026-12-24", "2026-12-26"]}
                onValueChange={onRange}
            />
            <DateTimePickerModule
                clearable
                name="moment"
                aria-label="Moment"
                defaultValue="2026-12-26T09:00"
                onValueChange={onMoment}
            />
        </form>,
    );
    const clear = page.getByRole("button", { name: "Clear" });

    for (const [name, heard, none] of [
        ["Day", onDay, ""],
        ["Range", onRange, null],
        ["Moment", onMoment, ""],
    ] as const) {
        await userEvent.click(page.getByRole("combobox", { name }));
        await userEvent.click(clear);
        expect(heard).toHaveBeenCalledExactlyOnceWith(none);
        await expect.poll(layer).toBeNull();
        expect(sent(name.toLowerCase())).toEqual([]);

        await userEvent.click(page.getByRole("combobox", { name }));
        await expect.element(clear).toBeDisabled();
        await userEvent.keyboard("{Escape}");
        await expect.poll(layer).toBeNull();
    }
});

test("a typed day is read as the moment that Enter chooses, between min and max", async () => {
    const onValueChange = vi.fn();
    mount(
        <DateTimePickerModule
            aria-label="Start"
            typed
            min="9000-12-24T09:00"
            max="9000-12-26T17:00"
            onValueChange={onValueChange}
        />,
    );

    await typeDay("Start", "Dec 24 9000");
    await expect.poll(read).toContain("09:00");
    await userEvent.keyboard("{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith("9000-12-24T09:00");

    await typeDay("Start", "Dec 26 9000 at 8pm");
    await expect.poll(read).toContain("17:00");
    await userEvent.keyboard("{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith("9000-12-26T17:00");
});

test("with seconds every moment has them, whatever it came from", async () => {
    const onValueChange = vi.fn();
    mount(
        <DateTimePickerModule
            aria-label="Start"
            seconds
            typed
            min="2026-12-10T09:30"
            defaultValue="2026-12-26T14:00"
            onValueChange={onValueChange}
        />,
    );

    await userEvent.click(page.getByRole("combobox", { name: "Start" }));
    dayOf("2026-12-24").focus();
    await userEvent.keyboard("{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith("2026-12-24T14:00:00");

    // Moved to the first moment that is allowed.
    await userEvent.fill(page.getByRole("textbox"), "2026-12-10 08:00");
    await userEvent.keyboard("{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith("2026-12-10T09:30:00");
});

test("a typed minute goes to the nearest step of a minuteStep that is given", async () => {
    const onValueChange = vi.fn();
    mount(
        <DateTimePickerModule
            aria-label="Start"
            typed
            minuteStep={15}
            onValueChange={onValueChange}
        />,
    );

    await typeDay("Start", "Dec 24 9000 at 5:07pm");
    await expect.poll(read).toContain("17:00");
    await userEvent.keyboard("{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith("9000-12-24T17:00");
});

test("a picker writes its day in another calendar, and the form gets an ISO date", () => {
    const { host } = mount(
        <form>
            <DatePickerModule
                label="Due"
                name="due"
                calendar="hijri"
                defaultValue="2027-06-06"
            />
        </form>,
    );

    // The first day of the Hijri year 1449.
    expect(host.querySelector("button")?.textContent).toContain("1449");
    expect(sent("due")).toEqual(["2027-06-06"]);
});
