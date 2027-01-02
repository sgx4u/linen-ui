/**
 * The styled Timer. Markup and Countdown wiring only.
 */

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ComponentPropsWithRef, ReactElement } from "react";
import { startCountdown } from "../core/countdown.js";
import type { CountdownPartsType } from "../core/countdown.js";
import { timerProps } from "../core/timer-definition.js";
import { VisuallyHidden } from "../../visually-hidden/react/visually-hidden.js";

/** What stands after each number of a Timer. */
export type TimerLabelsType = Readonly<
    Record<"days" | "hours" | "minutes" | "seconds", string>
>;

/** The props of Timer: its own, and every one of a `div`. */
export type TimerPropsType = Omit<ComponentPropsWithRef<"div">, "children"> & {
    /**
     * When the countdown ends, as ISO 8601 text with a zone, such as
     * `2030-01-01T00:00:00Z`. Without a zone it is the reader's own time, and
     * a date alone is midnight UTC.
     */
    readonly endsAt: string;
    /**
     * The accessible name.
     *
     * @defaultValue `"Time remaining"`
     */
    readonly label?: string;
    /**
     * What is shown after each number, for another language.
     *
     * @defaultValue `{ days: "d", hours: "h", minutes: "m", seconds: "s" }`
     */
    readonly labels?: Partial<TimerLabelsType> | undefined;
    /** Called at the end, and at once when the moment has passed. */
    readonly onEnd?: () => void;
    /**
     * Gives the words a screen reader reads for the time that is left.
     * @defaultValue `2 days, 3 hours, 4 minutes, 5 seconds`
     */
    readonly timeText?: (time: CountdownPartsType) => string;
    /**
     * What a screen reader hears when the time is up.
     * @defaultValue `"Time is up."`
     */
    readonly endLabel?: string;
};

const zero: CountdownPartsType = {
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    done: false,
};

/** What stands after each number in English. */
const english: TimerLabelsType = {
    days: "d",
    hours: "h",
    minutes: "m",
    seconds: "s",
};

/** Gives the words of a time in English. */
function englishTime(time: CountdownPartsType): string {
    const { days, hours, minutes, seconds } = time;

    return `${days} days, ${hours} hours, ${minutes} minutes, ${seconds} seconds`;
}

/**
 * Counts down to `endsAt`, shown as days, hours, minutes and seconds.
 *
 * It is a `timer` named by `label`. The first render shows zeros on the
 * server and in the browser, and the real time follows. A screen reader
 * can read the time left, and only the end is announced. Text that is not
 * a date shows zeros and never ends.
 *
 * @example
 * <Timer endsAt="2030-01-01T00:00:00Z" onEnd={() => {}} />
 */
export function Timer({
    endsAt,
    label,
    labels,
    onEnd,
    timeText = englishTime,
    endLabel = "Time is up.",
    "aria-label": ariaLabel,
    ...props
}: TimerPropsType): ReactElement {
    const moment = Date.parse(endsAt);
    const valid = !Number.isNaN(moment);
    const [ticked, setTicked] = useState(zero);
    const time = valid ? ticked : zero;
    const { days, hours, minutes, seconds, done } = time;
    const units = { ...english, ...labels };

    // Read through a ref, so a new inline callback does not start again.
    const latest = useRef(onEnd);
    useLayoutEffect(() => {
        latest.current = onEnd;
    });

    useEffect(() => {
        if (!valid) return undefined;

        return startCountdown({
            moment,
            onTick(next) {
                setTicked(next);
                if (next.done) latest.current?.();
            },
        });
    }, [moment, valid]);

    return (
        <div
            data-slot="timer"
            data-state={done ? "ended" : "running"}
            {...props}
            role="timer"
            aria-label={label ?? ariaLabel ?? timerProps.label.default}
        >
            <span data-slot="timer-value" aria-hidden="true">
                {`${days}${units.days} ${hours}${units.hours} ${minutes}${units.minutes} ${seconds}${units.seconds}`}
            </span>
            <VisuallyHidden>
                {timeText(time)}
                <span role="status">{done ? endLabel : ""}</span>
            </VisuallyHidden>
        </div>
    );
}
