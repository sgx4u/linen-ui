/**
 * The Parts around the days of one month of a calendar: its box, its header, the
 * buttons and the choices of month and year.
 */

import {
    createContext,
    useContext,
    type ComponentPropsWithRef,
    type ReactElement,
} from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "linen-ui";
import { isDrawn } from "linen-ui/react";
import {
    addMonths,
    formatDay,
    formatNumber,
    monthsBetween,
    monthStart,
    partsOfDay,
} from "../core/calendar-days.js";
import {
    calendarHeaderClassName,
    calendarPartClassName,
} from "../core/calendar-definition.js";
import { Button, type ButtonPropsType } from "../../button/react/button.js";
import type {
    OutlineButtonType,
    OwnFocusableButtonType,
    SmallButtonType,
} from "../../button/react/button-defaults.js";
import { nameFor } from "../../button/react/name-for.js";
import type {
    GhostInputType,
    SmallInputType,
} from "../../input/react/input-defaults.js";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    type SelectPropsType,
    type SelectTriggerPropsType,
} from "../../select/react/select.js";
import { useCalendar } from "./calendar.js";

/** The Props of a `CalendarMonth`, and every other one of a `div`. */
export type CalendarMonthPropsType = ComponentPropsWithRef<"div"> & {
    /**
     * How many months it is after the first one that is shown.
     * @defaultValue `0`
     */
    readonly offset?: number | undefined;
};

/** The Props of a `CalendarHeader`: those of a `div`. */
export type CalendarHeaderPropsType = ComponentPropsWithRef<"div">;

/**
 * The Props of a `CalendarPrevious` and a `CalendarNext`: those of a Button.
 * Children or a `label` take the place of the arrow, and words in them that of
 * its name, which an icon alone keeps. A `label` beside an icon is the accessible
 * name.
 */
export type CalendarStepPropsType = Omit<
    ButtonPropsType,
    "variant" | "size" | "focusableWhenDisabled"
> &
    OutlineButtonType &
    SmallButtonType &
    OwnFocusableButtonType;

/** The Props of the choices of month and year: those of a `SelectTrigger`. */
export type CalendarSelectPropsType = Omit<
    SelectTriggerPropsType,
    "value" | "defaultValue" | "children" | "name" | "variant" | "size"
> &
    GhostInputType &
    SmallInputType &
    Pick<SelectPropsType, "name" | "disabled"> & {
        /** Runs with the value the user chooses, before the month changes. */
        readonly onValueChange?: ((value: string) => void) | undefined;
    };

const MonthContext = createContext(0);

/** The first day of the month a Part is in. */
export function useMonth(part: string): string {
    const { first, system } = useCalendar(part);
    const offset = useContext(MonthContext);

    return addMonths(monthStart(first, system), offset, system);
}

/**
 * Holds the header and the days of one month. Without it a Part is of the first
 * month.
 *
 * @example
 * <CalendarMonth offset={1}>
 *     <CalendarGrid />
 * </CalendarMonth>
 * @see {@link CalendarGrid}
 */
export function CalendarMonth({
    offset = 0,
    className,
    ...props
}: CalendarMonthPropsType): ReactElement {
    return (
        <MonthContext value={offset}>
            <div
                data-slot="calendar-month"
                {...props}
                className={cn(calendarPartClassName("month"), className)}
            />
        </MonthContext>
    );
}

/**
 * Renders the row above the days, for the buttons and the choices.
 *
 * @example
 * <CalendarHeader>
 *     <CalendarPrevious />
 *     <CalendarNext />
 * </CalendarHeader>
 * @see {@link CalendarMonth}
 */
export function CalendarHeader({
    className,
    ...props
}: CalendarHeaderPropsType): ReactElement {
    return (
        <div
            data-slot="calendar-header"
            {...props}
            className={cn(calendarHeaderClassName(), className)}
        />
    );
}

/** The Button to the month before or after. */
function CalendarStep({
    by,
    part,
    children,
    label,
    disabled,
    className,
    onClick,
    ...props
}: CalendarStepPropsType & {
    /** Which way it goes. */
    readonly by: 1 | -1;
    /** The name of the Part. */
    readonly part: string;
}): ReactElement {
    const { min, max, locale, system, showFrom, say } = useCalendar(part);
    const offset = useContext(MonthContext);
    const next = addMonths(useMonth(part), by, system);
    const Arrow = by === 1 ? ChevronRight : ChevronLeft;
    const words = isDrawn(children) ? children : label;
    const hasWords = isDrawn(words);
    const name = by === 1 ? "Next month" : "Previous month";
    const outside =
        by === 1
            ? max !== undefined && next > max
            : min !== undefined && monthsBetween(min, next, system) < 0;

    return (
        <Button
            size="sm"
            variant="outline"
            // The first and the last month must not lose the focus.
            focusableWhenDisabled={disabled !== true}
            {...props}
            aria-label={props["aria-label"] ?? nameFor(words, name, label)}
            className={cn(
                !hasWords && calendarPartClassName("step"),
                className,
            )}
            disabled={outside || disabled === true}
            onClick={(event) => {
                showFrom(addMonths(next, -offset, system));
                say(
                    formatDay(
                        next,
                        locale,
                        { month: "long", year: "numeric" },
                        system,
                    ),
                );

                return onClick?.(event);
            }}
        >
            {hasWords ? (
                words
            ) : (
                <Arrow
                    className={calendarPartClassName("arrow")}
                    aria-hidden="true"
                />
            )}
        </Button>
    );
}

/**
 * Renders the Button to the month before. Its own `onClick` runs after that.
 *
 * @throws {Error} When it is not inside a `Calendar`.
 * @example
 * <CalendarPrevious />
 * @see {@link CalendarNext}
 */
export function CalendarPrevious(props: CalendarStepPropsType): ReactElement {
    return (
        <CalendarStep
            data-slot="calendar-previous"
            {...props}
            by={-1}
            part="CalendarPrevious"
        />
    );
}

/**
 * Renders the Button to the month after. Its own `onClick` runs after that.
 *
 * @throws {Error} When it is not inside a `Calendar`.
 * @example
 * <CalendarNext />
 * @see {@link CalendarPrevious}
 */
export function CalendarNext(props: CalendarStepPropsType): ReactElement {
    return (
        <CalendarStep
            data-slot="calendar-next"
            {...props}
            by={1}
            part="CalendarNext"
        />
    );
}

/** A Select in the header, which takes the Props of its trigger. */
function CalendarSelect({
    value,
    options,
    name,
    disabled,
    onValueChange,
    onChoose,
    ...props
}: CalendarSelectPropsType & {
    /** The value of the option that is shown. */
    readonly value: number;
    /** The words of each option, by its value. */
    readonly options: readonly (readonly [value: number, label: string])[];
    /** Shows the months of the option. */
    readonly onChoose: (value: number) => void;
}): ReactElement {
    return (
        <Select
            name={name}
            disabled={disabled}
            value={String(value)}
            onValueChange={(next) => {
                onValueChange?.(next);
                onChoose(Number(next));
            }}
        >
            <SelectTrigger variant="ghost" size="sm" {...props} />
            <SelectContent>
                {options.map(([one, label]) => (
                    <SelectItem key={one} value={String(one)}>
                        {label}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}

/**
 * Renders a Select of the month. Its values are `0` for the first one of the year,
 * such as January, to `11`.
 *
 * @throws {Error} When it is not inside a `Calendar`.
 * @example
 * <CalendarMonthSelect />
 * @see {@link CalendarYearSelect}
 */
export function CalendarMonthSelect({
    className,
    ...props
}: CalendarSelectPropsType): ReactElement {
    const { locale, system, showFrom } = useCalendar("CalendarMonthSelect");
    const offset = useContext(MonthContext);
    const month = useMonth("CalendarMonthSelect");
    const chosen = partsOfDay(month, system).month - 1;

    return (
        <CalendarSelect
            data-slot="calendar-month-select"
            aria-label="Month"
            {...props}
            className={cn(calendarPartClassName("monthSelect"), className)}
            value={chosen}
            options={Array.from({ length: 12 }, (_, index) => [
                index,
                formatDay(
                    addMonths(month, index - chosen, system),
                    locale,
                    { month: "long" },
                    system,
                ),
            ])}
            onChoose={(index) => {
                showFrom(addMonths(month, index - chosen - offset, system));
            }}
        />
    );
}

/**
 * Renders a Select of the year, from the year of `min` to that of `max`, or a
 * hundred years each way.
 *
 * @throws {Error} When it is not inside a `Calendar`.
 * @example
 * <CalendarYearSelect />
 * @see {@link CalendarMonthSelect}
 */
export function CalendarYearSelect({
    className,
    ...props
}: CalendarSelectPropsType): ReactElement {
    const { min, max, locale, system, showFrom } =
        useCalendar("CalendarYearSelect");
    const offset = useContext(MonthContext);
    const month = useMonth("CalendarYearSelect");
    const { year } = partsOfDay(month, system);
    const from = min === undefined ? year - 100 : partsOfDay(min, system).year;
    const to = max === undefined ? year + 100 : partsOfDay(max, system).year;

    return (
        <CalendarSelect
            data-slot="calendar-year-select"
            aria-label="Year"
            {...props}
            className={cn(calendarPartClassName("yearSelect"), className)}
            value={year}
            options={Array.from(
                { length: Math.max(to, year) - Math.min(from, year) + 1 },
                (_, index) => {
                    const one = Math.min(from, year) + index;

                    return [one, formatNumber(one, locale)];
                },
            )}
            onChoose={(next) => {
                showFrom(addMonths(month, (next - year) * 12 - offset, system));
            }}
        />
    );
}
