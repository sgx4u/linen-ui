/**
 * The root of the picker of a day and a time.
 */

import type { ReactElement, ReactNode } from "react";
import { CalendarClock } from "lucide-react";
import { formatDay } from "../../calendar/core/calendar-days.js";
import { useFormValue } from "linen-ui/react";
import { nearestAllowedDay, readTypedDay } from "../core/typed-days.js";
import { formatTime, parseTime } from "../../time-picker/core/time-of-day.js";
import { dateTimePickerProps } from "../core/date-time-picker-definition.js";
import { CalendarMonths } from "../../calendar/react/calendar-months.js";
import { Calendar, dayOrToday } from "../../calendar/react/calendar.js";
import {
    PickerField,
    type PickerFieldCommonPropsType,
} from "../../time-picker/react/picker-field.js";
import type { TimeColumnsLookType } from "../../time-picker/react/time-columns.js";
import {
    type PickerCalendarPropsType,
    DatePickerContext,
} from "./date-time-picker-parts.js";

/** The Props of a `DateTimePicker`. */
export type DateTimePickerPropsType = Pick<
    PickerFieldCommonPropsType,
    "label" | "id" | "aria-label" | "name" | "required"
> &
    Omit<PickerCalendarPropsType, "min" | "max" | "locale"> &
    Omit<TimeColumnsLookType, "min" | "max"> & {
        /**
         * The chosen day and time, such as `2026-12-26T14:30`, or an empty
         * string. Giving it controls the DateTimePicker.
         */
        readonly value?: string | undefined;
        /** The day and time to start with, or none when it is left out. */
        readonly defaultValue?: string | undefined;
        /**
         * Runs with the day and time the user chooses, or an empty string for none.
         */
        readonly onValueChange?: ((value: string) => void) | undefined;
        /** The first moment that can be chosen, such as `2026-12-26T09:00`. */
        readonly min?: string | undefined;
        /** The last moment that can be chosen. */
        readonly max?: string | undefined;
        /**
         * What the button shows while nothing is chosen.
         * @defaultValue `"Choose a day and a time"`
         */
        readonly placeholder?: string | undefined;
        /**
         * The language of the day and the time.
         * @defaultValue `"en"`
         */
        readonly locale?: string | undefined;
        /**
         * Whether nothing can be chosen.
         * @defaultValue `false`
         */
        readonly disabled?: boolean | undefined;
        /** A `DatePickerTrigger` and a `DatePickerContent`. */
        readonly children?: ReactNode;
    };

/** The time of a moment such as `2026-12-26T14:30`, on that day only. */
function timeOn(day = "", moment = ""): string | undefined {
    return moment.startsWith(`${day}T`) ? moment.slice(11) : undefined;
}

/**
 * Holds the chosen day and time, its button and its layer. It takes the Parts of
 * a `DatePicker`, and a `DatePickerTime`.
 *
 * A day chosen first is at midnight, or at the first time allowed on it, until a
 * time is chosen. A time chosen first is on today, or else on the next day that can
 * be chosen, or else on the last one before it. While none is chosen, the columns
 * stand at the first time that is allowed on that day.
 *
 * @example
 * <DateTimePicker label="Start">
 *     <DatePickerTrigger />
 *     <DatePickerContent>
 *         <DatePickerCalendar />
 *         <DatePickerTime />
 *         <DatePickerClose />
 *     </DatePickerContent>
 * </DateTimePicker>
 * @see DateTimePickerModule, the whole of it from a few Props.
 */
export function DateTimePicker({
    value: valueProp,
    defaultValue = "",
    onValueChange,
    placeholder = dateTimePickerProps.placeholder.default,
    min,
    max,
    isDayDisabled,
    weekStart,
    months,
    locale = dateTimePickerProps.locale.default,
    calendar,
    weekNumbers,
    weekLabel,
    disabled = dateTimePickerProps.disabled.default,
    hour12 = false,
    seconds = false,
    minuteStep,
    labels,
    children,
    ...field
}: DateTimePickerPropsType): ReactElement {
    const [value, setValue, resets] = useFormValue({
        value: valueProp,
        defaultValue,
        onChange: onValueChange,
    });
    const day = value.slice(0, 10);
    const time = value.slice(11);
    /** Joins a day and a time, moved into what is allowed. */
    const momentOf = (nextDay: string, nextTime: string): string => {
        const next = `${nextDay}T${nextTime}`;
        const allowed =
            min !== undefined && next < min
                ? min
                : max !== undefined && next > max
                  ? max
                  : next;

        return `${allowed.slice(0, 10)}T${formatTime(parseTime(allowed.slice(11)), seconds)}`;
    };
    const limits = {
        min: min?.slice(0, 10),
        max: max?.slice(0, 10),
        isDayDisabled,
        weekStart,
        months,
        locale,
        calendar,
        weekNumbers,
        weekLabel,
    };
    /**
     * The day that a chosen time goes on, or `undefined` when all are refused. A
     * press asks again, because a page can stay open past midnight.
     */
    const startDay = (): string | undefined =>
        day ||
        nearestAllowedDay(dayOrToday("", limits.min, limits.max), limits);
    /** Writes a day and a time. */
    const write = (moment: string): string =>
        formatDay(
            moment,
            locale,
            {
                dateStyle: "medium",
                timeStyle: seconds ? "medium" : "short",
                hour12,
            },
            calendar,
        );

    return (
        <DatePickerContext
            value={{
                icon: <CalendarClock aria-hidden="true" />,
                read: (typed) => {
                    const found = readTypedDay(typed, {
                        ...limits,
                        minuteStep,
                    });
                    if (found === undefined) return undefined;

                    // A phrase with no time keeps the chosen one.
                    const moment = momentOf(
                        found.day,
                        found.time ?? (time || "00:00"),
                    );

                    return {
                        text: write(moment),
                        choose: () => {
                            setValue(moment);
                        },
                    };
                },
                clear:
                    value === ""
                        ? undefined
                        : () => {
                              setValue("");
                          },
                calendar: (props) => (
                    <Calendar
                        data-slot="date-picker-calendar"
                        {...limits}
                        {...props}
                        label={props.label ?? "Day"}
                        value={day}
                        onValueChange={(next) => {
                            setValue(momentOf(next, time || "00:00"));
                        }}
                    >
                        {props.children ?? <CalendarMonths months={months} />}
                    </Calendar>
                ),
                time: () => {
                    const shownDay = startDay();

                    return {
                        value: time,
                        onValueChange: (next) => {
                            const start = startDay();
                            if (start !== undefined) {
                                setValue(momentOf(start, next));
                            }
                        },
                        min: timeOn(shownDay, min),
                        max: timeOn(shownDay, max),
                        hour12,
                        seconds,
                        minuteStep,
                        labels,
                    };
                },
            }}
        >
            <PickerField
                {...field}
                resets={resets}
                placeholder={placeholder}
                disabled={disabled}
                text={value === "" ? "" : write(value)}
                values={value === "" ? [] : [value]}
            >
                {children}
            </PickerField>
        </DatePickerContext>
    );
}
