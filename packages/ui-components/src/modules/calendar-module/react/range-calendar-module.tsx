/**
 * The module of the RangeCalendar: its Parts, arranged from a few Props.
 */

import type { ReactElement } from "react";
import type { FieldControlType } from "../../../elements/field/react/field.js";
import {
    CalendarMonths,
    type CalendarMonthsLayoutPropsType,
} from "../../../elements/calendar/react/calendar-months.js";
import {
    RangeCalendar,
    type CalendarMonthsPropsType,
    type RangeCalendarPropsType,
} from "../../../elements/calendar/react/calendar.js";

/**
 * The Props of a `RangeCalendarModule`: those its months share, what is chosen, and
 * more Props for its Parts.
 */
export type RangeCalendarModulePropsType = CalendarMonthsPropsType &
    Pick<RangeCalendarPropsType, "value" | "defaultValue" | "onValueChange"> &
    Pick<
        CalendarMonthsLayoutPropsType,
        | "previousProps"
        | "nextProps"
        | "monthSelectProps"
        | "yearSelectProps"
        | "gridProps"
    > & {
        /**
         * Whether the chosen days are wrong, as a Field with an error says: `none` or
         * `danger`.
         * @defaultValue `"none"`
         */
        readonly state?: FieldControlType["state"] | undefined;
    };

/**
 * Renders the days of a month, to choose the days from one to another.
 *
 * The first press starts a range and the second ends it, in either order. In
 * between, the days up to the pointer or the focus show what it would be.
 *
 * @example
 * <RangeCalendarModule label="Stay" months={2} onValueChange={setStay} />
 * @see CalendarModule, for one day.
 * @see {@link RangeCalendar} Composes the Parts by hand.
 */
export function RangeCalendarModule({
    previousProps,
    nextProps,
    monthSelectProps,
    yearSelectProps,
    gridProps,
    state = "none",
    ...props
}: RangeCalendarModulePropsType): ReactElement {
    return (
        <RangeCalendar
            aria-invalid={state === "danger" || undefined}
            {...props}
        >
            <CalendarMonths
                months={props.months}
                previousProps={previousProps}
                nextProps={nextProps}
                monthSelectProps={monthSelectProps}
                yearSelectProps={yearSelectProps}
                gridProps={gridProps}
            />
        </RangeCalendar>
    );
}
