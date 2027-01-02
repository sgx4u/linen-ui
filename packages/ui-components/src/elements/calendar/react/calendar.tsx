/**
 * The roots of a styled Calendar and RangeCalendar: what is chosen, the limits,
 * and the day the keys are on.
 */

import {
    createContext,
    useContext,
    useLayoutEffect,
    useRef,
    useState,
    useSyncExternalStore,
    type ComponentPropsWithRef,
    type ReactElement,
    type Ref,
} from "react";
import { cn } from "linen-ui";
import {
    addMonths,
    currentDay,
    monthsBetween,
    monthStart,
    type CalendarSystemType,
} from "../core/calendar-days.js";
import { Slot, useFormValue, usePointerFocus } from "linen-ui/react";
import {
    calendarClassName,
    calendarProps,
    type CalendarDayPlaceType,
} from "../core/calendar-definition.js";
import { VisuallyHidden } from "../../visually-hidden/react/visually-hidden.js";

/** The first and the last day of a range, such as `["2026-12-24", "2026-12-26"]`. */
export type DayRangeType = readonly [from: string, to: string];

/** The Props a Calendar and a RangeCalendar share. */
export type CalendarMonthsPropsType = {
    /** The accessible name of the group. */
    readonly label: string;
    /** The first day that can be chosen, such as `2026-12-26`. */
    readonly min?: string | undefined;
    /** The last day that can be chosen. */
    readonly max?: string | undefined;
    /** Tells which other days cannot be chosen. */
    readonly isDayDisabled?: ((day: string) => boolean) | undefined;
    /**
     * The first day of the week, from 1 for Monday to 7 for Sunday.
     * @defaultValue `7`
     */
    readonly weekStart?: number | undefined;
    /**
     * The language of the names of the months and the days.
     * @defaultValue `"en"`
     */
    readonly locale?: string | undefined;
    /**
     * The calendar that is shown: `gregorian`, `persian` for the solar one of
     * Iran, or `hijri` for the Umm al-Qura one of Saudi Arabia. A day is still
     * written as `2026-12-26` in each of them.
     * @defaultValue `"gregorian"`
     */
    readonly calendar?: CalendarSystemType | undefined;
    /**
     * Whether each week has its number before it, counted in the Gregorian year.
     * With weeks that start on Monday they are those of ISO 8601.
     * @defaultValue `false`
     */
    readonly weekNumbers?: boolean | undefined;
    /**
     * The word a screen reader says before the number of a week.
     * @defaultValue `"Week"`
     */
    readonly weekLabel?: string | undefined;
    /**
     * How many months are side by side.
     * @defaultValue `1`
     */
    readonly months?: number | undefined;
    /**
     * Whether no day can be chosen.
     * @defaultValue `false`
     */
    readonly disabled?: boolean | undefined;
    /** More classes. They win over those of the look. */
    readonly className?: string | undefined;
};

/** Every other Prop of the `div` of a calendar. */
type CalendarBoxPropsType = Omit<
    ComponentPropsWithRef<"div">,
    keyof CalendarMonthsPropsType | "aria-label" | "defaultValue" | "onChange"
>;

/** The Props of a `Calendar`, and every other one of a `div`. */
export type CalendarPropsType = CalendarBoxPropsType &
    CalendarMonthsPropsType & {
        /**
         * The chosen day, such as `2026-12-26`, or an empty string. Giving it
         * controls the Calendar.
         */
        readonly value?: string | undefined;
        /** The day to start with, or none when it is left out. */
        readonly defaultValue?: string | undefined;
        /** Runs with the day the user chooses. */
        readonly onValueChange?: ((value: string) => void) | undefined;
        /** Runs with each day the user presses, also the one chosen already. */
        readonly onDayPress?: ((day: string) => void) | undefined;
    };

/** The Props of a `RangeCalendar`, and every other one of a `div`. */
export type RangeCalendarPropsType = CalendarBoxPropsType &
    CalendarMonthsPropsType & {
        /** The chosen days, or `null`. Giving it controls the RangeCalendar. */
        readonly value?: DayRangeType | null | undefined;
        /** The days to start with, or none when it is left out. */
        readonly defaultValue?: DayRangeType | null | undefined;
        /** Runs with both days, once the user has chosen the second. */
        readonly onValueChange?:
            ((value: DayRangeType | null) => void) | undefined;
    };

/** What a calendar shares with its Parts. */
type CalendarSharedType = {
    /** A day of the first month that is shown. */
    readonly first: string;
    /** The day the Tab key goes to. */
    readonly stop: string;
    /** Today, or an empty string until the browser tells it. */
    readonly today: string;
    /** The first day that can be chosen. */
    readonly min: string | undefined;
    /** The last day that can be chosen. */
    readonly max: string | undefined;
    /** The first day of the week. */
    readonly weekStart: number;
    /** The language of the names. */
    readonly locale: string;
    /** The calendar that is shown. */
    readonly system: CalendarSystemType;
    /** The word before the number of a week, when the weeks have one. */
    readonly weekLabel: string | undefined;
    /** Whether the user cannot choose a day. */
    readonly isDisabled: (day: string) => boolean;
    /** Tells where a day is in what is chosen. */
    readonly placeOf: (day: string) => CalendarDayPlaceType;
    /** Chooses the day the user presses. */
    readonly press: (day: string) => void;
    /** Runs with the day under the pointer or with focus. */
    readonly enter: (day: string) => void;
    /** Shows the months from the one of this day. */
    readonly showFrom: (day: string) => void;
    /** Has a screen reader say words, such as the month that is shown. */
    readonly say: (words: string) => void;
    /** Whether several days are chosen, as in a range. */
    readonly several: boolean;
    /** Puts the keys on a day, inside the limits, and gives it focus. */
    readonly moveTo: (day: string) => void;
};

/** Stands for today, unseen, until the browser tells it. */
const unknownDay = "2000-01-01";

const CalendarContext = createContext<CalendarSharedType | null>(null);

/**
 * Gives what the calendar around a Part shares.
 *
 * @throws {Error} When `part` is not inside a `Calendar` or a
 * `RangeCalendar`.
 * @example
 * const { first, locale } = useCalendar("CalendarGrid");
 */
export function useCalendar(part: string): CalendarSharedType {
    const calendar = useContext(CalendarContext);
    if (calendar === null)
        throw new Error(`${part} must be inside a Calendar.`);

    return calendar;
}

/**
 * Gives the day a calendar starts on: the chosen one, or else the day nearest to
 * today that can be chosen.
 *
 * @example
 * dayOrToday("", "2030-01-01"); // "2030-01-01"
 */
export function dayOrToday(
    day: string,
    min = "",
    max = "9999-12-31",
    today: string = currentDay(),
): string {
    if (day !== "") return day;
    if (today < min) return min;

    return today > max ? max : today;
}

/** Subscribes to nothing: today is read again each time a calendar is drawn. */
function neverChanges(): () => void {
    return () => undefined;
}

/** The box of a calendar, whatever is chosen in it. */
function CalendarBox({
    label,
    shown,
    min,
    max,
    isDayDisabled,
    weekStart = calendarProps.weekStart.default,
    locale = calendarProps.locale.default,
    calendar: system = "gregorian",
    weekNumbers = false,
    weekLabel = "Week",
    months = 1,
    disabled = calendarProps.disabled.default,
    className,
    placeOf,
    onDayPress,
    onDayEnter,
    several = false,
    ref,
    children,
    ...props
}: CalendarBoxPropsType &
    CalendarMonthsPropsType & {
        /** The day the months start on, or an empty string for today. */
        readonly shown: string;
        /** Tells where a day is in what is chosen. */
        readonly placeOf: (day: string) => CalendarDayPlaceType;
        /** Runs with the day the user presses. */
        readonly onDayPress: (day: string) => void;
        /** Runs with the day under the pointer or with focus. */
        readonly onDayEnter?: ((day: string) => void) | undefined;
        /** Whether more than one day can be chosen, which a screen reader hears. */
        readonly several?: boolean;
    }): ReactElement {
    // The server does not know the day of the user, and a page that is built once
    // cannot hold it.
    const today = useSyncExternalStore(neverChanges, currentDay, () => "");
    const [last, setLast] = useState(shown);
    // Both are empty until a day is chosen or the user moves.
    const [firstSet, setFirst] = useState(shown);
    const [currentSet, setCurrent] = useState(shown);
    const start = dayOrToday("", min, max, today);
    // A day of the first month, and the day the keys are on.
    const first = firstSet || start || unknownDay;
    const current = currentSet || first;
    const root = useRef<HTMLDivElement>(null);
    // Counts the moves of the keys, after each of which the day gets focus.
    const [moves, setMoves] = useState(0);
    const [said, setSaid] = useState("");

    /** Puts the keys on a day, and shows its month. */
    const goTo = (day: string): void => {
        const place = monthsBetween(first, day, system);
        setCurrent(day);
        if (place < 0) setFirst(day);
        if (place >= months) setFirst(addMonths(day, 1 - months, system));
    };
    if (shown !== last) {
        setLast(shown);
        if (shown !== "") goTo(shown);
    }
    useLayoutEffect(() => {
        if (moves === 0) return;

        root.current
            ?.querySelector<HTMLElement>("[data-slot=calendar-day][tabindex='0']")
            ?.focus();
    }, [moves]);
    // The outline of the focus is for the keys alone.
    usePointerFocus();

    const place = monthsBetween(first, current, system);
    const shared: CalendarSharedType = {
        first,
        // The day the Tab key goes to is always one that is shown.
        stop:
            place >= 0 && place < months ? current : monthStart(first, system),
        today,
        min,
        max,
        weekStart,
        locale,
        system,
        weekLabel: weekNumbers ? weekLabel : undefined,
        isDisabled: (day) =>
            disabled ||
            (min !== undefined && day < min) ||
            (max !== undefined && day > max) ||
            isDayDisabled?.(day) === true,
        placeOf,
        press: (day) => {
            setCurrent(day);
            onDayPress(day);
        },
        enter: (day) => onDayEnter?.(day),
        showFrom: setFirst,
        say: setSaid,
        several,
        moveTo: (day) => {
            setMoves(moves + 1);
            if (min !== undefined && day < min) goTo(min);
            else if (max !== undefined && day > max) goTo(max);
            else goTo(day);
        },
    };

    return (
        <CalendarContext value={shared}>
            <Slot ref={ref as Ref<HTMLElement> | undefined}>
                <div
                    role="group"
                    aria-label={label}
                    aria-disabled={disabled || undefined}
                    aria-busy={(firstSet === "" && today === "") || undefined}
                    {...props}
                    ref={root}
                    className={cn(calendarClassName(), className)}
                >
                    {children}
                    <VisuallyHidden role="status">{said}</VisuallyHidden>
                </div>
            </Slot>
        </CalendarContext>
    );
}

/**
 * Holds the chosen day of a calendar, and draws the group around its months.
 *
 * The days are one stop of the Tab key. The arrows go through them, Home and End
 * to the ends of the week, and Page Up and Page Down to another month, or with
 * Shift to another year.
 *
 * The server never reads the date, so it can be on a page that is built once. The
 * browser marks today, and with no day chosen the calendar keeps its space on such
 * a page, unseen, until the browser shows the month of today.
 *
 * @example
 * <Calendar label="Day of arrival">
 *     <CalendarMonth>
 *         <CalendarHeader>
 *             <CalendarPrevious />
 *             <CalendarMonthSelect />
 *             <CalendarYearSelect />
 *             <CalendarNext />
 *         </CalendarHeader>
 *         <CalendarGrid>{(day) => <CalendarDay day={day} />}</CalendarGrid>
 *     </CalendarMonth>
 * </Calendar>
 * @see CalendarModule, the whole of it from a few Props.
 * @see {@link RangeCalendar} For the days from one to another.
 * @see {@link CalendarMonths} For several months beside each other.
 */
export function Calendar({
    value: valueProp,
    defaultValue = "",
    onValueChange,
    onDayPress,
    ...props
}: CalendarPropsType): ReactElement {
    const [value, setValue, resets] = useFormValue({
        value: valueProp,
        defaultValue,
        onChange: onValueChange,
    });

    return (
        <Slot ref={resets}>
            <CalendarBox
                data-slot="calendar"
                {...props}
                shown={value}
                placeOf={(day) => (day === value ? "only" : "none")}
                onDayPress={(day) => {
                    setValue(day);
                    onDayPress?.(day);
                }}
            />
        </Slot>
    );
}

/** Puts two days in order. */
function inOrder(one: string, other: string): DayRangeType {
    return one < other ? [one, other] : [other, one];
}

/**
 * Holds the chosen range of a calendar, and draws the group around its months.
 * It takes the same Parts as a `Calendar`.
 *
 * The first press starts a range and the second ends it, in either order. In
 * between, the days up to the pointer or the focus show what it would be. A
 * `value` of the parent with other days takes the place of a range that has no
 * end yet.
 *
 * @example
 * <RangeCalendar label="Stay">
 *     <CalendarGrid />
 * </RangeCalendar>
 * @see RangeCalendarModule, the whole of it from a few Props.
 */
export function RangeCalendar({
    value: valueProp,
    defaultValue = null,
    onValueChange,
    ...props
}: RangeCalendarPropsType): ReactElement {
    const [value, setValue, resets] = useFormValue<DayRangeType | null>({
        value: valueProp,
        defaultValue,
        onChange: onValueChange,
        onReset() {
            setOpen(undefined);
        },
    });
    // The days of a range that has only its start.
    const [open, setOpen] = useState<{
        /** The first day that was pressed. */
        readonly start: string;
        /** The day the pointer or the focus is on. */
        readonly end: string;
        /** The range that was there before. */
        readonly before: DayRangeType | null;
    }>();
    // The parent wrote another range meanwhile, which takes its place.
    if (open !== undefined && String(open.before) !== String(value)) {
        setOpen(undefined);
    }
    // The day that ended the last range. It is shown already, so the months stay.
    const [ended, setEnded] = useState<string>();
    const range = open === undefined ? value : inOrder(open.start, open.end);

    /** Tells where a day is in the range. */
    const placeOf = (day: string): CalendarDayPlaceType => {
        if (range === null || day < range[0] || day > range[1]) return "none";
        if (range[0] === range[1]) return "only";
        if (day === range[0]) return "start";

        return day === range[1] ? "end" : "middle";
    };

    return (
        <Slot ref={resets}>
            <CalendarBox
                data-slot="range-calendar"
                {...props}
                several
                shown={value?.find((day) => day === ended) ?? value?.[0] ?? ""}
                placeOf={placeOf}
                onDayPress={(day) => {
                    if (open === undefined) {
                        setOpen({ start: day, end: day, before: value });
                    } else {
                        setOpen(undefined);
                        setEnded(day);
                        setValue(inOrder(open.start, day));
                    }
                }}
                onDayEnter={(day) => {
                    if (open !== undefined) setOpen({ ...open, end: day });
                }}
            />
        </Slot>
    );
}
