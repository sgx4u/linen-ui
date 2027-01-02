/**
 * The roots of the pickers of a day and of a range of days.
 */

import type { ReactElement, ReactNode } from "react";
import { Calendar as CalendarIcon, CalendarRange } from "lucide-react";
import { formatDay } from "../../calendar/core/calendar-days.js";
import { useFormValue } from "linen-ui/react";
import { readTypedDay, readTypedRange } from "../core/typed-days.js";
import { dateTimePickerProps } from "../core/date-time-picker-definition.js";
import { CalendarMonths } from "../../calendar/react/calendar-months.js";
import {
    Calendar,
    RangeCalendar,
    type DayRangeType,
} from "../../calendar/react/calendar.js";
import {
    PickerField,
    type PickerFieldCommonPropsType,
} from "../../time-picker/react/picker-field.js";
import {
    type PickerCalendarPropsType,
    DatePickerContext,
} from "./date-time-picker-parts.js";

/** The Props of a `DatePicker`. */
export type DatePickerPropsType = Pick<
    PickerFieldCommonPropsType,
    "label" | "id" | "aria-label" | "name" | "disabled" | "required"
> &
    PickerCalendarPropsType & {
        /**
         * What the button shows while nothing is chosen.
         * @defaultValue `"Choose a day"`
         */
        readonly placeholder?: string | undefined;
        /**
         * The chosen day, such as `2026-12-26`, or an empty string. Giving it
         * controls the DatePicker.
         */
        readonly value?: string | undefined;
        /** The day to start with, or none when it is left out. */
        readonly defaultValue?: string | undefined;
        /** Runs with the day the user chooses, or an empty string for none. */
        readonly onValueChange?: ((value: string) => void) | undefined;
        /** A `DatePickerTrigger` and a `DatePickerContent`. */
        readonly children?: ReactNode;
    };

/** The Props of a `DateRangePicker`. */
export type DateRangePickerPropsType = Pick<
    PickerFieldCommonPropsType,
    "label" | "id" | "aria-label" | "name" | "disabled" | "required"
> &
    PickerCalendarPropsType & {
        /**
         * What the button shows while nothing is chosen.
         * @defaultValue `"Choose the days"`
         */
        readonly placeholder?: string | undefined;
        /** The chosen days, or `null`. Giving it controls the DateRangePicker. */
        readonly value?: DayRangeType | null | undefined;
        /** The days to start with, or none when it is left out. */
        readonly defaultValue?: DayRangeType | null | undefined;
        /**
         * Runs with both days, once the user has chosen the second, or with `null`
         * for none.
         */
        readonly onValueChange?:
            ((value: DayRangeType | null) => void) | undefined;
        /** A `DatePickerTrigger` and a `DatePickerContent`. */
        readonly children?: ReactNode;
    };

/**
 * Holds the chosen day, its button and its layer. Choosing a day closes it.
 *
 * @example
 * <DatePicker label="Birthday">
 *     <DatePickerTrigger />
 *     <DatePickerContent>
 *         <DatePickerCalendar />
 *     </DatePickerContent>
 * </DatePicker>
 * @see DatePickerModule, the whole of it from a few Props.
 */
export function DatePicker({
    value: valueProp,
    defaultValue = "",
    onValueChange,
    placeholder = "Choose a day",
    min,
    max,
    isDayDisabled,
    weekStart,
    months,
    locale = dateTimePickerProps.locale.default,
    calendar,
    weekNumbers,
    weekLabel,
    children,
    ...field
}: DatePickerPropsType): ReactElement {
    const [value, setValue, resets] = useFormValue({
        value: valueProp,
        defaultValue,
        onChange: onValueChange,
    });
    const limits = {
        min,
        max,
        isDayDisabled,
        weekStart,
        months,
        locale,
        calendar,
        weekNumbers,
        weekLabel,
    };

    return (
        <DatePickerContext
            value={{
                icon: <CalendarIcon aria-hidden="true" />,
                read: (typed) => {
                    const found = readTypedDay(typed, limits);

                    return (
                        found && {
                            text: formatDay(
                                found.day,
                                locale,
                                { dateStyle: "full" },
                                calendar,
                            ),
                            choose: () => {
                                setValue(found.day);
                            },
                        }
                    );
                },
                clear:
                    value === ""
                        ? undefined
                        : () => {
                              setValue("");
                          },
                calendar: (props, { name, close }) => (
                    <Calendar
                        data-slot="date-picker-calendar"
                        {...limits}
                        {...props}
                        label={props.label ?? name}
                        value={value}
                        onValueChange={setValue}
                        onDayPress={close}
                    >
                        {props.children ?? <CalendarMonths months={months} />}
                    </Calendar>
                ),
            }}
        >
            <PickerField
                {...field}
                resets={resets}
                placeholder={placeholder}
                text={
                    value === ""
                        ? ""
                        : formatDay(
                              value,
                              locale,
                              { dateStyle: "medium" },
                              calendar,
                          )
                }
                values={value === "" ? [] : [value]}
            >
                {children}
            </PickerField>
        </DatePickerContext>
    );
}

/**
 * Holds the chosen range of days, its button and its layer. The second day
 * closes it. It takes the same Parts as a `DatePicker`.
 *
 * @example
 * <DateRangePicker label="Stay" months={2}>
 *     <DatePickerTrigger />
 *     <DatePickerContent>
 *         <DatePickerCalendar />
 *     </DatePickerContent>
 * </DateRangePicker>
 * @see DateRangePickerModule, the whole of it from a few Props.
 */
export function DateRangePicker({
    value: valueProp,
    defaultValue = null,
    onValueChange,
    placeholder = "Choose the days",
    min,
    max,
    isDayDisabled,
    weekStart,
    months,
    locale = dateTimePickerProps.locale.default,
    calendar,
    weekNumbers,
    weekLabel,
    children,
    ...field
}: DateRangePickerPropsType): ReactElement {
    const [value, setValue, resets] = useFormValue<DayRangeType | null>({
        value: valueProp,
        defaultValue,
        onChange: onValueChange,
    });
    const limits = {
        min,
        max,
        isDayDisabled,
        weekStart,
        months,
        locale,
        calendar,
        weekNumbers,
        weekLabel,
    };
    /** Writes the first and the last day. */
    const write = (days: readonly string[]): string =>
        days
            .map((day) =>
                formatDay(day, locale, { dateStyle: "medium" }, calendar),
            )
            .join(" – ");

    return (
        <DatePickerContext
            value={{
                icon: <CalendarRange aria-hidden="true" />,
                read: (typed) => {
                    const found = readTypedRange(typed, limits);

                    return (
                        found && {
                            text: write(found),
                            choose: () => {
                                setValue(found);
                            },
                        }
                    );
                },
                clear:
                    value === null
                        ? undefined
                        : () => {
                              setValue(null);
                          },
                calendar: (props, { name, close }) => (
                    <RangeCalendar
                        data-slot="date-picker-calendar"
                        {...limits}
                        {...props}
                        label={props.label ?? name}
                        value={value}
                        onValueChange={(days) => {
                            setValue(days);
                            close();
                        }}
                    >
                        {props.children ?? <CalendarMonths months={months} />}
                    </RangeCalendar>
                ),
            }}
        >
            <PickerField
                {...field}
                resets={resets}
                placeholder={placeholder}
                text={write(value ?? [])}
                values={value ?? []}
            >
                {children}
            </PickerField>
        </DatePickerContext>
    );
}
