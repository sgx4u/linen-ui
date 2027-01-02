/**
 * The module of the DateTimePicker: its Parts, arranged from a few Props. A
 * DateTimePicker Node in a Page document renders through it.
 */

import type { ReactElement } from "react";
import { dateTimePickerClassName } from "../../../elements/date-time-picker/core/date-time-picker-definition.js";
import type { PickerFieldCommonPropsType } from "../../../elements/time-picker/react/picker-field.js";
import {
    DatePickerCalendar,
    DatePickerClear,
    DatePickerClose,
    DatePickerContent,
    DatePickerInput,
    DatePickerTime,
    DatePickerTrigger,
    type DatePickerTriggerPropsType,
    type DatePickerContentPropsType,
    type DatePickerCalendarPropsType,
    type DatePickerClearPropsType,
    type DatePickerClosePropsType,
    type DatePickerInputPropsType,
    type DatePickerTimePropsType,
} from "../../../elements/date-time-picker/react/date-time-picker-parts.js";
import {
    DateTimePicker,
    type DateTimePickerPropsType,
} from "../../../elements/date-time-picker/react/date-time-picker.js";

/** The Props of a `DateTimePickerModule`: those of a `DateTimePicker`, its look and its Parts. */
export type DateTimePickerModulePropsType = Omit<
    PickerFieldCommonPropsType,
    "placeholder"
> &
    Omit<DateTimePickerPropsType, "children"> & {
        /** More Props for the button. */
        readonly triggerProps?: DatePickerTriggerPropsType | undefined;
        /** More Props for the layer. */
        readonly contentProps?:
            Omit<DatePickerContentPropsType, "children"> | undefined;
        /**
         * Whether the layer has a field to type the day in English, such as
         * `tomorrow`.
         * @defaultValue `false`
         */
        readonly typed?: boolean | undefined;
        /** More Props for that field, such as its `placeholder`. */
        readonly inputProps?: DatePickerInputPropsType | undefined;
        /**
         * Whether the layer has a button that takes away what is chosen.
         * @defaultValue `false`
         */
        readonly clearable?: boolean | undefined;
        /** More Props for that button, such as its `label`. */
        readonly clearProps?: DatePickerClearPropsType | undefined;
        /** More Props for the calendar. */
        readonly calendarProps?: DatePickerCalendarPropsType | undefined;
        /** More Props for the columns of the time. */
        readonly timeProps?: DatePickerTimePropsType | undefined;
        /** More Props for the button that closes the layer, such as its `label`. */
        readonly closeProps?: DatePickerClosePropsType | undefined;
    };

/**
 * Renders a button with a day and a time, which opens a Calendar beside the hours
 * and the minutes.
 *
 * `label` draws its Label too; without it a Label of yours names it, or
 * `aria-label`. The value has no time zone, as that of a
 * native `datetime-local` field, and the form gets it. A day chosen first is at
 * midnight, or at the first time allowed on it, until a time is chosen.
 *
 * @example
 * <DateTimePickerModule label="Start" min="2026-12-26T09:00" name="start" />
 * @see DatePickerModule, for a day alone.
 * @see {@link DateTimePicker} Composes the Parts by hand.
 */
export function DateTimePickerModule({
    variant,
    size,
    state,
    className,
    "aria-describedby": describedBy,
    "aria-invalid": invalid,
    "aria-required": ariaRequired,
    autoFocus,
    onFocus,
    onBlur,
    triggerProps,
    contentProps,
    typed = false,
    inputProps,
    clearable = false,
    clearProps,
    calendarProps,
    timeProps,
    closeProps,
    ...root
}: DateTimePickerModulePropsType): ReactElement {
    return (
        <DateTimePicker {...root}>
            <DatePickerTrigger
                variant={variant}
                size={size}
                state={state}
                className={className}
                aria-describedby={describedBy}
                aria-invalid={invalid}
                aria-required={ariaRequired}
                autoFocus={autoFocus}
                onFocus={onFocus}
                onBlur={onBlur}
                {...triggerProps}
            />
            <DatePickerContent {...contentProps}>
                {typed && <DatePickerInput {...inputProps} />}
                <div
                    data-slot="date-time-picker-columns"
                    className={dateTimePickerClassName()}
                >
                    <DatePickerCalendar {...calendarProps} />
                    <DatePickerTime {...timeProps} />
                </div>
                {clearable && <DatePickerClear {...clearProps} />}
                <DatePickerClose {...closeProps} />
            </DatePickerContent>
        </DateTimePicker>
    );
}
