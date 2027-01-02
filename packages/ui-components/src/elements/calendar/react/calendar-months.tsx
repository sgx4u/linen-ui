/**
 * The months of a Calendar and of a RangeCalendar, arranged from their Parts.
 */

import type { ReactElement } from "react";
import { calendarPartClassName } from "../core/calendar-definition.js";
import {
    CalendarGrid,
    type CalendarGridPropsType,
} from "./calendar-grid-parts.js";
import {
    CalendarHeader,
    CalendarMonth,
    CalendarMonthSelect,
    CalendarNext,
    CalendarPrevious,
    CalendarYearSelect,
    type CalendarSelectPropsType,
    type CalendarStepPropsType,
} from "./calendar-month-parts.js";

/** The Props of `CalendarMonths`. */
export type CalendarMonthsLayoutPropsType = {
    /** Props of the button for the month before, such as its `aria-label`. */
    readonly previousProps?: CalendarStepPropsType | undefined;
    /** Props of the button for the month after, such as its `aria-label`. */
    readonly nextProps?: CalendarStepPropsType | undefined;
    /**
     * How many months are side by side. It is that of the root.
     * @defaultValue `1`
     */
    readonly months?: number | undefined;
    /** More Props for each choice of month. */
    readonly monthSelectProps?: CalendarSelectPropsType | undefined;
    /** More Props for each choice of year. */
    readonly yearSelectProps?: CalendarSelectPropsType | undefined;
    /** More Props for the days of each month. */
    readonly gridProps?: CalendarGridPropsType | undefined;
};

/**
 * Renders the months, with a button on each side and a choice of month and year.
 *
 * @example
 * <Calendar label="Day" months={2}>
 *     <CalendarMonths months={2} />
 * </Calendar>
 * @see {@link CalendarMonth} Composes one month by hand.
 */
export function CalendarMonths({
    months = 1,
    previousProps,
    nextProps,
    monthSelectProps,
    yearSelectProps,
    gridProps,
}: CalendarMonthsLayoutPropsType): ReactElement {
    const space = <span className={calendarPartClassName("stepSpace")} />;

    return (
        <>
            {Array.from({ length: months }, (_, index) => (
                <CalendarMonth key={index} offset={index}>
                    <CalendarHeader>
                        {index === 0 ? (
                            <CalendarPrevious {...previousProps} />
                        ) : (
                            space
                        )}
                        <span
                            data-slot="calendar-selects"
                            className={calendarPartClassName("selects")}
                        >
                            <CalendarMonthSelect {...monthSelectProps} />
                            <CalendarYearSelect {...yearSelectProps} />
                        </span>
                        {index === months - 1 ? (
                            <CalendarNext {...nextProps} />
                        ) : (
                            space
                        )}
                    </CalendarHeader>
                    <CalendarGrid {...gridProps} />
                </CalendarMonth>
            ))}
        </>
    );
}
