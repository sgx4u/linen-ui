import { act } from "react";
import { createRoot, hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { stylePage } from "../../../../tests/style-page.js";
import { takesAltArrows } from "../../../../tests/takes-alt-arrows.js";
import {
    EventCalendar,
    EventCalendarNext,
    EventCalendarPrevious,
    EventCalendarTitle,
    EventCalendarToday,
} from "../event-calendar.js";
import { EventCalendarEvent } from "../event-calendar-event.js";
import { EventCalendarModule } from "../../../../modules/event-calendar-module/react/event-calendar-module.js";
import type { EventCalendarEventDataType } from "../../core/event-layout.js";

(
    globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const events: EventCalendarEventDataType[] = [
    {
        id: "review",
        title: "Docs review",
        start: "2027-01-05T09:00:00Z",
        end: "2027-01-05T10:00:00Z",
    },
    {
        id: "freeze",
        title: "Code freeze",
        start: "2027-01-07",
        end: "2027-01-09",
        allDay: true,
    },
    ...["a", "b", "c", "d"].map((id) => ({
        id,
        title: `Check ${id}`,
        start: "2027-01-20T09:00:00Z",
        end: "2027-01-20T10:00:00Z",
    })),
];

const roots: Root[] = [];

afterEach(() => {
    for (const root of roots.splice(0)) act(() => root.unmount());
    document.body.replaceChildren();
});

function draw(node: React.ReactNode, width = 900): HTMLElement {
    const box = document.createElement("div");
    box.style.width = `${String(width)}px`;
    document.body.append(box);
    const root = createRoot(box);
    roots.push(root);
    act(() => root.render(node));

    return box;
}

const day = (box: HTMLElement, value: string): HTMLButtonElement =>
    box.querySelector(`[data-day="${value}"]`) as HTMLButtonElement;
const click = async (element: Element): Promise<void> => {
    await act(async () => {
        await userEvent.click(element);
    });
};
const press = async (keys: string): Promise<void> => {
    await act(async () => {
        await userEvent.keyboard(keys);
    });
};

test("the month has one tab stop that the arrows move, past its edge too", async () => {
    await page.viewport(1000, 800);
    const change = vi.fn();
    const box = draw(
        <EventCalendar
            events={events}
            defaultDate="2027-01-31"
            timeZone="UTC"
            onDateChange={change}
        />,
    );

    expect(
        box.querySelectorAll("[data-slot=event-calendar-day][tabindex='0']"),
    ).toHaveLength(1);
    act(() => day(box, "2027-01-31").focus());
    expect(takesAltArrows()).toBe(false);
    await press("{ArrowRight}");

    expect(document.activeElement).toBe(day(box, "2027-02-01"));
    expect(box.querySelector("h2")?.textContent).toBe("February 2027");
    expect(change).toHaveBeenLastCalledWith("2027-02-01");
});

test("the track of the whole days and the list in it have names of their own", () => {
    const box = draw(
        <EventCalendar
            events={events}
            defaultDate="2027-01-07"
            defaultView="week"
            timeZone="UTC"
        />,
    );

    expect(
        box.querySelectorAll("[data-slot=event-calendar-all-day]"),
    ).toHaveLength(1);
    expect(
        box.querySelector("[data-slot=event-calendar-all-day] > [data-slot=event-calendar-all-day-list]")
            ?.tagName,
    ).toBe("UL");
});

test("events have full names, and more than three go behind a button", async () => {
    await page.viewport(1000, 800);
    const pressed = vi.fn();
    const box = draw(
        <EventCalendar
            events={events}
            defaultDate="2027-01-01"
            timeZone="UTC"
            onEventClick={pressed}
        />,
    );
    const review = box.querySelector("[aria-label^='Docs review']") as HTMLElement;

    expect(review.getAttribute("aria-label")).toBe("Docs review, Tuesday, January 5, 2027, 9:00 AM – 10:00 AM");
    await click(review);
    expect(pressed).toHaveBeenCalledWith(events[0]);
    const more = [...box.querySelectorAll("button")].find(
        (one) => one.textContent === "+1 more",
    );
    await click(more as HTMLElement);

    expect(
        document.querySelector("[data-slot=popover-content]")?.textContent,
    ).toContain("Check d");
});

test("an empty day gives its time, and a press of an event does not", async () => {
    await page.viewport(1000, 800);
    const slot = vi.fn();
    const box = draw(
        <EventCalendar
            events={events}
            defaultDate="2027-01-01"
            timeZone="UTC"
            onSlotClick={slot}
        />,
    );

    // The tests load no styles, which hide the list under a wide month.
    (
        box.querySelector("[data-slot=event-calendar-day-list]") as HTMLElement
    ).hidden = true;
    await click(box.querySelector("[role=grid] [title='Docs review']")!);
    expect(slot).not.toHaveBeenCalled();
    await click(day(box, "2027-01-12"));

    expect(slot).toHaveBeenCalledWith({
        start: new Date("2027-01-12T00:00:00Z"),
        end: new Date("2027-01-13T00:00:00Z"),
        allDay: true,
    });
});

test("a narrow box chooses a day and lists it", async () => {
    await page.viewport(400, 800);
    const slot = vi.fn();
    const box = draw(
        <EventCalendar
            events={events}
            defaultDate="2027-01-01"
            timeZone="UTC"
            onSlotClick={slot}
        />,
        360,
    );

    await click(day(box, "2027-01-05"));

    expect(slot).not.toHaveBeenCalled();
    expect(
        box.querySelector("[data-slot=event-calendar-day-list]")?.textContent,
    ).toContain("Docs review");
});

test("the week has lists by day, one hour in the tab order, and a line for now", async () => {
    await page.viewport(1000, 800);
    const slot = vi.fn();
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2027-01-05T12:00:00Z"));
    const box = draw(
        <EventCalendar
            events={events}
            defaultView="week"
            timeZone="UTC"
            onSlotClick={slot}
        />,
    );
    vi.useRealTimers();
    const slots = box.querySelectorAll("[data-slot=event-calendar-slot][tabindex='0']");

    expect(
        box.querySelector("ul[aria-label='Tuesday, January 5, 2027']")
            ?.textContent,
    ).toContain("Docs review");
    expect(
        box.querySelector("ul[aria-label='All day']")?.textContent,
    ).toContain("Code freeze");
    expect(box.querySelector("[data-slot=event-calendar-now]")).not.toBeNull();
    expect(slots).toHaveLength(1);
    act(() => (slots[0] as HTMLElement).focus());
    await press("{ArrowDown}{ArrowRight}{Enter}");

    expect(slot).toHaveBeenCalledWith({
        start: new Date("2027-01-06T09:00:00Z"),
        end: new Date("2027-01-06T10:00:00Z"),
        allDay: false,
    });
});

test("the views and the steps work controlled and not", async () => {
    await page.viewport(1000, 800);
    const views = vi.fn();
    const box = draw(
        <EventCalendar
            events={events}
            defaultDate="2027-01-05"
            timeZone="UTC"
            onViewChange={views}
        />,
    );
    const button = (name: string) =>
        [...box.querySelectorAll("button")].find(
            (one) =>
                one.textContent === name ||
                one.getAttribute("aria-label") === name,
        ) as HTMLElement;

    await click(button("Agenda"));
    expect(views).toHaveBeenCalledWith("agenda");
    expect(
        box.querySelector("[data-slot=event-calendar-agenda]"),
    ).not.toBeNull();
    await click(button("Next"));
    expect(box.textContent).toContain("No events");
    await click(button("Day"));
    await click(button("Previous"));

    expect(box.querySelector("h2")?.textContent).toBe("Thursday, February 4, 2027");
});

test("a controlled view stays", async () => {
    await page.viewport(1000, 800);
    const box = draw(
        <EventCalendar
            events={events}
            view="agenda"
            defaultDate="2027-01-05"
            timeZone="UTC"
        />,
    );

    await click(
        [...box.querySelectorAll("button")].find(
            (one) => one.textContent === "Week",
        ) as HTMLElement,
    );

    expect(
        box.querySelector("[data-slot=event-calendar-agenda]"),
    ).not.toBeNull();
});

test("the arrows of a right-to-left month are mirrored", async () => {
    await page.viewport(1000, 800);
    const box = draw(
        <div dir="rtl">
            <EventCalendar
                events={[]}
                defaultDate="2027-01-06"
                timeZone="UTC"
            />
        </div>,
    );

    act(() => day(box, "2027-01-06").focus());
    await press("{ArrowLeft}");

    expect(document.activeElement).toBe(day(box, "2027-01-07"));
});

test.each(["month", "week"] as const)(
    "a server draws the %s the browser takes over",
    (view) => {
        const node = (
            <EventCalendar
                events={events}
                defaultView={view}
                defaultDate="2027-01-05"
                now="2027-01-05T12:00:00Z"
                timeZone="Asia/Kolkata"
            />
        );
        const box = document.createElement("div");
        box.innerHTML = renderToString(node);
        document.body.append(box);
        expect(box.querySelector("[aria-busy]")).toBeNull();
        const failed = vi.fn();

        act(() => {
            roots.push(hydrateRoot(box, node, { onRecoverableError: failed }));
        });

        expect(failed).not.toHaveBeenCalled();
    },
);

test("with no time zone a server keeps the space unseen", () => {
    expect(renderToString(<EventCalendar events={[]} />)).toContain('aria-busy="true"');
});

/** Gives the button with a text or an accessible name. */
const named = (box: ParentNode, name: string): HTMLElement =>
    [...box.querySelectorAll("button")].find(
        (one) =>
            one.textContent === name || one.getAttribute("aria-label") === name,
    ) as HTMLElement;

test("a Part outside a calendar says where it belongs", () => {
    expect(() => renderToString(<EventCalendarTitle />)).toThrow("EventCalendarTitle must be inside an EventCalendar.");
});

test("a link and a button run the handlers of the event and the calendar", async () => {
    const pressed = vi.fn();
    const own = vi.fn();
    const stopped = vi.fn((press: { preventDefault: () => void }) =>
        press.preventDefault(),
    );
    const linked = { ...events[0]!, href: "#release" };
    const box = draw(
        <EventCalendar
            events={[]}
            defaultDate="2027-01-05"
            timeZone="UTC"
            onEventClick={pressed}
        >
            <EventCalendarEvent event={linked} onClick={own} />
            <EventCalendarEvent event={events[0]!} onClick={stopped} />
            <EventCalendarEvent
                event={{ id: "x", title: "Never", start: "soon" }}
            />
        </EventCalendar>,
    );

    await click(box.querySelector("a") as HTMLElement);
    expect(own).toHaveBeenCalledOnce();
    expect(pressed).toHaveBeenCalledExactlyOnceWith(linked);
    await click(box.querySelector("button") as HTMLElement);

    expect(stopped).toHaveBeenCalledOnce();
    expect(pressed).toHaveBeenCalledOnce();
    expect(box.textContent).not.toContain("Never");
});

test("an event that is text runs its own handler", async () => {
    const own = vi.fn();
    const box = draw(
        <EventCalendar events={[]} defaultDate="2027-01-05" timeZone="UTC">
            <EventCalendarEvent event={events[0]!} onClick={own} />
        </EventCalendar>,
    );

    await click(
        box.querySelector("span[data-slot=event-calendar-event]") as Element,
    );

    expect(own).toHaveBeenCalledOnce();
});

test("a bar is open where its event goes on, and a timed one has its start", () => {
    const box = draw(
        <EventCalendar
            events={[
                {
                    id: "trip",
                    title: "Trip",
                    start: "2027-01-08",
                    end: "2027-01-12",
                    allDay: true,
                },
                {
                    id: "shift",
                    title: "Shift",
                    start: "2027-01-13T09:00:00Z",
                    end: "2027-01-15T10:00:00Z",
                },
            ]}
            defaultDate="2027-01-01"
            timeZone="UTC"
        />,
    );
    const bars = (title: string): HTMLElement[] => [
        ...box.querySelectorAll<HTMLElement>(
            `[role=grid] [data-slot=event-calendar-event][title=${title}]`,
        ),
    ];
    const [first, second] = bars("Trip");

    expect(first?.className).toContain("rounded-e-none");
    expect(first?.className).not.toContain("rounded-s-none");
    expect(second?.className).toContain("rounded-s-none");
    expect(second?.className).not.toContain("rounded-e-none");
    expect(bars("Shift")[0]?.textContent).toContain("9:00 AMShift");
});

test("only the keys of a day move in the month", async () => {
    const change = vi.fn();
    const box = draw(
        <EventCalendar
            events={events}
            defaultDate="2027-01-05"
            timeZone="UTC"
            onDateChange={change}
            onEventClick={() => undefined}
        />,
    );

    act(() =>
        box
            .querySelector<HTMLElement>("[role=grid] [title='Docs review']")
            ?.focus(),
    );
    await press("{ArrowRight}");
    act(() => day(box, "2027-01-05").focus());
    await press("x");

    expect(change).not.toHaveBeenCalled();
});

test("the button under a narrow month asks for an event of the chosen day", async () => {
    const slot = vi.fn();
    const box = draw(
        <EventCalendar
            events={[]}
            defaultDate="2027-01-12"
            timeZone="UTC"
            onSlotClick={slot}
        />,
        360,
    );

    await click(
        named(
            box.querySelector("[data-slot=event-calendar-day-list]")!,
            "Add event",
        ),
    );

    expect(slot).toHaveBeenCalledWith({
        start: new Date("2027-01-12T00:00:00Z"),
        end: new Date("2027-01-13T00:00:00Z"),
        allDay: true,
    });
});

test("the hours of a right-to-left week are mirrored and stop at their edges", async () => {
    await page.viewport(1000, 800);
    const slot = vi.fn();
    const box = draw(
        <div dir="rtl">
            <EventCalendar
                events={[]}
                defaultView="week"
                defaultDate="2027-01-04"
                hours={[8, 18]}
                timeZone="UTC"
                onSlotClick={slot}
            />
        </div>,
    );
    const stop = box.querySelector<HTMLElement>("[data-slot=event-calendar-slot][tabindex='0']")!;

    act(() => stop.focus());
    expect(takesAltArrows()).toBe(false);
    await press("{ArrowUp}");
    expect(document.activeElement).toBe(stop);
    await press("{ArrowLeft}");

    expect(document.activeElement?.getAttribute("data-place")).toBe("1 8");
    await click(named(box, "New event, Wednesday, January 6, 2027, All day"));
    expect(slot).toHaveBeenCalledWith({
        start: new Date("2027-01-06T00:00:00Z"),
        end: new Date("2027-01-07T00:00:00Z"),
        allDay: true,
    });
});

test("a day that an event runs into from the night is scrolled to its top", () => {
    const scroll = vi.spyOn(Element.prototype, "scrollTop", "set");

    draw(
        <EventCalendar
            events={[
                {
                    id: "night",
                    title: "Night",
                    start: "2027-01-04T23:00:00Z",
                    end: "2027-01-05T02:00:00Z",
                },
            ]}
            defaultView="day"
            defaultDate="2027-01-05"
            timeZone="UTC"
        />,
    );

    // Midnight is the top, less the little room above the first hour.
    expect(scroll).toHaveBeenCalledWith(-8);
    scroll.mockRestore();
});

test("the steps of a week go by seven days, and Today comes back", async () => {
    await page.viewport(1000, 800);
    const change = vi.fn();
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2027-01-05T12:00:00Z"));
    const box = draw(
        <EventCalendar
            events={[]}
            defaultView="week"
            timeZone="UTC"
            onDateChange={change}
        />,
    );

    await click(named(box, "Next"));
    expect(change).toHaveBeenLastCalledWith("2027-01-12");
    await click(named(box, "Today"));
    vi.useRealTimers();

    expect(change).toHaveBeenLastCalledWith("2027-01-05");
});

test("a button of the steps and Today run a handler of their own too", async () => {
    const own = vi.fn();
    const change = vi.fn();
    const box = draw(
        <EventCalendar
            events={[]}
            defaultDate="2027-01-05"
            timeZone="UTC"
            onDateChange={change}
        >
            <EventCalendarNext aria-label="Later" onClick={own} />
            <EventCalendarToday aria-label="Now, today" onClick={own} />
        </EventCalendar>,
    );

    await click(named(box, "Later"));
    expect(change).toHaveBeenLastCalledWith("2027-02-05");
    await click(named(box, "Now, today"));

    expect(change).toHaveBeenCalledTimes(2);
    expect(own).toHaveBeenCalledTimes(2);
});

test("today moves on when its minute passes midnight", () => {
    vi.useFakeTimers({ toFake: ["Date", "setTimeout", "clearTimeout"] });
    vi.setSystemTime(new Date("2027-01-05T23:59:30Z"));
    const box = draw(<EventCalendar events={[]} timeZone="UTC" />);

    expect(day(box, "2027-01-05").getAttribute("aria-current")).toBe("date");
    act(() => {
        vi.advanceTimersByTime(30_000);
    });

    expect(day(box, "2027-01-06").getAttribute("aria-current")).toBe("date");
    vi.useRealTimers();
});

test("a server marks no day for a now that is no date", () => {
    const html = renderToString(
        <EventCalendar
            events={[]}
            defaultDate="2027-01-05"
            now="soon"
            timeZone="UTC"
        />,
    );

    expect(html).not.toContain('aria-current="date"');
});

test("the chosen view stays when pressed again, and the list of views changes it", async () => {
    await page.viewport(1000, 800);
    const views = vi.fn();
    const box = draw(
        <EventCalendar
            events={[]}
            defaultDate="2027-01-05"
            timeZone="UTC"
            onViewChange={views}
        />,
    );

    await click(named(box, "Month"));
    expect(views).not.toHaveBeenCalled();
    await click(box.querySelector("[aria-label=View][role=combobox]")!);
    await click(
        [...document.querySelectorAll("[role=option]")].find(
            (one) => one.textContent === "Week",
        )!,
    );

    expect(views).toHaveBeenCalledExactlyOnceWith("week");
});

test("the module leaves out an event that has no start", () => {
    const box = draw(
        <EventCalendarModule
            titles={["Release", "Someday"]}
            starts={["2027-01-05"]}
            defaultDate="2027-01-05"
            timeZone="UTC"
        />,
    );

    expect(box.textContent).toContain("Release");
    expect(box.textContent).not.toContain("Someday");
});

test("a start of the module is a whole day, or a time in the time zone", () => {
    const box = draw(
        <EventCalendarModule
            titles={["Release", "Review"]}
            starts={["2027-01-05", "2027-01-05T09:30"]}
            ends={["2027-01-06", ""]}
            defaultView="agenda"
            defaultDate="2027-01-05"
            timeZone="Asia/Kolkata"
        />,
    );

    expect(
        [
            ...box.querySelectorAll("[data-slot=event-calendar-agenda] [data-slot=event-calendar-event] > :first-child"),
        ].map((name) => name.textContent),
    ).toEqual([
        "Release, Jan 5 – 6, 2027, All day",
        "Review, Tuesday, January 5, 2027, 9:30 AM – 10:30 AM",
        "Release, Jan 5 – 6, 2027, All day",
    ]);
});

test("Home and End go to the first and the last hour of a day", async () => {
    const box = draw(
        <EventCalendar
            events={[]}
            defaultView="day"
            defaultDate="2027-01-05"
            hours={[6, 20]}
            timeZone="UTC"
            onSlotClick={() => undefined}
        />,
    );

    act(() =>
        box
            .querySelector<HTMLElement>("[data-slot=event-calendar-slot][tabindex='0']")
            ?.focus(),
    );
    await press("{End}");
    expect(document.activeElement?.getAttribute("data-place")).toBe("0 19");
    await press("{Home}");

    expect(document.activeElement?.getAttribute("data-place")).toBe("0 6");
});

test("the title and the buttons of the views take words of the app", () => {
    const box = draw(
        <EventCalendar events={[]}>
            <EventCalendarTitle>Plans</EventCalendarTitle>
            <EventCalendarPrevious>Earlier</EventCalendarPrevious>
            <EventCalendarNext label="Later" />
            <EventCalendarToday label="Now" />
            <EventCalendarToday>This day</EventCalendarToday>
            <EventCalendarNext>{false}</EventCalendarNext>
        </EventCalendar>,
    );

    const buttons = [...box.querySelectorAll("button")];

    expect(buttons.map((button) => button.textContent)).toEqual([
        "Earlier",
        "Later",
        "Now",
        "This day",
        "",
    ]);
    expect(buttons.map((button) => button.getAttribute("aria-label"))).toEqual([
        null,
        null,
        null,
        null,
        "Next",
    ]);
    expect(box.querySelector("h2")?.textContent).toBe("Plans");
});

test("Escape in the layer of the other events gives the focus back to its button", async () => {
    const box = draw(
        <EventCalendar
            events={events}
            defaultDate="2027-01-04"
            timeZone="UTC"
            onEventClick={() => undefined}
        />,
    );
    await stylePage();
    const more = [...box.querySelectorAll("button")].find(
        (one) => one.textContent === "+1 more",
    ) as HTMLButtonElement;

    more.focus();
    await press("{Enter}");
    await expect
        .poll(() => document.activeElement?.closest("[popover]"))
        .not.toBeNull();
    // The classes of the layer.
    await stylePage();
    await press("{Escape}");

    await expect.poll(() => box.querySelector("[popover]")).toBeNull();
    expect(document.activeElement).toBe(more);
});

test("the app says how many events a day shows, and draws them", () => {
    const box = draw(
        <EventCalendar
            events={events}
            defaultDate="2027-01-04"
            timeZone="UTC"
            maxEvents={1}
            renderEvent={({ title }) => <em>{title.toUpperCase()}</em>}
        />,
    );

    expect(
        [...box.querySelectorAll("button")].some(
            (one) => one.textContent === "+3 more",
        ),
    ).toBe(true);
    const drawn = new Set(
        [...box.querySelectorAll("em")].map((one) => one.textContent),
    );
    expect(drawn).toEqual(new Set(["DOCS REVIEW", "CODE FREEZE", "CHECK A"]));
});

test.each([
    [{}, "Events"],
    [{ label: "Team plans" }, "Team plans"],
    [{ "aria-label": "Team plans" }, "Team plans"],
])("the calendar with %j is named %s", (names, name) => {
    const box = draw(
        <EventCalendar
            {...names}
            events={events}
            defaultDate="2027-01-04"
            timeZone="UTC"
        />,
    );

    expect(box.querySelector("[data-slot=event-calendar]")?.ariaLabel).toBe(
        name,
    );
});

test("a line of a whole day has no time", async () => {
    const box = draw(
        <EventCalendar
            events={[
                { id: "a", title: "Freeze", start: "2027-01-05", allDay: true },
                { id: "b", title: "Review", start: "2027-01-05T09:00:00Z" },
            ]}
            defaultDate="2027-01-04"
            timeZone="UTC"
            maxEvents={1}
        />,
    );
    await click(named(box, "+1 more"));

    expect(
        [
            ...document.querySelectorAll("[data-slot=popover-content] [data-slot=event-calendar-event] > [aria-hidden]"),
        ].map((line) => line.textContent),
    ).toEqual(["Freeze", "9 AMReview"]);
});

test.each(["fa", "th"])(
    "the days of a week in %s are of the year its month has",
    (locale) => {
        const box = draw(
            <EventCalendar
                events={[]}
                defaultView="week"
                defaultDate="2027-01-05"
                timeZone="UTC"
                locale={locale}
            />,
        );

        expect(box.querySelector("h2")?.textContent).toContain(
            new Intl.NumberFormat(locale, { useGrouping: false }).format(2027),
        );
    },
);

test("a day from a server scrolls to its first event in the zone of the browser", async () => {
    const zone = vi
        .spyOn(Intl.DateTimeFormat.prototype, "resolvedOptions")
        .mockReturnValue({
            timeZone: "Asia/Tokyo",
        } as Intl.ResolvedDateTimeFormatOptions);
    const node = (
        <EventCalendar
            events={[
                { id: "a", title: "Review", start: "2027-01-05T05:00:00Z" },
            ]}
            defaultView="day"
            defaultDate="2027-01-05"
        />
    );
    const box = document.createElement("div");
    box.innerHTML = renderToString(node);
    document.body.append(box);
    await stylePage();
    act(() => {
        roots.push(hydrateRoot(box, node));
    });
    zone.mockRestore();

    // It is at 14:00 there, and an hour is 48px high.
    expect(
        box.querySelector("[data-slot=event-calendar-time] [data-slot=scroll-area]")
            ?.scrollTop,
    ).toBe(14 * 48 - 8);
});

test("a long title wraps in the agenda, and is cut in the month", async () => {
    const title = "A long planning meeting about the next version of the docs";
    const event = { ...events[0]!, title };
    /** Draws a view, and gives the words of the title in it. */
    const drawn = async (view: "agenda" | "month"): Promise<HTMLElement> => {
        const box = draw(
            <EventCalendar
                events={[event]}
                defaultView={view}
                defaultDate="2027-01-05"
                timeZone="UTC"
            />,
            view === "agenda" ? 343 : 900,
        );
        await stylePage();

        return [...box.querySelectorAll("span")].find(
            (words) => words.textContent === title,
        )!;
    };

    const row = await drawn("agenda");
    expect(row.scrollWidth).toBeLessThanOrEqual(row.clientWidth);
    expect(row.offsetHeight).toBeGreaterThan(30);

    const line = await drawn("month");
    expect(line.scrollWidth).toBeGreaterThan(line.clientWidth);
    expect(line.offsetHeight).toBeLessThan(20);
});

test("events that come later scroll a day to the first one, unless it is in view or the reader has scrolled", async () => {
    /** Draws a day with an event at an hour, or with none. */
    const at = (hour?: string) => (
        <EventCalendar
            events={
                hour === undefined
                    ? []
                    : [
                          {
                              id: "a",
                              title: "Review",
                              start: `2027-01-05T${hour}:00:00Z`,
                          },
                      ]
            }
            defaultView="day"
            defaultDate="2027-01-05"
            timeZone="UTC"
        />
    );
    /** Draws an empty day, and gives its hours and a way to draw another. */
    const empty = () => {
        const box = draw(at());
        const root = roots.at(-1)!;
        const hours = box.querySelector("[data-slot=event-calendar-time] [data-slot=scroll-area]")!;

        return {
            hours,
            redraw: (hour: string) => {
                act(() => root.render(at(hour)));
            },
        };
    };

    // The styles are those of what is drawn.
    draw(at());
    await stylePage();

    // An hour is 48px high.
    const early = empty();
    expect(early.hours.scrollTop).toBe(8 * 48 - 8);
    early.redraw("03");
    expect(early.hours.scrollTop).toBe(3 * 48 - 8);
    early.redraw("01");
    expect(early.hours.scrollTop).toBe(3 * 48 - 8);

    const seen = empty();
    seen.redraw("10");
    expect(seen.hours.scrollTop).toBe(8 * 48 - 8);

    const scrolled = empty();
    scrolled.hours.scrollTop = 600;
    scrolled.redraw("03");
    expect(scrolled.hours.scrollTop).toBe(600);
});
