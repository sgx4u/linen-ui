/**
 * The module of the DateRangePicker: its Parts, arranged from a few Props.
 */

import type { ReactElement } from "react";
import type { PickerFieldCommonPropsType } from "../../../elements/time-picker/react/picker-field.js";
import {
    DatePickerCalendar,
    DatePickerClear,
    DatePickerContent,
    DatePickerInput,
    DatePickerTrigger,
    type DatePickerTriggerPropsType,
    type DatePickerContentPropsType,
    type DatePickerCalendarPropsType,
    type DatePickerClearPropsType,
    type DatePickerInputPropsType,
} from "../../../elements/date-time-picker/react/date-time-picker-parts.js";
import {
    DateRangePicker,
    type DateRangePickerPropsType,
} from "../../../elements/date-time-picker/react/date-picker.js";

/** The Props of a `DateRangePickerModule`: those of a `DateRangePicker`, its look and its Parts. */
export type DateRangePickerModulePropsType = PickerFieldCommonPropsType &
    Omit<DateRangePickerPropsType, "children"> & {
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
    };

/**
 * Renders a button with the first and the last day, which opens a RangeCalendar.
 * The second day closes it.
 *
 * `label` draws its Label too; without it a Label of yours names it, or
 * `aria-label`. The form gets the two days under one name.
 *
 * @example
 * <DateRangePickerModule label="Stay" months={2} onValueChange={setStay} />
 * @see DatePickerModule, for one day.
 * @see {@link DateRangePicker} Composes the Parts by hand.
 */
export function DateRangePickerModule({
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
    ...root
}: DateRangePickerModulePropsType): ReactElement {
    return (
        <DateRangePicker {...root}>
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
                <DatePickerCalendar {...calendarProps} />
                {clearable && <DatePickerClear {...clearProps} />}
            </DatePickerContent>
        </DateRangePicker>
    );
}
