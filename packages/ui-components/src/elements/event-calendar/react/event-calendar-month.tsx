/**
 * The month of an EventCalendar: its weeks, the events on their days, and on a
 * narrow box the events of the chosen day under it.
 */

import {
    useLayoutEffect,
    useRef,
    useState,
    type CSSProperties,
    type ReactElement,
} from "react";
import { isRtl } from "linen-ui";
import { getWeekdayNames, type WeekdayType } from "@sgx4u/date-time";
import {
    addDays,
    dayOfKey,
    formatDay,
    formatNumber,
} from "../../calendar/core/calendar-days.js";
import {
    eventCalendarDotClassName,
    eventCalendarPartClassName,
} from "../core/event-calendar-definition.js";
import {
    barsOfWeek,
    eventsOfDay,
    isLong,
    momentOf,
    weeksOfMonth,
} from "../core/event-layout.js";
import { Button } from "../../button/react/button.js";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "../../popover/react/popover.js";
import { fullDay, useEventCalendar } from "./event-calendar-context.js";
import { EventCalendarEvent } from "./event-calendar-event.js";

/** The room for the number of a day, then for each row of events, in rem. */
const numberRoom = 1.875;
const laneRoom = 1.625;

/** Draws the grid of the days of the month of the chosen day. */
export function EventCalendarMonth(): ReactElement {
    const {
        items,
        date,
        setDate,
        today,
        timeZone,
        locale,
        weekStart,
        maxEvents,
        labels,
        onSlotClick,
    } = useEventCalendar("EventCalendarView");
    const grid = useRef<HTMLDivElement>(null);
    const list = useRef<HTMLDivElement>(null);
    // Counts the moves of the keys, after each of which the day gets focus.
    const [moves, setMoves] = useState(0);
    useLayoutEffect(() => {
        if (moves === 0) return;

        grid.current?.querySelector<HTMLElement>("[tabindex='0']")?.focus();
    }, [moves]);
    const weeks = weeksOfMonth(date, weekStart);
    const month = date.slice(0, 7);
    /** Gives the names of the days of the week. */
    const names = (width: "long" | "short"): string[] =>
        getWeekdayNames({
            locale,
            width,
            weekStartsOn: weekStart as WeekdayType,
        }) as string[];
    const long = names("long");
    const chosen = eventsOfDay(items, date);
    /** Asks for a new event of a whole day. */
    const slotOf = (day: string): void => {
        onSlotClick?.({
            start: momentOf(day, 0, timeZone),
            end: momentOf(addDays(day, 1), 0, timeZone),
            allDay: true,
        });
    };

    return (
        <>
            <div
                data-slot="event-calendar-month"
                ref={grid}
                role="grid"
                aria-label={formatDay(date, locale, {
                    month: "long",
                    year: "numeric",
                })}
                className={eventCalendarPartClassName("month")}
                style={
                    {
                        "--cell-height": `${String(numberRoom + maxEvents * laneRoom + 1.625)}rem`,
                    } as CSSProperties
                }
                onKeyDown={(event) => {
                    if (event.altKey || event.ctrlKey || event.metaKey) return;

                    const from = (event.target as HTMLElement).dataset["day"];
                    if (from === undefined) return;

                    const day = dayOfKey({
                        key: event.key,
                        day: from,
                        weekStart,
                        shiftKey: event.shiftKey,
                        rightToLeft: isRtl(event.currentTarget),
                    });
                    if (day === undefined) return;

                    event.preventDefault();
                    setDate(day);
                    setMoves(moves + 1);
                }}
            >
                <div
                    role="row"
                    className={eventCalendarPartClassName("weekdays")}
                >
                    {names("short").map((name, index) => (
                        <div
                            key={name}
                            role="columnheader"
                            aria-label={long[index]}
                            className={eventCalendarPartClassName("weekday")}
                        >
                            {name}
                        </div>
                    ))}
                </div>
                {weeks.map((week) => {
                    const bars = barsOfWeek(items, week);

                    return (
                        <div
                            key={week[0]}
                            role="row"
                            className={eventCalendarPartClassName("row")}
                        >
                            {week.map((day, column) => {
                                const onDay = eventsOfDay(items, day);
                                const hidden = bars.filter(
                                    (bar) =>
                                        bar.lane >= maxEvents &&
                                        bar.from <= column &&
                                        bar.to >= column,
                                ).length;

                                return (
                                    <div
                                        key={day}
                                        data-slot="event-calendar-cell"
                                        data-outside={
                                            !day.startsWith(month) || undefined
                                        }
                                        data-chosen={day === date || undefined}
                                        role="gridcell"
                                        aria-selected={day === date}
                                        className={eventCalendarPartClassName("cell")}
                                    >
                                        <button
                                            type="button"
                                            data-slot="event-calendar-day"
                                            data-day={day}
                                            tabIndex={day === date ? 0 : -1}
                                            aria-current={
                                                day === today
                                                    ? "date"
                                                    : undefined
                                            }
                                            aria-label={
                                                onDay.length === 0
                                                    ? fullDay(day, locale)
                                                    : `${fullDay(day, locale)}, ${String(onDay.length)} ${labels.events}`
                                            }
                                            className={`${eventCalendarPartClassName("dayNumber")} ${eventCalendarPartClassName("dayNumberPress")} ${day.startsWith(month) ? "" : eventCalendarPartClassName("outsideNumber")}`}
                                            onClick={() => {
                                                setDate(day);
                                                // A narrow box chooses the day and lists it.
                                                if (
                                                    list.current?.checkVisibility() !==
                                                    true
                                                ) {
                                                    slotOf(day);
                                                }
                                            }}
                                        >
                                            {formatNumber(
                                                Number(day.slice(8)),
                                                locale,
                                            )}
                                        </button>
                                        {bars
                                            .filter(
                                                (bar) =>
                                                    bar.from === column &&
                                                    bar.lane < maxEvents,
                                            )
                                            .map((bar) => (
                                                <div
                                                    key={bar.item.event.id}
                                                    className={eventCalendarPartClassName("bar")}
                                                    style={{
                                                        insetInlineStart: 2,
                                                        top: `${String(numberRoom + bar.lane * laneRoom)}rem`,
                                                        width: `calc(${String((bar.to - bar.from + 1) * 100)}% + ${String(bar.to - bar.from - 4)}px)`,
                                                    }}
                                                >
                                                    <EventCalendarEvent
                                                        event={bar.item.event}
                                                        layout={
                                                            isLong(bar.item) ||
                                                            bar.item
                                                                .firstDay !==
                                                                bar.item.lastDay
                                                                ? "bar"
                                                                : "line"
                                                        }
                                                        className={[
                                                            bar.continuesBefore &&
                                                                "rounded-s-none border-s-0",
                                                            bar.continuesAfter &&
                                                                "rounded-e-none",
                                                        ]
                                                            .filter(Boolean)
                                                            .join(" ")}
                                                    />
                                                </div>
                                            ))}
                                        {hidden > 0 && (
                                            <Popover>
                                                <PopoverTrigger
                                                    variant="ghost"
                                                    size="xs"
                                                    className={eventCalendarPartClassName("more")}
                                                >
                                                    <MoreWords
                                                        words={labels.more}
                                                        count={hidden}
                                                    />
                                                </PopoverTrigger>
                                                <PopoverContent
                                                    aria-label={fullDay(
                                                        day,
                                                        locale,
                                                    )}
                                                    className={eventCalendarPartClassName("popover")}
                                                >
                                                    <p className="px-1 text-sm font-medium">
                                                        {fullDay(day, locale)}
                                                    </p>
                                                    {onDay.map(({ event }) => (
                                                        <EventCalendarEvent
                                                            key={event.id}
                                                            event={event}
                                                            layout="line"
                                                            className="h-7"
                                                        />
                                                    ))}
                                                </PopoverContent>
                                            </Popover>
                                        )}
                                        <span
                                            aria-hidden="true"
                                            className={eventCalendarPartClassName("dots")}
                                        >
                                            {onDay.slice(0, 3).map((item) => (
                                                <span
                                                    key={item.event.id}
                                                    className={eventCalendarDotClassName(
                                                        item.event.color,
                                                    )}
                                                />
                                            ))}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    );
                })}
            </div>
            <div
                data-slot="event-calendar-day-list"
                ref={list}
                className={eventCalendarPartClassName("dayList")}
            >
                <p className={eventCalendarPartClassName("dayListTitle")}>
                    {fullDay(date, locale)}
                </p>
                {chosen.map(({ event }) => (
                    <EventCalendarEvent key={event.id} event={event} />
                ))}
                {chosen.length === 0 && (
                    <p className="text-muted-foreground">{labels.empty}</p>
                )}
                {onSlotClick !== undefined && (
                    <Button
                        variant="outline"
                        size="sm"
                        className="self-start"
                        onClick={() => {
                            slotOf(date);
                        }}
                    >
                        {labels.add}
                    </Button>
                )}
            </div>
        </>
    );
}

/** Draws how many more events a day has. */
function MoreWords({
    words,
    count,
}: {
    /** The words, with `{count}` for the number. */
    readonly words: string;
    /** The number. */
    readonly count: number;
}): ReactElement {
    return (
        <span>
            {words.split(/(\+?\{count\})/).map((part, place) =>
                part.endsWith("{count}") ? (
                    // Or right-to-left text draws the plus after the number.
                    <span key={place} dir="ltr">
                        {part.replace("{count}", String(count))}
                    </span>
                ) : (
                    part
                ),
            )}
        </span>
    );
}
