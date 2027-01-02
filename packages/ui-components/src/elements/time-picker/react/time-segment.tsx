/**
 * One part of a time that is typed: the hour, the minute, the second or the half
 * of the day. The field of a TimePicker and a TimeStepper are drawn on it.
 */

import {
    type AriaAttributes,
    type ClipboardEvent,
    useLayoutEffect,
    useRef,
    useState,
    type KeyboardEvent,
    type ReactElement,
} from "react";
import { parseTimeOfDay } from "@sgx4u/date-time";
import { cn } from "linen-ui";
import {
    parseTime,
    stepTime,
    timeWithin,
    type TimeOfDayType,
    type TimePartType,
    usualMinuteStep,
} from "../core/time-of-day.js";
import {
    timePartClassName,
    timePickerProps,
} from "../core/time-picker-definition.js";
import {
    isFieldsetOff,
    timeLabels,
    twoDigits,
    type TimeColumnsLookType,
} from "./time-columns.js";

/** The Props of a `TimeSegment`. */
export type TimeSegmentPropsType = TimeColumnsLookType & {
    /** The part of the time it is for. */
    readonly part: TimePartType;
    /** The chosen time, such as `14:30`, or an empty string. */
    readonly value: string;
    /** Runs with the time the user chooses. */
    readonly onValueChange: (value: string) => void;
    /** The id, for a Label. */
    readonly id?: string | undefined;
    /** The id of what describes it, such as an error. */
    readonly "aria-describedby"?: string | undefined;
    /** Whether the time is wrong. */
    readonly "aria-invalid"?: AriaAttributes["aria-invalid"];
    /** Whether a time is needed. */
    readonly "aria-required"?: AriaAttributes["aria-required"];
    /** Whether it has focus as soon as it is drawn. */
    readonly autoFocus?: boolean | undefined;
    /**
     * Whether nothing can be typed.
     * @defaultValue `false`
     */
    readonly disabled?: boolean | undefined;
    /**
     * The keyboard a touch screen shows for it. `none` shows none.
     * @defaultValue `"numeric"`
     */
    readonly inputMode?: "numeric" | "none" | undefined;
    /** More classes. */
    readonly className?: string | undefined;
};

/** The parts that got focus because the one before them was whole. */
const reached = new WeakSet<Element>();

/** Moves focus to the part before or after one, when there is one. */
function focusBeside(
    segment: HTMLElement,
    by: 1 | -1,
): HTMLElement | undefined {
    const all = [
        ...(segment
            .closest("[role=group]")
            ?.querySelectorAll<HTMLElement>("[data-slot=time-segment]") ?? []),
    ];
    const next = all[all.indexOf(segment) + by];
    next?.focus();

    return next;
}

/**
 * Renders one part of a time, inside a `role="group"` with the others.
 *
 * The arrows up and down move it a step, and those to the sides go to the next
 * part. Typing goes on to the next part as soon as no more digits fit, and a colon
 * or a dot goes on when typing has not done so already. A minute that is typed goes
 * to the nearest step of a `minuteStep` that is given. An hour of 12 that is
 * allowed only in the other half of the day goes to that half. A time
 * that is pasted, such as `14:30` or `2:30 pm`, is the whole time.
 * Backspace and Delete take the whole time away, or the digit typed last. In a
 * disabled `fieldset` it takes none of these.
 *
 * @example
 * <TimeSegment part="hour" value={time} onValueChange={setTime} />
 * @see TimePickerInput, the whole field.
 */
export function TimeSegment({
    part,
    value,
    onValueChange,
    min,
    max,
    hour12 = timePickerProps.hour12.default,
    seconds = timePickerProps.seconds.default,
    minuteStep,
    labels,
    disabled = false,
    inputMode = "numeric",
    className,
    ...props
}: TimeSegmentPropsType): ReactElement {
    const names = { ...timeLabels, ...labels };
    const time = parseTime(value);
    const { hour } = time;
    const input = useRef<HTMLInputElement>(null);
    // The digits typed so far, until they are a whole number.
    const [typed, setTyped] = useState<string>();
    const isEmpty = value === "";
    const number =
        part === "half"
            ? Number(hour >= 12)
            : hour12 && part === "hour"
              ? hour % 12 || 12
              : time[part];
    const text = isEmpty ? "" : twoDigits(number);
    const last = part === "hour" ? 23 : 59;

    // What is typed next takes the place of the number.
    useLayoutEffect(() => {
        if (typed === undefined && document.activeElement === input.current)
            input.current?.select();
    }, [text, typed]);

    /** Chooses a time, moved into what is allowed. */
    const choose = (next: TimeOfDayType): void => {
        onValueChange(timeWithin({ time: next, min, max, seconds }));
    };
    /** Tells whether an hour has a time that is allowed. */
    const isAllowed = (one: number): boolean =>
        (min === undefined || `${twoDigits(one)}:59:59` >= min) &&
        (max === undefined || `${twoDigits(one)}:00` <= max);
    /** Moves a minute to the nearest step. */
    const steppedMinute = (minute: number): number => {
        const step = minuteStep ?? 1;

        return (
            Math.min(Math.round(minute / step), Math.floor(59 / step)) * step
        );
    };
    /** Reads what the field holds: two digits, or the last one alone. */
    const digitsOf = (field: HTMLInputElement): string => {
        const digits = field.value.replaceAll(/\D/g, "").slice(-2);

        return Number(digits) > last ? digits.slice(-1) : digits;
    };
    /** Gives the time with the number the field holds, when that is a new one. */
    const typedTime = (field: HTMLInputElement): TimeOfDayType | undefined => {
        const digits = digitsOf(field);
        if (digits === "" || digits === text) return undefined;

        const next = Number(digits);
        if (part === "minute") return { ...time, minute: steppedMinute(next) };
        if (part !== "hour") return { ...time, second: next };

        // From 13 on it is an hour of 24, whatever the half.
        const isOfHalf = hour12 && next <= 12;
        const own = isOfHalf ? (next % 12) + (hour < 12 ? 0 : 12) : next;
        const other = (own + 12) % 24;
        const isOther = isOfHalf && !isAllowed(own) && isAllowed(other);

        return { ...time, hour: isOther ? other : own };
    };
    /** Chooses the number the field holds. */
    const commit = (field: HTMLInputElement): void => {
        setTyped(undefined);
        const next = typedTime(field);
        if (next !== undefined) choose(next);
    };
    /** Moves the part or the focus by an arrow. */
    const moveByKey = (event: KeyboardEvent<HTMLElement>): void => {
        const { key, currentTarget } = event;
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        if (key === "ArrowUp" || key === "ArrowDown") {
            event.preventDefault();
            setTyped(undefined);
            choose(
                stepTime({
                    // A digit that is not chosen yet is what the user sees.
                    time: (input.current && typedTime(input.current)) ?? time,
                    part,
                    by: key === "ArrowUp" ? 1 : -1,
                    minuteStep: minuteStep ?? usualMinuteStep,
                }),
            );
        } else if (key === "ArrowLeft" || key === "ArrowRight") {
            event.preventDefault();
            focusBeside(currentTarget, key === "ArrowLeft" ? -1 : 1);
        }
    };
    /** Takes a pasted time as the whole time. */
    const paste = (event: ClipboardEvent<HTMLElement>): void => {
        if (isFieldsetOff(event.currentTarget)) return;

        const pasted = event.clipboardData.getData("text").trim();
        // This is the number of the part, as when it is typed.
        if (/^\d{1,2}$/.test(pasted)) return;

        event.preventDefault();
        const whole = parseTimeOfDay(pasted);
        if (whole === undefined) return;

        setTyped(undefined);
        choose({ ...whole, minute: steppedMinute(whole.minute) });
    };
    const shared = {
        ...props,
        "data-slot": "time-segment",
        "data-part": part,
        role: "spinbutton",
        "aria-label": names[part],
        "aria-valuenow": isEmpty ? undefined : number,
        onPaste: disabled ? undefined : paste,
    };

    if (part === "half") {
        const word = hour < 12 ? names.am : names.pm;
        /** Goes to the other half. */
        const turn = (): void => {
            choose({ ...time, hour: (hour + 12) % 24 });
        };

        return (
            <span
                {...shared}
                // A `button` cannot be a spinbutton.
                tabIndex={disabled ? undefined : 0}
                aria-disabled={disabled || undefined}
                aria-valuemin={0}
                aria-valuemax={1}
                aria-valuetext={isEmpty ? undefined : word}
                className={cn(
                    timePartClassName("segment"),
                    timePartClassName("half"),
                    className,
                )}
                onClick={(event) => {
                    if (!disabled && !isFieldsetOff(event.currentTarget))
                        turn();
                }}
                onKeyDown={(event) => {
                    if (isFieldsetOff(event.currentTarget)) return;

                    moveByKey(event);
                    if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        turn();
                        return;
                    }
                    if (event.ctrlKey || event.metaKey || event.altKey) return;
                    if (event.key === "Backspace" || event.key === "Delete") {
                        onValueChange("");
                        return;
                    }

                    const key = event.key.toLowerCase();
                    // The first letter of a half chooses it.
                    const starts = [names.am, names.pm].map((name) =>
                        name.toLowerCase().startsWith(key),
                    );
                    if (starts[0] !== starts[1])
                        choose({
                            ...time,
                            hour: (hour % 12) + (starts[0] ? 0 : 12),
                        });
                }}
            >
                {isEmpty ? "--" : word}
            </span>
        );
    }

    return (
        <input
            {...shared}
            disabled={disabled}
            ref={input}
            type="text"
            inputMode={inputMode}
            autoComplete="off"
            aria-valuemin={hour12 && part === "hour" ? 1 : 0}
            aria-valuemax={hour12 && part === "hour" ? 12 : last}
            placeholder="--"
            value={typed ?? text}
            className={cn(timePartClassName("segment"), className)}
            onFocus={(event) => {
                event.currentTarget.select();
            }}
            onClick={(event) => {
                event.currentTarget.select();
            }}
            onChange={(event) => {
                const field = event.currentTarget;
                const digits = digitsOf(field);
                reached.delete(field);
                // The number was there before, and nothing was typed over it. A
                // letter typed over it leaves the part open for its digits.
                if (field.value === "" && typed === undefined) {
                    onValueChange("");
                    return;
                }
                // An hour of 12 that starts with a 2 can only be 2.
                const most = hour12 && part === "hour" ? 19 : last;
                const isWhole =
                    digits.length === 2 ||
                    (digits !== "" && Number(digits) * 10 > most);
                if (!isWhole) {
                    setTyped(digits);
                    return;
                }

                // The field that loses focus chooses its number.
                const next = focusBeside(field, 1);
                if (next === undefined) commit(field);
                else reached.add(next);
            }}
            onBlur={(event) => {
                reached.delete(event.currentTarget);
                commit(event.currentTarget);
            }}
            onKeyDown={(event) => {
                if (event.key === "Enter") commit(event.currentTarget);
                // A field that holds nothing tells of no change.
                if (
                    typed === "" &&
                    !isEmpty &&
                    (event.key === "Backspace" || event.key === "Delete")
                ) {
                    // A parent that keeps the time draws its number before the key acts.
                    event.preventDefault();
                    setTyped(undefined);
                    onValueChange("");
                }
                if (event.key === ":" || event.key === ".") {
                    event.preventDefault();
                    // The mark in `10:30` or `10.30` comes after typing went on by itself.
                    if (!reached.delete(event.currentTarget))
                        focusBeside(event.currentTarget, 1);
                }
                moveByKey(event);
            }}
        />
    );
}
