/**
 * A time in large digits, each part with an arrow above and below it.
 */

import { Fragment, type ReactElement } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "linen-ui";
import { Button } from "../../button/react/button.js";
import {
    parseTime,
    stepTime,
    timeWithin,
    type TimePartType,
    usualMinuteStep,
} from "../core/time-of-day.js";
import {
    timePartClassName,
    timePickerProps,
} from "../core/time-picker-definition.js";
import { timeLabels, type TimeColumnsPropsType } from "./time-columns.js";
import { TimeSegment } from "./time-segment.js";

/** The Props of `TimeStepper`: those of `TimeColumns`. */
export type TimeStepperPropsType = TimeColumnsPropsType;

/**
 * Gives the parts a time has, in the order they are written.
 *
 * @example
 * timeParts({ seconds: false, hour12: true }); // ["hour", "minute", "half"]
 */
export function timeParts({
    seconds,
    hour12,
}: {
    /** Whether the time has seconds. */
    readonly seconds: boolean;
    /** Whether the hours go from 1 to 12. */
    readonly hour12: boolean;
}): readonly TimePartType[] {
    return [
        "hour",
        "minute",
        ...(seconds ? (["second"] as const) : []),
        ...(hour12 ? (["half"] as const) : []),
    ];
}

/**
 * Renders a time in large digits, with an arrow above and below each part.
 *
 * A digit can be typed too, and the arrows of the keyboard do what the buttons
 * do. The minutes take the hour with them. Give it an `aria-label` when nothing
 * around it names it.
 *
 * @example
 * <TimeStepper aria-label="Start" value={time} onValueChange={setTime} hour12 />
 * @see {@link TimeColumns} The same in columns that scroll.
 */
export function TimeStepper({
    value,
    onValueChange,
    min,
    max,
    hour12 = timePickerProps.hour12.default,
    seconds = timePickerProps.seconds.default,
    minuteStep,
    labels,
    className,
    ...props
}: TimeStepperPropsType): ReactElement {
    const names = { ...timeLabels, ...labels };
    const time = parseTime(value);

    return (
        <div
            data-slot="time-stepper"
            role="group"
            // The hours are before the minutes, as in the written time.
            dir="ltr"
            {...props}
            className={cn(timePartClassName("stepper"), className)}
        >
            {timeParts({ seconds, hour12 }).map((part) => {
                /** Draws the arrow that moves the part up or down. */
                const arrow = (by: 1 | -1): ReactElement => {
                    const next = timeWithin({
                        time: stepTime({
                            time,
                            part,
                            by,
                            minuteStep: minuteStep ?? usualMinuteStep,
                        }),
                        min,
                        max,
                        seconds,
                    });

                    return (
                        <Button
                            data-slot="time-stepper-arrow"
                            variant="ghost"
                            size="icon-xs"
                            // The keys do the same on the number itself.
                            tabIndex={-1}
                            aria-label={`${names[part]} ${by === 1 ? names.up : names.down}`}
                            disabled={next === value}
                            onClick={() => {
                                onValueChange(next);
                            }}
                        >
                            {by === 1 ? <ChevronUp /> : <ChevronDown />}
                        </Button>
                    );
                };

                return (
                    <Fragment key={part}>
                        {(part === "minute" || part === "second") && (
                            <span
                                aria-hidden="true"
                                className={timePartClassName("colon")}
                            >
                                :
                            </span>
                        )}
                        <div className={timePartClassName("step")}>
                            {arrow(1)}
                            <TimeSegment
                                part={part}
                                value={value}
                                onValueChange={onValueChange}
                                min={min}
                                max={max}
                                hour12={hour12}
                                seconds={seconds}
                                minuteStep={minuteStep}
                                labels={labels}
                                // It opens with focus on a number, which would
                                // cover half of a phone.
                                inputMode="none"
                                className={cn(
                                    timePartClassName("digits"),
                                    part === "half" &&
                                        timePartClassName("halfDigits"),
                                )}
                            />
                            {arrow(-1)}
                        </div>
                    </Fragment>
                );
            })}
        </div>
    );
}
