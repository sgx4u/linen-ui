/**
 * The columns of a time of day: the hours, the minutes and, when asked, the
 * seconds and the half of the day.
 */

import {
    useId,
    useLayoutEffect,
    useRef,
    useState,
    type ComponentPropsWithRef,
    type ReactElement,
} from "react";
import { cn, indexOfKey } from "linen-ui";
import {
    formatTime,
    parseTime,
    timeWithin,
    usualMinuteStep,
} from "../core/time-of-day.js";
import type { TimeOfDayType } from "../core/time-of-day.js";
import {
    timeColumnClassName,
    timeOptionClassName,
    timePartClassName,
    timePickerClassName,
    timePickerProps,
} from "../core/time-picker-definition.js";

/** The words of the TimeColumns, for another language. */
export type TimeLabelsType = {
    /** Names the column of hours. */
    readonly hour: string;
    /** Names the column of minutes. */
    readonly minute: string;
    /** Names the column of seconds. */
    readonly second: string;
    /** Names the column with the two halves of a day. */
    readonly half: string;
    /** The half before noon. */
    readonly am: string;
    /** The half after noon. */
    readonly pm: string;
    /** Names the arrow up of a TimeStepper, after the name of its part. */
    readonly up: string;
    /** Names the arrow down of a TimeStepper, after the name of its part. */
    readonly down: string;
};

/** The words of a time in English. */
export const timeLabels: TimeLabelsType = {
    hour: "Hour",
    minute: "Minute",
    second: "Second",
    half: "AM or PM",
    am: "AM",
    pm: "PM",
    up: "up",
    down: "down",
};

/** What the columns of a time show. */
export type TimeColumnsLookType = {
    /** The names of the columns, and of the two halves of a day. */
    readonly labels?: Partial<TimeLabelsType> | undefined;
    /** The first time that can be chosen, such as `09:00`. */
    readonly min?: string | undefined;
    /** The last time that can be chosen. */
    readonly max?: string | undefined;
    /**
     * Whether the hours go from 1 to 12, with a column for AM and PM.
     * @defaultValue `false`
     */
    readonly hour12?: boolean | undefined;
    /**
     * Whether the seconds are chosen too.
     * @defaultValue `false`
     */
    readonly seconds?: boolean | undefined;
    /**
     * How many minutes are between two that are shown, and in one step of the
     * arrows. When it is given, a typed minute goes to the nearest step; left
     * out, any minute can be typed.
     * @defaultValue `5`
     */
    readonly minuteStep?: number | undefined;
};

/** The Props of `TimeColumns`, and every other one of a `div`. */
export type TimeColumnsPropsType = Omit<
    ComponentPropsWithRef<"div">,
    "children" | "defaultValue"
> &
    TimeColumnsLookType & {
        /** The chosen time, such as `14:30`, or an empty string. */
        readonly value: string;
        /** Runs with the time the user chooses. */
        readonly onValueChange: (value: string) => void;
    };

/** One hour, minute, second or half of the day. */
type TimeChoiceType = {
    /** Its number, or 0 and 12 for a half of the day. */
    readonly value: number;
    /** What it shows. */
    readonly text: string;
    /** Whether no time with it can be chosen. */
    readonly disabled: boolean;
};

/**
 * Writes a part of a time with two digits.
 *
 * @example
 * twoDigits(5); // "05"
 */
export function twoDigits(value: number): string {
    return String(value).padStart(2, "0");
}

/**
 * Tells whether an element is in a disabled `fieldset`, which turns off native
 * fields alone.
 *
 * @example
 * if (isFieldsetOff(event.currentTarget)) return;
 */
export function isFieldsetOff(element: HTMLElement): boolean {
    return element.closest("fieldset:disabled") !== null;
}

/**
 * Renders the hours and the minutes in columns that scroll, to choose a time. The
 * chosen one is in the row in the middle, and scrolling to another chooses it.
 *
 * Each column is one stop of the Tab key, and its arrows, Home and End choose at
 * once. While nothing is chosen, they stand at the first time that is allowed and
 * offer what goes with it. When no step of that hour is allowed, as with a `min`
 * of `18:58`, the minutes stand at 0 until an hour is chosen. An hour or a half of
 * the day chosen first leaves the rest at 0. A time outside `min` and `max` goes to
 * the nearest one inside. In a disabled `fieldset` nothing is chosen.
 *
 * @example
 * <TimeColumns value={time} onValueChange={setTime} minuteStep={15} />
 * @see TimePickerModule, the same behind a button.
 */
export function TimeColumns({
    value,
    onValueChange,
    min = "00:00",
    max = "23:59:59",
    hour12 = timePickerProps.hour12.default,
    seconds = timePickerProps.seconds.default,
    minuteStep = usualMinuteStep,
    labels,
    className,
    ...props
}: TimeColumnsPropsType): ReactElement {
    const names = { ...timeLabels, ...labels };
    const isEmpty = value === "";
    // Counted from midnight, an empty time could have nothing to choose.
    const time = parseTime(
        isEmpty
            ? timeWithin({ time: parseTime(""), min, max, seconds: true })
            : value,
    );
    const { hour, minute, second } = time;
    const earliest = formatTime(parseTime(min), true);
    const latest = formatTime(parseTime(max), true);
    const half = hour < 12 ? 0 : 12;

    /** Chooses a time, moved into what is allowed. */
    const choose = (part: Partial<TimeOfDayType>): void => {
        onValueChange(
            timeWithin({ time: { ...time, ...part }, min, max, seconds }),
        );
    };
    /** Makes a choice of the times from one to another. */
    const choiceOf = (
        number: number,
        text: string,
        from: TimeOfDayType,
        to: TimeOfDayType,
    ): TimeChoiceType => ({
        value: number,
        text,
        disabled:
            formatTime(to, true) < earliest || formatTime(from, true) > latest,
    });

    const hours = Array.from({ length: hour12 ? 12 : 24 }, (_, index) => {
        const own = hour12 ? index + half : index;

        return choiceOf(
            own,
            twoDigits(hour12 && index === 0 ? 12 : index),
            { hour: own, minute: 0, second: 0 },
            { hour: own, minute: 59, second: 59 },
        );
    });
    const steps = Array.from(
        { length: Math.ceil(60 / minuteStep) },
        (_, index) => index * minuteStep,
    );
    // A chosen minute between two steps is shown too.
    const minutes = [...new Set(isEmpty ? steps : [...steps, minute])]
        .sort((one, other) => one - other)
        .map((own) =>
            choiceOf(
                own,
                twoDigits(own),
                { hour, minute: own, second: 0 },
                { hour, minute: own, second: 59 },
            ),
        );
    const allSeconds = Array.from({ length: 60 }, (_, index) => {
        const own = { hour, minute, second: index };

        return choiceOf(index, twoDigits(index), own, own);
    });
    const halves = [0, 12].map((start) =>
        choiceOf(
            start,
            start === 0 ? names.am : names.pm,
            { hour: start, minute: 0, second: 0 },
            { hour: start + 11, minute: 59, second: 59 },
        ),
    );

    return (
        <div
            data-slot="time-columns"
            // The hours are before the minutes, as in the written time.
            dir="ltr"
            {...props}
            className={cn(timePickerClassName(), className)}
        >
            <TimeColumn
                label={names.hour}
                choices={hours}
                chosen={isEmpty ? undefined : hour}
                onChoose={(next) => {
                    choose({
                        hour: next,
                        ...(isEmpty && { minute: 0, second: 0 }),
                    });
                }}
            />
            <TimeColumn
                label={names.minute}
                choices={minutes}
                chosen={isEmpty ? undefined : minute}
                onChoose={(next) => {
                    choose({ minute: next, ...(isEmpty && { second: 0 }) });
                }}
            />
            {seconds && (
                <TimeColumn
                    label={names.second}
                    choices={allSeconds}
                    chosen={isEmpty ? undefined : second}
                    onChoose={(next) => {
                        choose({ second: next });
                    }}
                />
            )}
            {hour12 && (
                <TimeColumn
                    label={names.half}
                    choices={halves}
                    chosen={isEmpty ? undefined : half}
                    onChoose={(next) => {
                        choose(
                            isEmpty
                                ? { hour: next, minute: 0, second: 0 }
                                : { hour: (hour % 12) + next },
                        );
                    }}
                />
            )}
        </div>
    );
}

/**
 * One column: a `listbox` that keeps the chosen number in its middle, or the first
 * one that is allowed while none is chosen.
 */
function TimeColumn({
    label,
    choices,
    chosen,
    onChoose,
}: {
    /** The accessible name. */
    readonly label: string;
    /** The numbers. */
    readonly choices: readonly TimeChoiceType[];
    /** The chosen number, or `undefined` for none. */
    readonly chosen: number | undefined;
    /** Runs with the number the user chooses. */
    readonly onChoose: (value: number) => void;
}): ReactElement {
    const id = useId();
    const column = useRef<HTMLDivElement>(null);
    // Whether the user scrolls. Moving the chosen number to the middle does too.
    const scrolled = useRef(false);
    // Counts the numbers chosen by scrolling. A parent that keeps its own time does
    // not change `chosen`, and the column goes back to it all the same.
    const [asked, setAsked] = useState(0);
    const isShown = choices.some(({ value }) => value === chosen);
    const middle = chosen ?? choices.find(({ disabled }) => !disabled)?.value;
    useLayoutEffect(() => {
        const box = column.current as HTMLElement;
        scrolled.current = false;
        // It runs once the column has a size, which one in a layer that is not
        // shown yet does not have.
        const observer = new ResizeObserver(() => {
            showChosen(box);
        });
        observer.observe(box);

        return () => {
            observer.disconnect();
        };
    }, [asked, chosen, middle]);
    /** Notes that the user scrolls. */
    const note = (): void => {
        scrolled.current = true;
    };

    return (
        <div
            data-slot="time-column-box"
            className={timePartClassName("column")}
        >
            <div
                data-slot="time-column"
                ref={column}
                role="listbox"
                tabIndex={0}
                aria-label={label}
                aria-activedescendant={
                    isShown ? `${id}-${String(chosen)}` : undefined
                }
                className={timeColumnClassName()}
                onWheel={note}
                onTouchMove={note}
                onScrollEnd={(event) => {
                    if (!scrolled.current) return;

                    scrolled.current = false;
                    const box = event.currentTarget;
                    const next = choices[middleOf(box)];
                    if (
                        next?.disabled === false &&
                        next.value !== chosen &&
                        !isFieldsetOff(box)
                    ) {
                        onChoose(next.value);
                        setAsked((count) => count + 1);
                    } else showChosen(box);
                }}
                onKeyDown={(event) => {
                    const { key, altKey, ctrlKey, metaKey } = event;
                    // They would scroll to a number that is not chosen.
                    if ([" ", "PageUp", "PageDown"].includes(key))
                        event.preventDefault();
                    // These are of the browser, as in Back.
                    if (
                        altKey ||
                        ((ctrlKey || metaKey) && key.startsWith("Arrow"))
                    )
                        return;

                    const enabled = choices.filter(({ disabled }) => !disabled);
                    const next = indexOfKey({
                        key,
                        current: enabled.findIndex(
                            ({ value }) => value === chosen,
                        ),
                        count: enabled.length,
                    });
                    if (next === undefined) return;

                    event.preventDefault();
                    if (!isFieldsetOff(event.currentTarget))
                        onChoose((enabled[next] as TimeChoiceType).value);
                }}
            >
                {choices.map(({ value, text, disabled }) => (
                    <div
                        data-slot="time-option"
                        key={value}
                        role="option"
                        id={`${id}-${String(value)}`}
                        aria-selected={value === chosen}
                        aria-disabled={disabled || undefined}
                        className={timeOptionClassName()}
                        onClick={(event) => {
                            if (!isFieldsetOff(event.currentTarget))
                                onChoose(value);
                        }}
                    >
                        {text}
                    </div>
                ))}
            </div>
        </div>
    );
}

/** Where a column scrolls to for an option to be in its middle. */
function topOf(box: HTMLElement, option: HTMLElement): number {
    return option.offsetTop - (box.clientHeight - option.offsetHeight) / 2;
}

/**
 * Moves the chosen option of a column to its middle, or the first one that is
 * allowed while none is chosen.
 */
function showChosen(box: HTMLElement): void {
    const option =
        box.querySelector<HTMLElement>("[data-slot=time-option][aria-selected=true]") ??
        box.querySelector<HTMLElement>("[data-slot=time-option]:not([aria-disabled])");
    if (option !== null) box.scrollTop = topOf(box, option);
}

/** The index of the option in the middle of a column. */
function middleOf(box: HTMLElement): number {
    const away = [...box.children].map((option) =>
        Math.abs(topOf(box, option as HTMLElement) - box.scrollTop),
    );

    return away.indexOf(Math.min(...away));
}
