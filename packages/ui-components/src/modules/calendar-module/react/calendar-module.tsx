/**
 * The module of the Calendar: its Parts, arranged from a few Props. A Calendar
 * Node in a Page document renders through it.
 */

import type { ReactElement } from "react";
import type { FieldControlType } from "../../../elements/field/react/field.js";
import {
    CalendarMonths,
    type CalendarMonthsLayoutPropsType,
} from "../../../elements/calendar/react/calendar-months.js";
import {
    Calendar,
    type CalendarMonthsPropsType,
    type CalendarPropsType,
} from "../../../elements/calendar/react/calendar.js";

/**
 * The Props of a `CalendarModule`: those its months share, what is chosen, and
 * more Props for its Parts.
 */
export type CalendarModulePropsType = CalendarMonthsPropsType &
    Pick<CalendarPropsType, "value" | "defaultValue" | "onValueChange"> &
    Pick<
        CalendarMonthsLayoutPropsType,
        | "previousProps"
        | "nextProps"
        | "monthSelectProps"
        | "yearSelectProps"
        | "gridProps"
    > & {
        /**
         * Whether the chosen day is wrong, as a Field with an error says: `none` or
         * `danger`.
         * @defaultValue `"none"`
         */
        readonly state?: FieldControlType["state"] | undefined;
    };

/**
 * Renders the days of a month, to choose one.
 *
 * A day is text such as `2026-12-26`, without a time zone, as a native date field
 * has it. With no day chosen it shows the current month, or the nearest one that
 * `min` and `max` allow.
 *
 * @example
 * <CalendarModule
 *     label="Day of arrival"
 *     min="2026-12-26"
 *     weekStart={1}
 *     onValueChange={setDay}
 * />
 * @see RangeCalendarModule, for the days from one to another.
 * @see DatePickerModule, the same behind a button.
 * @see {@link Calendar} Composes the Parts by hand.
 */
export function CalendarModule({
    previousProps,
    nextProps,
    monthSelectProps,
    yearSelectProps,
    gridProps,
    state = "none",
    ...props
}: CalendarModulePropsType): ReactElement {
    return (
        <Calendar aria-invalid={state === "danger" || undefined} {...props}>
            <CalendarMonths
                months={props.months}
                previousProps={previousProps}
                nextProps={nextProps}
                monthSelectProps={monthSelectProps}
                yearSelectProps={yearSelectProps}
                gridProps={gridProps}
            />
        </Calendar>
    );
}
