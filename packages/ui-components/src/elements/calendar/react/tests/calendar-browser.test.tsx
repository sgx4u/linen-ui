import { hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { act, useState, type ReactElement } from "react";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { conformanceOf } from "linen-ui";
import { currentDay } from "../../core/calendar-days.js";
import { calendarDefinition } from "../../core/calendar-definition.js";
import { mount } from "../../../../tests/mount.js";
import { CalendarModule } from "../../../../modules/calendar-module/react/calendar-module.js";
import { dayOrToday, type DayRangeType } from "../calendar.js";
import { RangeCalendarModule } from "../../../../modules/calendar-module/react/range-calendar-module.js";
import { CalendarDay, CalendarGrid } from "../calendar-grid-parts.js";
import {
    CalendarHeader,
    CalendarMonth,
    CalendarMonthSelect,
    CalendarNext,
    CalendarPrevious,
    CalendarYearSelect,
} from "../calendar-month-parts.js";
import { Calendar, RangeCalendar } from "../calendar.js";
import { stylePage } from "../../../../tests/style-page.js";
import { takesAltArrows } from "../../../../tests/takes-alt-arrows.js";

/** The button of a day. */
function dayOf(host: HTMLElement, day: string): HTMLElement {
    return host.querySelector(`[data-day='${day}']`) as HTMLElement;
}

/** The day that has focus. */
function focused(): string | null | undefined {
    return document.activeElement?.getAttribute("data-day");
}

/** The names of the months that are shown. */
function shownMonths(host: HTMLElement): (string | null)[] {
    return [...host.querySelectorAll("[role=grid]")].map((grid) =>
        grid.getAttribute("aria-label"),
    );
}

/** The days that are marked as chosen. */
function chosen(host: HTMLElement): (string | null | undefined)[] {
    return [...host.querySelectorAll("[aria-selected=true] > button")].map(
        (button) => button.getAttribute("data-day"),
    );
}

/** Chooses an option of a list in the header, of the first month or a later one. */
async function choose(list: string, option: string, month = 0): Promise<void> {
    await userEvent.click(
        page.getByRole("combobox", { name: list }).nth(month),
    );
    await userEvent.click(page.getByRole("option", { name: option }));
}

test("a press chooses a day, and its month is the one shown", async () => {
    const onValueChange = vi.fn();
    const { host } = mount(
        <CalendarModule
            label="Day of arrival"
            defaultValue="2026-12-26"
            onValueChange={onValueChange}
        />,
    );

    expect(shownMonths(host)).toEqual(["December 2026"]);
    expect(chosen(host)).toEqual(["2026-12-26"]);
    await userEvent.click(
        page.getByRole("button", { name: "Tuesday, December 8, 2026" }),
    );

    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("2026-12-08");
    expect(chosen(host)).toEqual(["2026-12-08"]);
    expect(host.querySelectorAll("[data-day][tabindex='0']")).toHaveLength(1);
    expect(conformanceOf(calendarDefinition).run({ root: host })).toEqual([]);
});

test("the day of the parent is shown, with its month", () => {
    const { host, redraw } = mount(
        <CalendarModule label="Day" value="2026-12-26" months={2} />,
    );

    expect(shownMonths(host)).toEqual(["December 2026", "January 2027"]);
    redraw(<CalendarModule label="Day" value="2027-01-05" months={2} />);
    expect(shownMonths(host)).toEqual(["December 2026", "January 2027"]);
    redraw(<CalendarModule label="Day" value="2027-03-05" months={2} />);
    expect(shownMonths(host)).toEqual(["February 2027", "March 2027"]);
    redraw(<CalendarModule label="Day" value="2026-05-05" months={2} />);
    expect(shownMonths(host)).toEqual(["May 2026", "June 2026"]);
    redraw(<CalendarModule label="Day" value="" months={2} />);
    expect(shownMonths(host)).toEqual(["May 2026", "June 2026"]);
    expect(chosen(host)).toEqual([]);
});

test("the keys go through the days, and Enter chooses one", async () => {
    const onValueChange = vi.fn();
    const { host } = mount(
        <CalendarModule
            label="Day"
            defaultValue="2026-12-26"
            weekStart={1}
            onValueChange={onValueChange}
        />,
    );
    dayOf(host, "2026-12-26").focus();

    expect(takesAltArrows()).toBe(false);
    for (const [keys, day] of [
        ["{ArrowRight}", "2026-12-27"],
        ["{ArrowLeft}", "2026-12-26"],
        ["{ArrowUp}", "2026-12-19"],
        ["{ArrowDown}", "2026-12-26"],
        ["{Home}", "2026-12-21"],
        ["{End}", "2026-12-27"],
        ["{PageDown}", "2027-01-27"],
        ["{PageUp}", "2026-12-27"],
        ["{Shift>}{PageDown}{/Shift}", "2027-12-27"],
    ] as const) {
        await userEvent.keyboard(keys);
        expect(focused()).toBe(day);
    }
    expect(shownMonths(host)).toEqual(["December 2027"]);
    await userEvent.keyboard("a");
    expect(focused()).toBe("2027-12-27");
    await userEvent.keyboard("{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith("2027-12-27");
});

test("right to left, the left arrow goes on", async () => {
    const { host } = mount(
        <div dir="rtl">
            <CalendarModule label="Day" defaultValue="2026-12-26" />
        </div>,
    );
    dayOf(host, "2026-12-26").focus();

    await userEvent.keyboard("{ArrowLeft}");

    expect(focused()).toBe("2026-12-27");
});

test("the keys go from the day that has focus, even one that cannot be chosen", async () => {
    const onValueChange = vi.fn();
    const { host } = mount(
        <CalendarModule
            label="Day"
            defaultValue="2026-12-10"
            isDayDisabled={(day) => day === "2026-12-20"}
            onValueChange={onValueChange}
        />,
    );
    const off = dayOf(host, "2026-12-20");

    expect(off.getAttribute("aria-disabled")).toBe("true");
    await userEvent.click(off, { force: true });
    off.focus();
    expect(onValueChange).not.toHaveBeenCalled();
    await userEvent.keyboard("{ArrowRight}");

    expect(focused()).toBe("2026-12-21");
    off.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(focused()).toBe("2026-12-21");
});

test("the keys and the buttons stop at the first and the last day", async () => {
    const { host, redraw } = mount(
        <CalendarModule
            label="Day"
            value="2026-12-10"
            min="2026-12-05"
            max="2027-01-20"
        />,
    );
    const back = page.getByRole("button", { name: "Previous month" });
    const next = page.getByRole("button", { name: "Next month" });

    expect(back.element().matches("[disabled], [aria-disabled=true]")).toBe(
        true,
    );
    expect(dayOf(host, "2026-12-04").getAttribute("aria-disabled")).toBe("true");
    dayOf(host, "2026-12-10").focus();
    await userEvent.keyboard("{ArrowUp}");
    expect(focused()).toBe("2026-12-05");
    await userEvent.keyboard("{ArrowUp}");
    expect(focused()).toBe("2026-12-05");

    // A later change by the parent must not take the focus to the Calendar.
    (document.activeElement as HTMLElement).blur();
    redraw(
        <CalendarModule
            label="Day"
            value="2026-12-24"
            min="2026-12-05"
            max="2027-01-20"
        />,
    );
    expect(document.activeElement).toBe(document.body);

    dayOf(host, "2026-12-24").focus();
    await userEvent.keyboard("{PageDown}{PageDown}");
    expect(focused()).toBe("2027-01-20");
    expect(next.element().matches("[disabled], [aria-disabled=true]")).toBe(
        true,
    );
    await userEvent.click(back);
    expect(shownMonths(host)).toEqual(["December 2026"]);
});

test("the buttons and the lists change the month and the year", async () => {
    const { host } = mount(
        <CalendarModule label="Day" defaultValue="2026-12-26" months={2} />,
    );

    await userEvent.click(page.getByRole("button", { name: "Next month" }));
    expect(shownMonths(host)).toEqual(["January 2027", "February 2027"]);
    // The Tab key still has a day that is shown to go to.
    expect(
        host
            .querySelector("[data-day][tabindex='0']")
            ?.getAttribute("data-day"),
    ).toBe("2027-01-01");

    await choose("Month", "June", 1);
    expect(shownMonths(host)).toEqual(["May 2027", "June 2027"]);
    await choose("Year", "2030");
    expect(shownMonths(host)).toEqual(["May 2030", "June 2030"]);
});

test("the list of years reaches from min to max, and weeks and names follow the Props", async () => {
    const { host } = mount(
        <CalendarModule
            label="Jour"
            defaultValue="2026-12-26"
            min="2025-01-01"
            max="2028-12-31"
            weekStart={1}
            locale="fr"
            className="extra"
        />,
    );
    await userEvent.click(page.getByRole("combobox", { name: "Year" }));
    const years = host.querySelectorAll("[role=option]");

    expect([...years].map((one) => one.textContent)).toEqual([
        "2025",
        "2026",
        "2027",
        "2028",
    ]);
    expect(host.querySelector("th")?.getAttribute("abbr")).toBe("lundi");
    expect(shownMonths(host)).toEqual(["décembre 2026"]);
    expect(host.querySelector("[role=group]")?.classList).toContain("extra");
});

test("a disabled Calendar lets nothing be chosen", async () => {
    const onValueChange = vi.fn();
    const { host } = mount(
        <CalendarModule
            label="Day"
            value="2026-12-26"
            disabled
            onValueChange={onValueChange}
        />,
    );

    await userEvent.click(dayOf(host, "2026-12-08"), { force: true });

    expect(onValueChange).not.toHaveBeenCalled();
    expect(
        host.querySelector("[role=group]")?.getAttribute("aria-disabled"),
    ).toBe("true");
});

test("today is marked, and is where the months start when nothing is chosen", () => {
    const { host } = mount(<CalendarModule label="Day" />);
    const today = host.querySelector("[aria-current=date]");

    expect(today?.getAttribute("data-day")).toBe(currentDay());
    expect(today?.getAttribute("tabindex")).toBe("0");
});

test("with nothing chosen it starts on the day nearest to today that can be chosen", () => {
    expect(dayOrToday("2020-01-01", "9000-01-01")).toBe("2020-01-01");
    expect(dayOrToday("", "9000-01-01")).toBe("9000-01-01");
    expect(dayOrToday("", "", "2000-01-31")).toBe("2000-01-31");
    expect(dayOrToday("")).toBe(currentDay());
});

/** A RangeCalendar that starts in December 2026, with its parent holding it. */
function Held({
    onChange,
}: {
    /** Runs with each range. */
    readonly onChange: (value: DayRangeType | null) => void;
}): ReactElement {
    const [value, setValue] = useState<DayRangeType | null>([
        "2026-12-10",
        "2026-12-10",
    ]);

    return (
        <RangeCalendarModule
            label="Stay"
            value={value}
            onValueChange={(next) => {
                setValue(next);
                onChange(next);
            }}
        />
    );
}

test("two presses choose a range in either order, and it is previewed in between", async () => {
    const onValueChange = vi.fn();
    const { host } = mount(
        <RangeCalendarModule label="Stay" onValueChange={onValueChange} />,
    );
    await choose("Year", "2026");
    await choose("Month", "December");

    // Nothing is previewed before the first press.
    await userEvent.hover(dayOf(host, "2026-12-02"));
    expect(chosen(host)).toEqual([]);

    await userEvent.click(dayOf(host, "2026-12-12"));
    expect(chosen(host)).toEqual(["2026-12-12"]);
    await userEvent.hover(dayOf(host, "2026-12-14"));
    expect(chosen(host)).toEqual(["2026-12-12", "2026-12-13", "2026-12-14"]);
    dayOf(host, "2026-12-11").focus();
    expect(onValueChange).not.toHaveBeenCalled();
    await userEvent.click(dayOf(host, "2026-12-10"));

    expect(onValueChange).toHaveBeenCalledExactlyOnceWith([
        "2026-12-10",
        "2026-12-12",
    ]);
    expect(chosen(host)).toEqual(["2026-12-10", "2026-12-11", "2026-12-12"]);
});

test("a range into the next month leaves that month shown and the focus on its end", async () => {
    const onChange = vi.fn();
    const { host } = mount(<Held onChange={onChange} />);
    const next = page.getByRole("button", { name: "Next month" });

    await userEvent.click(dayOf(host, "2026-12-20"));
    await userEvent.click(next);
    await userEvent.click(dayOf(host, "2027-01-05"));

    expect(onChange).toHaveBeenLastCalledWith(["2026-12-20", "2027-01-05"]);
    expect(shownMonths(host)).toEqual(["January 2027"]);
    expect(focused()).toBe("2027-01-05");

    // A new start does not move the months either.
    await userEvent.click(dayOf(host, "2027-01-10"));
    expect(shownMonths(host)).toEqual(["January 2027"]);
});

test("a range of the parent is shown from its first day", () => {
    const { host, redraw } = mount(
        <RangeCalendarModule
            label="Stay"
            value={["2026-12-24", "2026-12-26"]}
        />,
    );

    expect(chosen(host)).toEqual(["2026-12-24", "2026-12-25", "2026-12-26"]);
    redraw(
        <RangeCalendarModule
            label="Stay"
            value={["2027-02-01", "2027-02-01"]}
        />,
    );
    expect(shownMonths(host)).toEqual(["February 2027"]);
    expect(chosen(host)).toEqual(["2027-02-01"]);
    redraw(<RangeCalendarModule label="Stay" value={null} />);
    expect(chosen(host)).toEqual([]);
});

test("the Parts composed by hand choose a day, and take classes and Props", async () => {
    const onValueChange = vi.fn();
    const onClick = vi.fn();
    const onChange = vi.fn();
    const onKeyDown = vi.fn();
    const ref = vi.fn();
    const { host } = mount(
        <Calendar
            label="Day"
            defaultValue="2026-12-26"
            onValueChange={onValueChange}
            className="p-4"
            data-testid="root"
            ref={ref}
        >
            <CalendarMonth data-testid="month">
                <CalendarHeader className="px-2">
                    <CalendarPrevious onClick={onClick}>Back</CalendarPrevious>
                    <CalendarMonthSelect
                        onValueChange={onChange}
                        className="px-3"
                    />
                    <CalendarYearSelect
                        onValueChange={onChange}
                        disabled={false}
                    />
                    <CalendarNext disabled />
                </CalendarHeader>
                <CalendarGrid onKeyDown={onKeyDown} className="w-full">
                    {(day) => (
                        <CalendarDay
                            day={day}
                            onPointerEnter={() => undefined}
                            onClick={(event) => {
                                if (day.endsWith("-01")) event.preventDefault();
                            }}
                        >
                            d{Number(day.slice(8))}
                        </CalendarDay>
                    )}
                </CalendarGrid>
            </CalendarMonth>
        </Calendar>,
    );
    const root = host.querySelector("[data-testid=root]") as HTMLElement;

    expect(root.className).toContain("p-4");
    expect(ref).toHaveBeenCalledWith(root);
    expect(host.querySelector("table")?.className).toContain("w-full");
    expect(dayOf(host, "2026-12-02").textContent).toBe("d2");
    await userEvent.click(dayOf(host, "2026-12-01"));
    expect(onValueChange).not.toHaveBeenCalled();
    await userEvent.click(dayOf(host, "2026-12-02"));
    expect(onValueChange).toHaveBeenLastCalledWith("2026-12-02");
    await userEvent.keyboard("{ArrowRight}");
    expect(onKeyDown).toHaveBeenCalled();
    expect(focused()).toBe("2026-12-03");

    await userEvent.click(page.getByRole("button", { name: "Back" }));
    expect(onClick).toHaveBeenCalledOnce();
    expect(shownMonths(host)).toEqual(["November 2026"]);
    await choose("Month", "January");
    await choose("Year", "2027");
    expect(onChange.mock.calls).toEqual([["0"], ["2027"]]);
    expect(shownMonths(host)).toEqual(["January 2027"]);
});

test("a range root takes the same Parts, and a Part outside a root throws", async () => {
    const onValueChange = vi.fn();
    const { host } = mount(
        <RangeCalendar
            label="Stay"
            defaultValue={["2026-12-24", "2026-12-26"]}
            onValueChange={onValueChange}
        >
            <CalendarGrid />
        </RangeCalendar>,
    );

    await userEvent.click(dayOf(host, "2026-12-08"));
    await userEvent.click(dayOf(host, "2026-12-10"));
    expect(onValueChange).toHaveBeenLastCalledWith([
        "2026-12-08",
        "2026-12-10",
    ]);
    expect(() => renderToString(<CalendarGrid />)).toThrow("CalendarGrid must be inside a Calendar.");
});

test.each([
    ["en", "Sun", "Sunday"],
    ["ar", "ح", "الأحد"],
])(
    "the weekdays in %s are short enough for a column",
    (locale, short, long) => {
        const { host } = mount(<CalendarModule label="Day" locale={locale} />);
        const day = host.querySelector("th");

        expect(day?.textContent).toBe(short);
        expect(day?.abbr).toBe(long);
    },
);

/** Draws a calendar as a server does, on a day long before the page is open. */
function drawnBefore(calendar: ReactElement): HTMLElement {
    vi.useFakeTimers({ now: new Date("2020-02-10T12:00:00") });
    const host = document.createElement("div");
    host.innerHTML = renderToString(calendar);
    vi.useRealTimers();

    return host;
}

test.each([
    ["Calendar", <CalendarModule key="a" label="Day" />],
    ["RangeCalendar", <RangeCalendarModule key="b" label="Stay" />],
])(
    "a %s from the server is unseen until the browser shows the month of today",
    (_, calendar) => {
        const complain = vi.spyOn(console, "error");
        const host = drawnBefore(calendar);
        document.body.append(host);
        const box = host.querySelector("[role=group]")!;

        expect(box.getAttribute("aria-busy")).toBe("true");
        expect(host.querySelector("[aria-current]")).toBeNull();
        expect(shownMonths(host)).not.toContain("February 2020");

        let root: Root | undefined;
        act(() => {
            root = hydrateRoot(host, calendar);
        });
        expect(host.querySelector("[role=group]")).toBe(box);
        expect(box.hasAttribute("aria-busy")).toBe(false);
        expect(dayOf(host, currentDay()).getAttribute("aria-current")).toBe("date");
        expect(dayOf(host, currentDay()).tabIndex).toBe(0);
        expect(complain).not.toHaveBeenCalled();

        act(() => {
            root?.unmount();
        });
        host.remove();
        complain.mockRestore();
    },
);

test("the server never reads the date, and shows the month of a chosen day", () => {
    const now = vi.spyOn(Date, "now");
    const host = document.createElement("div");
    const RealDate = Date;
    let reads = 0;
    vi.stubGlobal(
        "Date",
        class extends RealDate {
            constructor(...input: [] | [string]) {
                if (input.length === 0) reads += 1;
                super(...(input as [string]));
            }
        },
    );
    try {
        host.innerHTML = renderToString(
            <>
                <CalendarModule label="Day" />
                <RangeCalendarModule label="Stay" />
                <CalendarModule label="Day" defaultValue="2026-12-26" />
            </>,
        );
    } finally {
        vi.unstubAllGlobals();
    }

    expect(reads + now.mock.calls.length).toBe(0);
    now.mockRestore();
    const chosenOne = host.lastElementChild!;
    expect(chosenOne.hasAttribute("aria-busy")).toBe(false);
    expect(shownMonths(host).at(-1)).toBe("December 2026");
});

test("a calendar that is cleared stays on the month it shows", () => {
    const { host, redraw } = mount(
        <CalendarModule label="Day" value="2020-02-10" />,
    );
    redraw(<CalendarModule label="Day" value="" />);

    expect(shownMonths(host)).toEqual(["February 2020"]);
    expect(dayOf(host, "2020-02-10").tabIndex).toBe(0);
});

/** Where the days of the new month start from, in the words of their animation. */
function slideOf(host: HTMLElement): unknown {
    const [slide] = (
        host.querySelector("tbody") as HTMLElement
    ).getAnimations();

    return (slide?.effect as KeyframeEffect | undefined)?.getKeyframes()[0]?.[
        "translate"
    ];
}

test.each([
    { dir: "ltr", next: "2rem", previous: "-2rem" },
    { dir: "rtl", next: "-2rem", previous: "2rem" },
])(
    "the days of a new month come from its side when the page reads $dir",
    async ({ dir, next, previous }) => {
        // Each slide is held at its start, or it could end before it is read.
        const animate = Element.prototype.animate;
        const held = vi
            .spyOn(Element.prototype, "animate")
            .mockImplementation(function (this: Element, ...input) {
                const slide = animate.apply(this, input);
                slide.pause();

                return slide;
            });
        const { host } = mount(
            <div dir={dir}>
                <CalendarModule label="Day" defaultValue="2026-12-26" />
            </div>,
        );
        expect(slideOf(host)).toBeUndefined();

        await userEvent.click(page.getByRole("button", { name: /next/i }));
        expect(slideOf(host)).toMatch(new RegExp(`^${next}`));
        host.querySelector("tbody")
            ?.getAnimations()
            .forEach((slide) => {
                slide.finish();
            });
        await userEvent.click(page.getByRole("button", { name: /previous/i }));
        expect(slideOf(host)).toMatch(new RegExp(`^${previous}`));
        held.mockRestore();
    },
);

test("the days do not slide for a reader who asks for less motion", async () => {
    const real = window.matchMedia.bind(window);
    const asked = vi
        .spyOn(window, "matchMedia")
        .mockImplementation((query) =>
            real(query.includes("reduced-motion") ? "all" : query),
        );
    const { host } = mount(
        <CalendarModule label="Day" defaultValue="2026-12-26" />,
    );
    await userEvent.click(page.getByRole("button", { name: /next/i }));
    expect(shownMonths(host)).toEqual(["January 2027"]);
    expect(slideOf(host)).toBeUndefined();
    asked.mockRestore();
});

test.each(["200ms", ".2s", ""])(
    "the days slide for as long as the theme says when it writes '%s'",
    async (time) => {
        const { host } = mount(
            <CalendarModule label="Day" defaultValue="2026-12-26" />,
        );
        host.style.setProperty("--transition-duration-normal", time);
        await userEvent.click(page.getByRole("button", { name: /next/i }));
        const [slide] = (
            host.querySelector("tbody") as HTMLElement
        ).getAnimations();
        expect(slide?.effect?.getTiming().duration).toBe(200);
    },
);

test("each week has its number before it, and an empty one none", () => {
    const { host } = mount(
        <CalendarModule
            label="Week"
            defaultValue="2026-12-26"
            weekStart={1}
            weekNumbers
            weekLabel="KW"
        />,
    );

    expect(host.querySelector("th")?.getAttribute("aria-label")).toBe("KW");
    expect(
        [...host.querySelectorAll("tbody th")].map((cell) =>
            cell.getAttribute("aria-label"),
        ),
    ).toEqual(["KW 49", "KW 50", "KW 51", "KW 52", "KW 53", null]);
    expect(host.querySelector("tbody tr:last-child th")?.ariaHidden).toBe("true");
});

test("a form reset forgets the start of a range that has no end yet", async () => {
    const { host } = mount(
        <form>
            <RangeCalendarModule
                label="Stay"
                defaultValue={["2026-12-24", "2026-12-26"]}
            />
        </form>,
    );

    await userEvent.click(dayOf(host, "2026-12-08"));
    expect(chosen(host)).toEqual(["2026-12-08"]);
    act(() => (host.querySelector("form") as HTMLFormElement).reset());

    await expect
        .poll(() => chosen(host))
        .toEqual(["2026-12-24", "2026-12-25", "2026-12-26"]);
    // The next press starts a new range, and does not end the old one.
    await userEvent.click(dayOf(host, "2026-12-10"));
    expect(chosen(host)).toEqual(["2026-12-10"]);
});

test("the name of a step is your words, your label, or what it does", () => {
    const { host } = mount(
        <Calendar label="Day">
            <CalendarPrevious />
            <CalendarNext />
            <CalendarPrevious>Earlier</CalendarPrevious>
            <CalendarNext label="Later" />
            <CalendarNext label="Following month">
                <svg aria-hidden="true" />
            </CalendarNext>
        </Calendar>,
    );
    const [previous, next, words, label, icon] = [
        ...host.querySelectorAll("button"),
    ];

    expect(previous).toHaveAccessibleName("Previous month");
    expect(next).toHaveAccessibleName("Next month");
    expect(words).toHaveAccessibleName("Earlier");
    expect(label).toHaveAccessibleName("Later");
    expect(label?.textContent).toBe("Later");
    expect(icon).toHaveAccessibleName("Following month");
});

test("a step past the limit keeps the focus, unless you say it does not", () => {
    const { host } = mount(
        <Calendar label="Day" min="2027-01-10" defaultValue="2027-01-14">
            <CalendarPrevious />
            <CalendarPrevious focusableWhenDisabled={false} />
        </Calendar>,
    );
    const [kept, lost] = [...host.querySelectorAll("button")];

    expect(kept?.disabled).toBe(false);
    expect(kept?.getAttribute("aria-disabled")).toBe("true");
    expect(lost?.disabled).toBe(true);
});

test("every cell has a data-slot, also an empty one", () => {
    const { host } = mount(
        <CalendarModule
            label="Week"
            defaultValue="2026-12-26"
            weekStart={1}
            weekNumbers
        />,
    );

    expect(host.querySelector("td:empty")).not.toBeNull();
    expect(host.querySelector(":is(th, td):not([data-slot])")).toBeNull();
});

test.each([
    [
        ["2026-12-20", "2026-12-22"],
        ["2026-12-20", "2026-12-21", "2026-12-22"],
    ],
    [null, []],
] as const)(
    "a range that has only its start gives way to %j of the parent",
    async (next, marked) => {
        const onValueChange = vi.fn();
        /** The calendar with a range of the parent, a new array each time. */
        const view = (value: DayRangeType | null) => (
            <RangeCalendarModule
                label="Stay"
                value={value && [value[0], value[1]]}
                onValueChange={onValueChange}
            />
        );
        const { host, redraw } = mount(view(["2026-12-08", "2026-12-09"]));

        await userEvent.click(dayOf(host, "2026-12-03"));
        // The same days in a new array are no new range.
        redraw(view(["2026-12-08", "2026-12-09"]));
        expect(chosen(host)).toEqual(["2026-12-03"]);
        redraw(view(next));
        expect(chosen(host)).toEqual(marked);

        // The next press starts a range, and does not end the old one.
        await userEvent.click(dayOf(host, "2026-12-25"));
        expect(onValueChange).not.toHaveBeenCalled();
        expect(chosen(host)).toEqual(["2026-12-25"]);
    },
);

test("a step is a square for its arrow, and as wide as words of its own", async () => {
    const { host } = mount(
        <Calendar label="Day">
            <CalendarPrevious />
            <CalendarNext>Following month</CalendarNext>
        </Calendar>,
    );
    await stylePage();
    const [arrow, words] = [...host.querySelectorAll("button")];

    expect(arrow?.offsetWidth).toBe(32);
    expect(arrow?.offsetHeight).toBe(32);
    expect(words?.scrollWidth).toBeLessThanOrEqual(words?.clientWidth ?? 0);
    expect(words?.offsetWidth).toBeGreaterThan(80);
    expect(words?.offsetHeight).toBe(32);
});

test("a press on the chosen day runs onDayPress and changes nothing", async () => {
    const onDayPress = vi.fn();
    const onValueChange = vi.fn();
    const { host } = mount(
        <Calendar
            label="Day"
            defaultValue="2026-12-26"
            onDayPress={onDayPress}
            onValueChange={onValueChange}
        >
            <CalendarGrid />
        </Calendar>,
    );

    await userEvent.click(dayOf(host, "2026-12-26"));
    expect(onDayPress).toHaveBeenCalledExactlyOnceWith("2026-12-26");
    expect(onValueChange).not.toHaveBeenCalled();
});

test("a form reset takes back the day to start with, and its month", async () => {
    const { host } = mount(
        <form>
            <CalendarModule label="Day" defaultValue="2026-12-26" />
        </form>,
    );
    await userEvent.click(page.getByRole("button", { name: "Next month" }));
    await userEvent.click(dayOf(host, "2027-01-05"));
    act(() => (host.querySelector("form") as HTMLFormElement).reset());

    await expect.poll(() => chosen(host)).toEqual(["2026-12-26"]);
    expect(shownMonths(host)).toEqual(["December 2026"]);
});

test("with a first day in the future it shows the month of that day", () => {
    const { host } = mount(<CalendarModule label="Day" min="9000-05-10" />);

    expect(shownMonths(host)).toEqual(["May 9000"]);
    expect(dayOf(host, "9000-05-10").tabIndex).toBe(0);
});

test("another calendar has its own months and years, and the value stays an ISO date", async () => {
    const onValueChange = vi.fn();
    const { host } = mount(
        <CalendarModule
            label="Day"
            calendar="persian"
            defaultValue="2026-12-26"
            onValueChange={onValueChange}
        />,
    );
    expect(shownMonths(host)[0]).toContain("Dey 1405");
    expect(dayOf(host, "2026-12-26").textContent).toBe("5");

    await choose("Year", "1406");
    await choose("Month", "Farvardin");
    expect(shownMonths(host)[0]).toContain("Farvardin 1406");
    await userEvent.click(
        host.querySelector("[data-slot=calendar-day]") as HTMLElement,
    );

    // The first day of the Persian year 1406.
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("2027-03-21");
});
