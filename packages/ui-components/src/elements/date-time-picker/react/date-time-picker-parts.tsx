/**
 * The Parts the pickers of a day, of a range and of a day with a time share.
 * Each has its own root.
 */

import {
    createContext,
    useContext,
    useState,
    type Context,
    type ReactElement,
    type ReactNode,
} from "react";
import { cn, isComposingKey } from "linen-ui";
import { isDrawn, wordsOr } from "linen-ui/react";
import { datePickerPartClassName } from "../core/date-time-picker-definition.js";
import { Button, type ButtonPropsType } from "../../button/react/button.js";
import type {
    GhostButtonType,
    SmallButtonType,
} from "../../button/react/button-defaults.js";
import { nameFor } from "../../button/react/name-for.js";
import { Input, type InputPropsType } from "../../input/react/input.js";
import type { SmallInputType } from "../../input/react/input-defaults.js";
import type {
    CalendarMonthsPropsType,
    CalendarPropsType,
} from "../../calendar/react/calendar.js";
import {
    PickerFieldContent,
    PickerFieldTrigger,
    usePickerField,
    type PickerFieldContentPropsType,
    type PickerFieldTriggerPropsType,
} from "../../time-picker/react/picker-field.js";
import {
    TimeColumns,
    type TimeColumnsLookType,
    type TimeColumnsPropsType,
} from "../../time-picker/react/time-columns.js";

/** The Props of the Calendar in a picker of a day. */
export type PickerCalendarPropsType = Pick<
    CalendarMonthsPropsType,
    | "min"
    | "max"
    | "isDayDisabled"
    | "weekStart"
    | "months"
    | "locale"
    | "calendar"
    | "weekNumbers"
    | "weekLabel"
>;

/** The Props of a `DatePickerTrigger`: those of a `PickerFieldTrigger`. */
export type DatePickerTriggerPropsType = PickerFieldTriggerPropsType;

/** The Props of a `DatePickerContent`: those of a `PickerFieldContent`. */
export type DatePickerContentPropsType = PickerFieldContentPropsType;

/** The Props of a `DatePickerCalendar`: those of the `div` of a calendar. */
export type DatePickerCalendarPropsType = Omit<
    CalendarPropsType,
    | keyof PickerCalendarPropsType
    | "label"
    | "value"
    | "defaultValue"
    | "onValueChange"
    | "onDayPress"
    | "disabled"
> & {
    /** The accessible name of the group, in place of the usual one. */
    readonly label?: string | undefined;
};

/** The Props of `DatePickerTime`: those of a `div`. */
export type DatePickerTimePropsType = Omit<
    TimeColumnsPropsType,
    keyof TimeColumnsLookType | "value" | "onValueChange"
>;

/** The Props of a `DatePickerClose`: those of a Button. */
export type DatePickerClosePropsType = Omit<ButtonPropsType, "size" | "label"> &
    SmallButtonType & {
        /**
         * The words of the button.
         * @defaultValue `"Done"`
         */
        readonly label?: string | undefined;
    };

/** The Props of a `DatePickerClear`: those of a Button. */
export type DatePickerClearPropsType = Omit<
    ButtonPropsType,
    "variant" | "size" | "label"
> &
    GhostButtonType &
    SmallButtonType & {
        /**
         * The words of the button.
         * @defaultValue `"Clear"`
         */
        readonly label?: string | undefined;
    };

/** The Props of a `DatePickerInput`: those of an Input, and the words under it. */
export type DatePickerInputPropsType = Omit<
    InputPropsType,
    "value" | "defaultValue" | "type" | "name" | "size"
> &
    SmallInputType & {
        /**
         * What is under the empty field, to say what can be typed.
         * @defaultValue `"Try “tomorrow” or “next friday”"`
         */
        readonly hint?: string | undefined;
        /**
         * What is under it when the words are no day, or one that cannot be
         * chosen.
         * @defaultValue `"No day found"`
         */
        readonly missing?: string | undefined;
    };

/** What the words the user typed stand for. */
export type TypedDayType = {
    /** The day or the days, in the words of the language. */
    readonly text: string;
    /** Chooses it. */
    readonly choose: () => void;
};

/** What a picker of a day shares with its Parts. */
export type DatePickerSharedType = {
    /** The picture at the end of the button. */
    readonly icon: ReactNode;
    /** Draws the calendar in the layer. */
    readonly calendar: (
        props: DatePickerCalendarPropsType,
        field: {
            /** The name of the layer. */
            readonly name: string;
            /** Closes the layer. */
            readonly close: () => void;
        },
    ) => ReactElement;
    /** Reads what the user types, or gives `undefined` when it is no day. */
    readonly read: (text: string) => TypedDayType | undefined;
    /** Takes away what is chosen, or `undefined` while nothing is. */
    readonly clear: (() => void) | undefined;
    /**
     * Gives the time of a DateTimePicker. Only the columns call it, because it
     * reads the clock, which a page that is drawn in advance must not.
     */
    readonly time?: (() => TimeColumnsPropsType) | undefined;
};

/** What the roots share with the other Parts. */
export const DatePickerContext: Context<DatePickerSharedType | null> =
    createContext<DatePickerSharedType | null>(null);

/**
 * Gives what the picker around a Part shares.
 *
 * @throws {Error} When `part` is not inside the root of a picker of a day.
 */
function useDatePicker(part: string): DatePickerSharedType {
    const picker = useContext(DatePickerContext);
    if (picker === null)
        throw new Error(`${part} must be inside a DatePicker.`);

    return picker;
}

/**
 * Renders the button with what is chosen, with a calendar at its end.
 *
 * @throws {Error} When it is not inside the root of a picker of a day.
 * @example
 * <DatePickerTrigger size="sm" />
 * @see {@link DatePickerContent}
 */
export function DatePickerTrigger(
    props: DatePickerTriggerPropsType,
): ReactElement {
    const { icon } = useDatePicker("DatePickerTrigger");

    return (
        <PickerFieldTrigger
            data-slot="date-picker-trigger"
            icon={icon}
            {...props}
        />
    );
}

/**
 * Renders the layer the button opens.
 *
 * @throws {Error} When it is not inside the root of a picker of a day.
 * @example
 * <DatePickerContent>
 *     <DatePickerCalendar />
 * </DatePickerContent>
 * @see {@link DatePickerCalendar}
 */
export function DatePickerContent(
    props: DatePickerContentPropsType,
): ReactElement {
    useDatePicker("DatePickerContent");

    return <PickerFieldContent data-slot="date-picker-content" {...props} />;
}

/**
 * Renders the calendar of the picker: of one day, or of a range in a
 * `DateRangePicker`. Its `children` take the place of the months.
 *
 * @throws {Error} When it is not inside the root of a picker of a day.
 * @example
 * <DatePickerCalendar />
 * @see Calendar, for the Parts its `children` can be.
 */
export function DatePickerCalendar(
    props: DatePickerCalendarPropsType,
): ReactElement {
    const { calendar } = useDatePicker("DatePickerCalendar");
    const { layerName, setOpen } = usePickerField("DatePickerCalendar");

    return calendar(props, {
        // A picker always has a placeholder, so its layer has a name.
        name: layerName as string,
        close: () => {
            setOpen(false);
        },
    });
}

/**
 * Renders a field to type the day in English, such as `tomorrow`, `in 3 days` or
 * `Dec 24`. A `DateRangePicker` reads `next week` and `Dec 24-26` too, and a
 * `DateTimePicker` reads `friday at 5pm`. The day it stands for is under it, and
 * Enter chooses it and closes the layer.
 *
 * With a mouse the layer opens with the focus in it.
 *
 * @throws {Error} When it is not inside the root of a picker of a day.
 * @example
 * <DatePickerContent>
 *     <DatePickerInput />
 *     <DatePickerCalendar />
 * </DatePickerContent>
 * @see {@link DatePickerCalendar}
 */
export function DatePickerInput({
    hint = "Try “tomorrow” or “next friday”",
    missing = "No day found",
    className,
    onChange,
    onKeyDown,
    ...props
}: DatePickerInputPropsType): ReactElement {
    const { read } = useDatePicker("DatePickerInput");
    const { setOpen } = usePickerField("DatePickerInput");
    const [text, setText] = useState("");
    const isEmpty = text.trim() === "";
    const found = isEmpty ? undefined : read(text);

    return (
        <div
            data-slot="date-picker-typed"
            className={datePickerPartClassName("typed")}
        >
            <Input
                aria-label="Type a day"
                placeholder="Type a day"
                size="sm"
                autoComplete="off"
                enterKeyHint="done"
                {...props}
                data-slot="date-picker-input"
                value={text}
                className={className}
                onChange={(event) => {
                    onChange?.(event);
                    setText(event.target.value);
                }}
                onKeyDown={(event) => {
                    onKeyDown?.(event);
                    if (
                        event.key !== "Enter" ||
                        isComposingKey(event.nativeEvent)
                    ) {
                        return;
                    }
                    // Enter would send a form around it.
                    event.preventDefault();
                    if (found === undefined) return;

                    found.choose();
                    setOpen(false);
                }}
            />
            <p
                data-slot="date-picker-typed-day"
                role="status"
                className={cn(
                    datePickerPartClassName("typedDay"),
                    found !== undefined &&
                        datePickerPartClassName("typedDayFound"),
                )}
            >
                {isEmpty ? hint : (found?.text ?? missing)}
            </p>
        </div>
    );
}

/**
 * Renders the columns of the hours and the minutes of a DateTimePicker.
 *
 * @throws {Error} When it is not inside a `DateTimePicker`.
 * @example
 * <DatePickerTime />
 * @see {@link DateTimePicker}
 */
export function DatePickerTime(props: DatePickerTimePropsType): ReactElement {
    const { time } = useDatePicker("DatePickerTime");
    if (time === undefined) {
        throw new Error("DatePickerTime must be inside a DateTimePicker.");
    }

    return <TimeColumns data-slot="date-picker-time" {...props} {...time()} />;
}

/**
 * Renders a Button that closes the layer, named Done when it has no words. Its
 * own `onClick` runs after that.
 *
 * @throws {Error} When it is not inside the root of a picker of a day.
 * @example
 * <DatePickerClose />
 * @see {@link DateTimePicker}
 */
export function DatePickerClose({
    className,
    onClick,
    children,
    label,
    ...props
}: DatePickerClosePropsType): ReactElement {
    useDatePicker("DatePickerClose");
    const { setOpen } = usePickerField("DatePickerClose");
    const name = wordsOr(label, "Done");
    const words = isDrawn(children) ? children : name;

    return (
        <Button
            data-slot="date-picker-close"
            size="sm"
            {...props}
            aria-label={props["aria-label"] ?? nameFor(words, name)}
            className={cn(datePickerPartClassName("close"), className)}
            onClick={(event) => {
                setOpen(false);

                return onClick?.(event);
            }}
        >
            {words}
        </Button>
    );
}

/**
 * Renders a Button that takes away what is chosen and closes the layer, named
 * Clear when it has no words. It is disabled while nothing is chosen. Its own
 * `onClick` runs after that.
 *
 * @throws {Error} When it is not inside the root of a picker of a day.
 * @example
 * <DatePickerContent>
 *     <DatePickerCalendar />
 *     <DatePickerClear />
 * </DatePickerContent>
 * @see {@link DatePicker}
 */
export function DatePickerClear({
    className,
    onClick,
    children,
    label,
    disabled = false,
    ...props
}: DatePickerClearPropsType): ReactElement {
    const { clear } = useDatePicker("DatePickerClear");
    const { setOpen } = usePickerField("DatePickerClear");
    const name = wordsOr(label, "Clear");
    const words = isDrawn(children) ? children : name;

    return (
        <Button
            data-slot="date-picker-clear"
            variant="ghost"
            size="sm"
            {...props}
            aria-label={props["aria-label"] ?? nameFor(words, name)}
            disabled={disabled || clear === undefined}
            className={cn(datePickerPartClassName("clear"), className)}
            onClick={(event) => {
                clear?.();
                setOpen(false);

                return onClick?.(event);
            }}
        >
            {words}
        </Button>
    );
}
