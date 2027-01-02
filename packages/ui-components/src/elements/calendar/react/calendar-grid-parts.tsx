/**
 * The Parts of the days of one month of a calendar.
 */

import {
    useLayoutEffect,
    useRef,
    type ComponentPropsWithRef,
    type ReactElement,
    type ReactNode,
} from "react";
import { cn, isRtl } from "linen-ui";
import {
    addDays,
    dayOfKey,
    formatDay,
    formatNumber,
    monthWeeks,
    partsOfDay,
    weekNumberOf,
} from "../core/calendar-days.js";
import {
    calendarCellClassName,
    calendarDayClassName,
    calendarPartClassName,
    calendarWeekdayClassName,
} from "../core/calendar-definition.js";
import { useCalendar } from "./calendar.js";
import { useMonth } from "./calendar-month-parts.js";

/** The Props of a `CalendarGrid`, and every other one of a `table`. */
export type CalendarGridPropsType = Omit<
    ComponentPropsWithRef<"table">,
    "children"
> & {
    /**
     * Draws one day. It is a `CalendarDay` when left out.
     */
    readonly children?: ((day: string) => ReactNode) | undefined;
};

/** The Props of a `CalendarDay`, and every other one of a `button`. */
export type CalendarDayPropsType = ComponentPropsWithRef<"button"> & {
    /** The day, such as `2026-12-26`. */
    readonly day: string;
};

/**
 * Renders the days of a month under the names of the days of the week, and moves
 * through them by the keys. The days of another month slide in from the side it is
 * on.
 *
 * @throws {Error} When it is not inside a `Calendar`.
 * @example
 * <CalendarGrid>
 *     {(day) => <CalendarDay day={day} />}
 * </CalendarGrid>
 * @see {@link CalendarDay}
 */
export function CalendarGrid({
    children = (day) => <CalendarDay day={day} />,
    className,
    onKeyDown,
    ...props
}: CalendarGridPropsType): ReactElement {
    const { weekStart, locale, system, weekLabel, several, placeOf, moveTo } =
        useCalendar("CalendarGrid");
    const month = useMonth("CalendarGrid");
    const days = useRef<HTMLTableSectionElement>(null);
    const last = useRef(month);
    useLayoutEffect(() => {
        const before = last.current;
        last.current = month;
        if (before !== month) {
            slideIn(days.current as HTMLElement, month > before ? 1 : -1);
        }
    }, [month]);
    // The 4th of January 2026 is a Sunday.
    const weekdays = Array.from({ length: 7 }, (_, index) =>
        addDays("2026-01-04", weekStart + index),
    );
    // Some languages have no short names, and whole ones run into each other.
    const isLong = weekdays.some(
        (day) => formatDay(day, locale, { weekday: "short" }).length > 4,
    );

    return (
        <table
            data-slot="calendar-grid"
            role="grid"
            aria-multiselectable={several || undefined}
            aria-label={formatDay(
                month,
                locale,
                { month: "long", year: "numeric" },
                system,
            )}
            {...props}
            className={cn(calendarPartClassName("grid"), className)}
            onKeyDown={(event) => {
                onKeyDown?.(event);
                // Those with one of these are of the browser.
                if (event.altKey || event.ctrlKey || event.metaKey) return;

                // Only the buttons of the days take focus in the table.
                const from = (event.target as HTMLElement).dataset[
                    "day"
                ] as string;
                const day = dayOfKey({
                    key: event.key,
                    day: from,
                    weekStart,
                    shiftKey: event.shiftKey,
                    rightToLeft: isRtl(event.currentTarget),
                    system,
                });
                if (day === undefined) return;

                event.preventDefault();
                moveTo(day);
            }}
        >
            <thead>
                <tr data-slot="calendar-weekdays">
                    {weekLabel !== undefined && (
                        <th
                            data-slot="calendar-week-label"
                            scope="col"
                            aria-label={weekLabel}
                            className={calendarPartClassName("weekNumber")}
                        >
                            #
                        </th>
                    )}
                    {weekdays.map((day) => (
                        <th
                            data-slot="calendar-weekday"
                            key={day}
                            scope="col"
                            abbr={formatDay(day, locale, { weekday: "long" })}
                            className={calendarWeekdayClassName()}
                        >
                            {formatDay(day, locale, {
                                weekday: isLong ? "narrow" : "short",
                            })}
                        </th>
                    ))}
                </tr>
            </thead>
            <tbody ref={days}>
                {monthWeeks(month, weekStart, system).map((week, line) => (
                    <tr
                        data-slot="calendar-week"
                        key={line}
                        className={calendarPartClassName("week")}
                    >
                        {weekLabel !== undefined && (
                            <WeekNumber
                                label={weekLabel}
                                day={week.find((day) => day !== null)}
                            />
                        )}
                        {week.map((day, weekday) => {
                            if (day === null) {
                                return (
                                    <td
                                        data-slot="calendar-empty-cell"
                                        key={weekday}
                                    />
                                );
                            }
                            const where = placeOf(day);

                            return (
                                <td
                                    data-slot="calendar-cell"
                                    data-state={where}
                                    key={weekday}
                                    aria-selected={where !== "none"}
                                    className={calendarCellClassName(where)}
                                >
                                    {children(day)}
                                </td>
                            );
                        })}
                    </tr>
                ))}
            </tbody>
        </table>
    );
}

/** Renders the number of a week, or its empty space when it has no day. */
function WeekNumber({
    label,
    day,
}: {
    /** The word a screen reader says before it. */
    readonly label: string;
    /** A day of the week. */
    readonly day: string | null | undefined;
}): ReactElement {
    const { weekStart, locale } = useCalendar("CalendarGrid");
    // `find` gives `undefined` when a week has no day of this month.
    if (day === null || day === undefined) {
        return <th data-slot="calendar-empty-week-number" aria-hidden="true" />;
    }

    const number = formatNumber(weekNumberOf(day, weekStart), locale);

    return (
        <th
            data-slot="calendar-week-number"
            scope="row"
            aria-label={`${label} ${number}`}
            className={calendarPartClassName("weekNumber")}
        >
            {number}
        </th>
    );
}

/**
 * Slides the days in from where the month is: a later one, with `way` 1, comes
 * from the end of the line. The theme says how long it takes.
 */
function slideIn(days: HTMLElement, way: 1 | -1): void {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const style = getComputedStyle(days);
    const side = style.direction === "rtl" ? -way : way;
    // A build writes the 200ms of the theme as .2s.
    const time = style.getPropertyValue("--transition-duration-normal");
    const unit = time.endsWith("ms") ? 1 : 1000;
    days.animate(
        { opacity: [0, 1], translate: [`${String(side * 2)}rem 0`, "none"] },
        {
            duration: parseFloat(time) * unit || 200,
            easing: "ease-out",
        },
    );
}

/**
 * Renders the button of one day. Your `onClick` runs first, and its
 * `preventDefault` keeps the day from being chosen.
 *
 * @throws {Error} When it is not inside a `Calendar`.
 * @example
 * <CalendarDay day="2026-12-26" />
 * @see {@link CalendarGrid}
 */
export function CalendarDay({
    day,
    className,
    children,
    onClick,
    onPointerEnter,
    onFocus,
    ...props
}: CalendarDayPropsType): ReactElement {
    const { stop, today, locale, system, isDisabled, placeOf, press, enter } =
        useCalendar("CalendarDay");
    const off = isDisabled(day);

    return (
        <button
            data-state={placeOf(day)}
            type="button"
            aria-label={formatDay(day, locale, { dateStyle: "full" }, system)}
            aria-current={day === today ? "date" : undefined}
            {...props}
            // Last, because the Calendar finds the day to focus by it.
            data-slot="calendar-day"
            data-day={day}
            tabIndex={day === stop ? 0 : -1}
            aria-disabled={off || undefined}
            className={cn(calendarDayClassName(placeOf(day)), className)}
            onClick={(event) => {
                onClick?.(event);
                if (!event.defaultPrevented && !off) press(day);
            }}
            onPointerEnter={(event) => {
                onPointerEnter?.(event);
                enter(day);
            }}
            onFocus={(event) => {
                onFocus?.(event);
                enter(day);
            }}
        >
            {children ?? formatNumber(partsOfDay(day, system).date, locale)}
        </button>
    );
}
