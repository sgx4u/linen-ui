import { expect, test } from "vitest";
import {
    eventCalendarDefinition,
    eventCalendarEventClassName,
} from "../event-calendar-definition.js";
import {
    barsOfWeek,
    blocksOfDay,
    daysOfWeek,
    eventsOfDay,
    isLong,
    minutesIn,
    momentOf,
    placeEvents,
    weeksOfMonth,
    type EventCalendarEventDataType,
} from "../event-layout.js";
import fixture from "./event-calendar.fixture.json" with { type: "json" };

const event = (
    id: string,
    start: string,
    end: string,
    allDay = false,
): EventCalendarEventDataType => ({ id, title: id, start, end, allDay });

const block = (
    events: readonly EventCalendarEventDataType[],
    day: string,
    timeZone = "UTC",
) =>
    blocksOfDay({
        items: placeEvents(events, timeZone),
        day,
        hours: [0, 24],
        timeZone,
    });

test("the generated schema matches the Definition", () => {
    expect(eventCalendarDefinition.schema).toEqual(fixture.schema);
});

test("a tone fills bars and blocks, not lines", () => {
    expect(
        eventCalendarEventClassName({ layout: "bar", color: "warn" }),
    ).toContain("bg-warn-accent");
    expect(
        eventCalendarEventClassName({ layout: "line", color: "warn" }),
    ).not.toContain("bg-warn");
});

test("an event that ends at midnight stays on its own day", () => {
    const [item] = placeEvents(
        [event("a", "2027-01-04T22:00:00Z", "2027-01-05T00:00:00Z")],
        "UTC",
    );

    expect([item?.firstDay, item?.lastDay]).toEqual([
        "2027-01-04",
        "2027-01-04",
    ]);
});

test("whole days count their last day", () => {
    const [item] = placeEvents(
        [event("a", "2027-01-04", "2027-01-06", true)],
        "America/New_York",
    );

    expect([item?.firstDay, item?.lastDay]).toEqual([
        "2027-01-04",
        "2027-01-06",
    ]);
    expect(isLong(item as NonNullable<typeof item>)).toBe(true);
});

test("the time zone says which day a moment is on", () => {
    const events = [event("a", "2027-01-04T20:00:00Z", "2027-01-04T21:00:00Z")];

    expect(placeEvents(events, "Asia/Kolkata")[0]?.firstDay).toBe("2027-01-05");
    expect(placeEvents(events, "UTC")[0]?.firstDay).toBe("2027-01-04");
});

test("events that start together keep the longer first, and a bad date is left out", () => {
    const placed = placeEvents(
        [
            event("short", "2027-01-04T09:00:00Z", "2027-01-04T10:00:00Z"),
            event("long", "2027-01-04T09:00:00Z", "2027-01-04T12:00:00Z"),
            event("bad", "soon", "later"),
        ],
        "UTC",
    );

    expect(placed.map(({ event: { id } }) => id)).toEqual(["long", "short"]);
});

test("months and weeks start where asked", () => {
    expect(weeksOfMonth("2027-01-15", 1)[0]?.[0]).toBe("2026-12-28");
    expect(weeksOfMonth("2027-01-15", 7)[0]?.[0]).toBe("2026-12-27");
    expect(daysOfWeek("2027-01-03", 1)[0]).toBe("2026-12-28");
    expect(daysOfWeek("2027-01-03", 7)[0]).toBe("2027-01-03");
});

test("bars span the days of one week and say when they go on", () => {
    const items = placeEvents(
        [
            event("timed", "2027-01-05T09:00:00Z", "2027-01-05T10:00:00Z"),
            event("over", "2027-01-08", "2027-01-12", true),
        ],
        "UTC",
    );
    const first = barsOfWeek(items, daysOfWeek("2027-01-04", 1));
    const second = barsOfWeek(items, daysOfWeek("2027-01-11", 1));

    expect(
        first.map(({ item, from, to, lane }) => [
            item.event.id,
            from,
            to,
            lane,
        ]),
    ).toEqual([
        ["over", 4, 6, 0],
        ["timed", 1, 1, 0],
    ]);
    expect(first[0]).toMatchObject({
        continuesBefore: false,
        continuesAfter: true,
    });
    expect(second[0]).toMatchObject({ from: 0, to: 1, continuesBefore: true });
    expect(eventsOfDay(items, "2027-01-12")).toHaveLength(1);
});

test("overlapping events share the width, and touching ones do not", () => {
    const blocks = block(
        [
            event("a", "2027-01-04T09:00:00Z", "2027-01-04T11:00:00Z"),
            event("b", "2027-01-04T10:00:00Z", "2027-01-04T12:00:00Z"),
            event("c", "2027-01-04T12:00:00Z", "2027-01-04T13:00:00Z"),
        ],
        "2027-01-04",
    );

    expect(blocks.map(({ lane, laneCount }) => [lane, laneCount])).toEqual([
        [0, 2],
        [1, 2],
        [0, 1],
    ]);
});

test("an event across midnight is cut into its two days", () => {
    const events = [event("a", "2027-01-04T23:00:00Z", "2027-01-05T01:00:00Z")];

    expect(block(events, "2027-01-04")[0]).toMatchObject({
        top: 23 / 24,
        height: 1 / 24,
    });
    expect(block(events, "2027-01-05")[0]).toMatchObject({
        top: 0,
        height: 1 / 24,
    });
});

test("hours outside the grid are cut off", () => {
    const items = placeEvents(
        [
            event("early", "2027-01-04T07:00:00Z", "2027-01-04T08:00:00Z"),
            event("part", "2027-01-04T07:00:00Z", "2027-01-04T10:00:00Z"),
        ],
        "UTC",
    );
    const blocks = blocksOfDay({
        items,
        day: "2027-01-04",
        hours: [8, 18],
        timeZone: "UTC",
    });

    // One that ends as the hours start is not in them.
    expect(blocks).toHaveLength(1);
    expect(blocks[0]).toMatchObject({ top: 0, height: 0.2 });
});

test("a day the clock jumps forward keeps the wall clock", () => {
    const zone = "America/New_York";
    // 2027-03-14 skips 2:00 to 3:00.
    const [one] = block(
        [event("a", "2027-03-14T01:30:00-05:00", "2027-03-14T03:30:00-04:00")],
        "2027-03-14",
        zone,
    );

    expect(one).toMatchObject({ top: 1.5 / 24, height: 2 / 24 });
    expect(minutesIn(momentOf("2027-03-14", 2, zone).getTime(), zone)).toBe(
        180,
    );
});

test("a clock that goes back does not turn an event upside down", () => {
    // 2027-11-07 repeats 1:00 to 2:00.
    const [one] = block(
        [event("a", "2027-11-07T01:50:00-04:00", "2027-11-07T01:10:00-05:00")],
        "2027-11-07",
        "America/New_York",
    );

    expect(one?.height).toBeCloseTo(30 / 1440);
});

test("an all-day event with no end takes its one day", () => {
    const [item] = placeEvents(
        [{ id: "a", title: "a", start: "2027-01-04", allDay: true }],
        "UTC",
    );

    expect([item?.firstDay, item?.lastDay]).toEqual([
        "2027-01-04",
        "2027-01-04",
    ]);
});

test("an event with an end that is no date is left out", () => {
    expect(
        placeEvents([event("a", "2027-01-04T09:00:00Z", "soon")], "UTC"),
    ).toEqual([]);
});

test("an event takes a Date as its start and its end", () => {
    const [item] = placeEvents(
        [
            {
                id: "a",
                title: "a",
                start: new Date("2027-01-04T09:00:00Z"),
                end: new Date("2027-01-04T10:00:00Z"),
            },
        ],
        "Asia/Kolkata",
    );

    expect([item?.firstDay, (item?.end ?? 0) - (item?.start ?? 0)]).toEqual([
        "2027-01-04",
        3_600_000,
    ]);
});

test("a timed event with no end takes an hour", () => {
    const [item] = placeEvents(
        [{ id: "a", title: "a", start: "2027-01-04T09:00:00Z" }],
        "UTC",
    );

    expect((item?.end ?? 0) - (item?.start ?? 0)).toBe(3_600_000);
});

test("a time with no offset is one of the time zone of the calendar", () => {
    const [item] = placeEvents(
        [event("a", "2027-01-04T09:30", "2027-01-04T10:00:00")],
        "Asia/Kolkata",
    );

    expect([item?.start, item?.end]).toEqual([
        Date.parse("2027-01-04T04:00:00Z"),
        Date.parse("2027-01-04T04:30:00Z"),
    ]);
});

test("a moment that ends an all-day event is not part of it", () => {
    const [item] = placeEvents(
        [event("a", "2027-01-04", "2027-01-06T00:00:00Z", true)],
        "UTC",
    );

    expect(item?.lastDay).toBe("2027-01-05");
});

test("an event of a day or more is not in the column of a day", () => {
    const events = [event("a", "2027-01-04T09:00:00Z", "2027-01-05T09:00:00Z")];

    expect(block(events, "2027-01-04")).toEqual([]);
});

test("only events that start on one day have the long one on top", () => {
    const night = event(
        "night",
        "2027-01-04T23:00:00Z",
        "2027-01-05T01:00:00Z",
    );
    const lanes = (long: EventCalendarEventDataType) =>
        barsOfWeek(
            placeEvents([night, long], "UTC"),
            daysOfWeek("2027-01-04", 1),
        ).map(({ item, lane }) => [item.event.id, lane]);

    expect(lanes(event("long", "2027-01-04", "2027-01-06", true))).toEqual([
        ["long", 0],
        ["night", 1],
    ]);
    expect(lanes(event("long", "2027-01-05", "2027-01-06", true))).toEqual([
        ["long", 1],
        ["night", 0],
    ]);
});
