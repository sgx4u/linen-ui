/**
 * The module of the TimePicker: its Parts, arranged from a few Props. A
 * TimePicker Node in a Page document renders through it.
 */

import type { FocusEvent, ReactElement } from "react";
import { timePickerProps } from "../../../elements/time-picker/core/time-picker-definition.js";
import type { PickerFieldCommonPropsType } from "../../../elements/time-picker/react/picker-field.js";
import {
    TimePickerColumns,
    TimePickerContent,
    TimePicker,
    TimePickerInput,
    TimePickerStepper,
    type TimePickerPropsType,
    type TimePickerInputPropsType,
    type TimePickerContentPropsType,
    type TimePickerColumnsPropsType,
} from "../../../elements/time-picker/react/time-picker.js";

/** The Props of a `TimePickerModule`: those of a `TimePicker`, its look and its Parts. */
export type TimePickerModulePropsType = Omit<
    PickerFieldCommonPropsType,
    "placeholder"
> &
    Omit<TimePickerPropsType, "children"> & {
        /**
         * How the open layer shows the time: `wheel` has columns to scroll, and
         * `stepper` large digits with arrows.
         * @defaultValue `"wheel"`
         */
        readonly view?: "wheel" | "stepper" | undefined;
        /** More Props for the field. */
        readonly inputProps?: TimePickerInputPropsType | undefined;
        /** More Props for the layer. */
        readonly contentProps?:
            Omit<TimePickerContentPropsType, "children"> | undefined;
        /** More Props for the box of the columns. */
        readonly columnsProps?: TimePickerColumnsPropsType | undefined;
        /** More Props for the box of the digits. */
        readonly stepperProps?: TimePickerColumnsPropsType | undefined;
    };

/** Whether focus only goes from one part of the time to another. */
function fromInside(event: FocusEvent<HTMLElement>): boolean {
    return event.currentTarget.contains(event.relatedTarget);
}

/**
 * Renders a field to type a time of day in, with a button that opens the hours
 * and the minutes.
 *
 * `label` draws its Label too; without it a Label of yours names it, or
 * `aria-label`. The time is text such as `14:30`, as a native
 * time field has it, which is what the form gets.
 *
 * @example
 * <TimePickerModule label="Start" min="09:00" max="17:00" minuteStep={15} />
 * @see {@link TimePicker} Composes the Parts by hand.
 */
export function TimePickerModule({
    variant,
    size,
    state,
    className,
    "aria-describedby": describedBy,
    "aria-invalid": invalid,
    "aria-required": ariaRequired,
    autoFocus,
    onFocus,
    onBlur,
    inputProps,
    contentProps,
    columnsProps,
    stepperProps,
    view = timePickerProps.view.default,
    ...root
}: TimePickerModulePropsType): ReactElement {
    return (
        <TimePicker {...root}>
            <TimePickerInput
                variant={variant}
                size={size}
                state={state}
                className={className}
                aria-describedby={describedBy}
                aria-invalid={invalid}
                aria-required={ariaRequired}
                autoFocus={autoFocus}
                onFocus={(event) => {
                    if (!fromInside(event)) onFocus?.(event);
                }}
                onBlur={(event) => {
                    if (!fromInside(event)) onBlur?.(event);
                }}
                {...inputProps}
            />
            <TimePickerContent {...contentProps}>
                {view === "stepper" ? (
                    <TimePickerStepper {...stepperProps} />
                ) : (
                    <TimePickerColumns {...columnsProps} />
                )}
            </TimePickerContent>
        </TimePicker>
    );
}
