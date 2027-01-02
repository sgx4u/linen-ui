/**
 * The parts of a time of day. A time is text such as `14:30` or `14:30:05`, as a
 * native time field and a form have it, and two times compare with `<`.
 */

/** The parts of a time of day. */
export type TimeOfDayType = {
    /** The hour, from 0 to 23. */
    readonly hour: number;
    /** The minute, from 0 to 59. */
    readonly minute: number;
    /** The second, from 0 to 59. */
    readonly second: number;
};

/**
 * Reads a time of day. A part that is missing is 0, so an empty text is
 * midnight.
 *
 * @example
 * parseTime("14:30"); // { hour: 14, minute: 30, second: 0 }
 * @see {@link formatTime}
 */
export function parseTime(time: string): TimeOfDayType {
    const [hour = 0, minute = 0, second = 0] = time.split(":").map(Number);

    return { hour, minute, second };
}

/**
 * Writes a time of day, with its seconds when asked.
 *
 * @example
 * formatTime({ hour: 9, minute: 5, second: 0 }, false); // "09:05"
 * @see {@link parseTime}
 */
export function formatTime(time: TimeOfDayType, seconds: boolean): string {
    const { hour, minute, second } = time;

    return [hour, minute, ...(seconds ? [second] : [])]
        .map((part) => String(part).padStart(2, "0"))
        .join(":");
}

/** How many minutes one step has when none is given. */
export const usualMinuteStep = 5;

/** A part of a time that has an arrow up and down. */
export type TimePartType = "hour" | "minute" | "second" | "half";

/**
 * Writes a time moved into what is allowed: one outside goes to the nearest one
 * inside.
 *
 * @example
 * timeWithin({
 *     time: parseTime("08:00"),
 *     min: "09:00",
 *     max: "17:00",
 *     seconds: false,
 * }); // "09:00"
 * @see {@link formatTime}
 */
export function timeWithin({
    time,
    min = "00:00",
    max = "23:59:59",
    seconds,
}: {
    /** The time that is asked for. */
    readonly time: TimeOfDayType;
    /** The first time that is allowed. */
    readonly min?: string | undefined;
    /** The last time that is allowed. */
    readonly max?: string | undefined;
    /** Whether the seconds are written. */
    readonly seconds: boolean;
}): string {
    const next = formatTime(time, true);
    const earliest = formatTime(parseTime(min), true);
    const latest = formatTime(parseTime(max), true);
    const allowed = next < earliest ? earliest : next > latest ? latest : next;

    return formatTime(parseTime(allowed), seconds);
}

/**
 * Moves one part of a time a step up or down.
 *
 * The minutes go to the next multiple of `minuteStep` and take the hour with
 * them. Past midnight the hours start again, as the seconds do past a minute.
 *
 * @example
 * stepTime({ time: parseTime("09:55"), part: "minute", by: 1, minuteStep: 5 });
 * // { hour: 10, minute: 0, second: 0 }
 */
export function stepTime({
    time,
    part,
    by,
    minuteStep,
}: {
    /** The time before the step. */
    readonly time: TimeOfDayType;
    /** The part that moves. */
    readonly part: TimePartType;
    /** Up is 1, down is -1. */
    readonly by: 1 | -1;
    /** How many minutes one step has. */
    readonly minuteStep: number;
}): TimeOfDayType {
    const { hour, minute, second } = time;
    if (part === "half") return { ...time, hour: (hour + 12) % 24 };
    if (part === "hour") return { ...time, hour: (hour + by + 24) % 24 };
    if (part === "second") return { ...time, second: (second + by + 60) % 60 };

    const next =
        by === 1
            ? (Math.floor(minute / minuteStep) + 1) * minuteStep
            : (Math.ceil(minute / minuteStep) - 1) * minuteStep;
    if (next >= 0 && next < 60) return { ...time, minute: next };

    return {
        hour: (hour + by + 24) % 24,
        minute: by === 1 ? 0 : Math.floor(59 / minuteStep) * minuteStep,
        second,
    };
}
