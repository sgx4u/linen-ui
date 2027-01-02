/**
 * The week and the day of an EventCalendar: whole days on top, then the hours
 * with the events placed by their times.
 */

import { useLayoutEffect, useRef, useState, type ReactElement } from "react";
import { isRtl } from "linen-ui";
import { addDays, formatNumber } from "../../calendar/core/calendar-days.js";
import { eventCalendarPartClassName } from "../core/event-calendar-definition.js";
import {
    barsOfWeek,
    blocksOfDay,
    daysOfWeek,
    dayIn,
    eventsOfDay,
    isLong,
    minutesIn,
    momentOf,
} from "../core/event-layout.js";
import { ScrollArea } from "../../scroll-area/react/scroll-area.js";
import {
    fullDay,
    hourText,
    timeText,
    useEventCalendar,
} from "./event-calendar-context.js";
import { EventCalendarEvent } from "./event-calendar-event.js";

/** The height of one hour, and of one row of whole days, in rem. */
const hourRoom = 3;
const laneRoom = 1.625;
/** The hour a grid scrolls to when its days have no timed event. */
const firstSeen = 8;

/** Draws the hours of the chosen day, or of its week. */
export function EventCalendarTime(): ReactElement {
    const {
        items,
        view,
        date,
        today,
        now,
        timeZone,
        locale,
        weekStart,
        hours: [firstHour, lastHour],
        labels,
        onSlotClick,
    } = useEventCalendar("EventCalendarView");
    const region = useRef<HTMLDivElement>(null);
    /** The days it was scrolled for, whether they had an event, and where to. */
    const scrolled = useRef({ key: "", hadEvents: false, top: 0 });
    const days = view === "week" ? daysOfWeek(date, weekStart) : [date];
    const count = days.length;
    const hours = Array.from(
        { length: lastHour - firstHour },
        (_, index) => firstHour + index,
    );
    const [cursor, setCursor] = useState({ day: date, hour: firstSeen });
    // The one hour the Tab key goes to is always one that is shown.
    const stopDay = days.includes(cursor.day) ? cursor.day : date;
    const stopHour = Math.min(Math.max(cursor.hour, firstHour), lastHour - 1);
    const timed = days.flatMap((day) =>
        eventsOfDay(items, day)
            .filter((item) => !isLong(item))
            .map((item) =>
                item.firstDay === day ? minutesIn(item.start, timeZone) : 0,
            ),
    );
    const hasEvents = timed.length > 0;
    const from = hasEvents ? Math.min(...timed) : firstSeen * 60;
    // A page of a server learns the time zone of the browser late.
    const key = `${view} ${days[0] as string} ${timeZone}`;
    useLayoutEffect(() => {
        const box = region.current;
        const last = scrolled.current;
        const isSame = last.key === key;
        // Events can come later. A reader who has scrolled stays there.
        if (
            box === null ||
            (isSame &&
                (last.hadEvents || !hasEvents || box.scrollTop !== last.top))
        )
            return;

        const column = box.querySelector<HTMLElement>("[data-slot=event-calendar-column]") as HTMLElement;
        const share = (from / 60 - firstHour) / (lastHour - firstHour);
        const top = column.offsetHeight * Math.max(share, 0) - 8;
        const isInView =
            top >= box.scrollTop && top < box.scrollTop + box.clientHeight;
        if (!isSame || !isInView) box.scrollTop = top;
        scrolled.current = { key, hadEvents: hasEvents, top: box.scrollTop };
    });
    const bars = barsOfWeek(items.filter(isLong), days);
    const lanes = Math.max(1, ...bars.map((bar) => bar.lane + 1));
    const nowDay = now === 0 ? "" : dayIn(now, timeZone);
    const nowShare =
        now === 0
            ? 0
            : (minutesIn(now, timeZone) - firstHour * 60) /
              ((lastHour - firstHour) * 60);
    /** Gives the short name of the day of the week. */
    const weekday = (day: string): string =>
        new Intl.DateTimeFormat(locale, {
            weekday: "short",
            timeZone: "UTC",
        }).format(new Date(day));
    const columns = `4rem repeat(${String(count)}, minmax(0, 1fr))`;
    const track = `repeat(${String(count)}, minmax(0, 1fr))`;

    return (
        <div
            data-slot="event-calendar-time"
            className={eventCalendarPartClassName("time")}
        >
            <ScrollArea
                ref={region}
                label={labels[view]}
                orientation="both"
                height={576}
                className="rounded-[inherit]"
            >
                <div
                    className={eventCalendarPartClassName("grid")}
                    style={{
                        gridTemplateColumns: columns,
                        minWidth: count > 1 ? "36rem" : undefined,
                    }}
                >
                    <div className={eventCalendarPartClassName("head")}>
                        <div className={eventCalendarPartClassName("corner")} />
                        {days.map((day) => (
                            <div
                                key={day}
                                className={eventCalendarPartClassName("columnHead")}
                                aria-hidden="true"
                            >
                                <span>{weekday(day)}</span>
                                <span
                                    data-today={day === today || undefined}
                                    className={eventCalendarPartClassName("columnNumber")}
                                >
                                    {formatNumber(Number(day.slice(8)), locale)}
                                </span>
                            </div>
                        ))}
                        <div
                            className={eventCalendarPartClassName("allDayLabel")}
                        >
                            {labels.allDay}
                        </div>
                        <div
                            data-slot="event-calendar-all-day"
                            className={eventCalendarPartClassName("allDayTrack")}
                            style={{
                                height: `${String(lanes * laneRoom + 0.5)}rem`,
                            }}
                        >
                            <div
                                className={eventCalendarPartClassName("allDayCells")}
                                style={{ gridTemplateColumns: track }}
                            >
                                {days.map((day) =>
                                    onSlotClick === undefined ? (
                                        <div key={day} className="border-s" />
                                    ) : (
                                        <button
                                            key={day}
                                            type="button"
                                            aria-label={`${labels.newEvent}, ${fullDay(day, locale)}, ${labels.allDay}`}
                                            className={`border-s ${eventCalendarPartClassName("slotPress")}`}
                                            onClick={() => {
                                                onSlotClick({
                                                    start: momentOf(
                                                        day,
                                                        0,
                                                        timeZone,
                                                    ),
                                                    end: momentOf(
                                                        addDays(day, 1),
                                                        0,
                                                        timeZone,
                                                    ),
                                                    allDay: true,
                                                });
                                            }}
                                        />
                                    ),
                                )}
                            </div>
                            <ul
                                data-slot="event-calendar-all-day-list"
                                aria-label={labels.allDay}
                            >
                                {bars.map((bar) => (
                                    <li
                                        key={bar.item.event.id}
                                        data-slot="event-calendar-all-day-item"
                                        className="absolute z-10 h-6"
                                        style={{
                                            insetInlineStart: `calc(${String((bar.from / count) * 100)}% + 2px)`,
                                            width: `calc(${String(((bar.to - bar.from + 1) / count) * 100)}% - 4px)`,
                                            top: `${String(bar.lane * laneRoom + 0.25)}rem`,
                                        }}
                                    >
                                        <EventCalendarEvent
                                            event={bar.item.event}
                                            layout="bar"
                                        />
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                    <div
                        aria-hidden="true"
                        className={eventCalendarPartClassName("hourAxis")}
                    >
                        {hours.map((hour, index) => (
                            <div
                                key={hour}
                                className={eventCalendarPartClassName("hourLabel")}
                            >
                                {index > 0 && (
                                    <span
                                        className={eventCalendarPartClassName("hourText")}
                                    >
                                        {hourText(hour, locale)}
                                    </span>
                                )}
                            </div>
                        ))}
                    </div>
                    {days.map((day, column) => (
                        <div
                            key={day}
                            data-slot="event-calendar-column"
                            className={eventCalendarPartClassName("column")}
                            style={{
                                height: `${String(hours.length * hourRoom)}rem`,
                            }}
                        >
                            {hours.map((hour) =>
                                onSlotClick === undefined ? (
                                    <div
                                        key={hour}
                                        className={eventCalendarPartClassName("slot")}
                                    />
                                ) : (
                                    <button
                                        key={hour}
                                        type="button"
                                        data-slot="event-calendar-slot"
                                        data-place={`${String(column)} ${String(hour)}`}
                                        tabIndex={
                                            day === stopDay && hour === stopHour
                                                ? 0
                                                : -1
                                        }
                                        aria-label={`${labels.newEvent}, ${fullDay(day, locale)}, ${timeText(momentOf(day, hour, timeZone).getTime(), locale, timeZone)}`}
                                        className={`${eventCalendarPartClassName("slot")} ${eventCalendarPartClassName("slotPress")}`}
                                        onClick={() => {
                                            setCursor({ day, hour });
                                            const start = momentOf(
                                                day,
                                                hour,
                                                timeZone,
                                            );
                                            onSlotClick({
                                                start,
                                                end: new Date(
                                                    start.getTime() + 3_600_000,
                                                ),
                                                allDay: false,
                                            });
                                        }}
                                        onKeyDown={(event) => {
                                            if (
                                                event.altKey ||
                                                event.ctrlKey ||
                                                event.metaKey
                                            )
                                                return;

                                            const forward = isRtl(
                                                event.currentTarget,
                                            )
                                                ? -1
                                                : 1;
                                            const step = {
                                                ArrowUp: [0, -1],
                                                ArrowDown: [0, 1],
                                                ArrowRight: [forward, 0],
                                                ArrowLeft: [-forward, 0],
                                                Home: [0, firstHour - hour],
                                                End: [0, lastHour - 1 - hour],
                                            }[event.key];
                                            if (step === undefined) return;

                                            event.preventDefault();
                                            const [across, down] = step as [
                                                number,
                                                number,
                                            ];
                                            const nextColumn = column + across;
                                            const nextHour = hour + down;
                                            const next =
                                                region.current?.querySelector<HTMLElement>(
                                                    `[data-place="${String(nextColumn)} ${String(nextHour)}"]`,
                                                );
                                            if (next === null) return;

                                            setCursor({
                                                day: days[nextColumn] as string,
                                                hour: nextHour,
                                            });
                                            next?.focus();
                                        }}
                                    />
                                ),
                            )}
                            <ul
                                data-slot="event-calendar-blocks"
                                aria-label={fullDay(day, locale)}
                                className={eventCalendarPartClassName("blocks")}
                            >
                                {blocksOfDay({
                                    items,
                                    day,
                                    hours: [firstHour, lastHour],
                                    timeZone,
                                }).map((block) => (
                                    <li
                                        key={block.item.event.id}
                                        data-slot="event-calendar-block"
                                        className={eventCalendarPartClassName("block")}
                                        style={{
                                            top: `${String(block.top * 100)}%`,
                                            height: `${String(block.height * 100)}%`,
                                            insetInlineStart: `${String((block.lane / block.laneCount) * 100)}%`,
                                            width: `${String(100 / block.laneCount)}%`,
                                        }}
                                    >
                                        <EventCalendarEvent
                                            event={block.item.event}
                                            layout="block"
                                        />
                                    </li>
                                ))}
                            </ul>
                            {day === nowDay &&
                                nowShare >= 0 &&
                                nowShare <= 1 && (
                                    <div
                                        data-slot="event-calendar-now"
                                        aria-hidden="true"
                                        className={eventCalendarPartClassName("nowLine")}
                                        style={{
                                            top: `${String(nowShare * 100)}%`,
                                        }}
                                    />
                                )}
                        </div>
                    ))}
                </div>
            </ScrollArea>
        </div>
    );
}
