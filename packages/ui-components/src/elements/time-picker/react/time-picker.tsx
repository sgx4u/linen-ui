/**
 * The Parts of the styled TimePicker: the field a time is typed in, or a button
 * with the time, the layer it opens, and the columns or the digits in it.
 */

import {
    createContext,
    Fragment,
    useContext,
    useLayoutEffect,
    useRef,
    type ComponentPropsWithRef,
    type ReactElement,
    type ReactNode,
} from "react";
import { Clock } from "lucide-react";
import { isDrawn, Slot, useFormValue } from "linen-ui/react";
import { cn } from "linen-ui";
import { Button } from "../../button/react/button.js";
import { useLabels } from "../../field/react/label-words.js";
import { inputGroupClassName } from "../../input-group/core/input-group-definition.js";
import { inputProps } from "../../input/core/input-definition.js";
import type { InputLookType } from "../../input/react/input.js";
import { parseTime } from "../core/time-of-day.js";
import {
    timePartClassName,
    timePickerProps,
} from "../core/time-picker-definition.js";
import {
    PickerFieldContent,
    PickerField,
    PickerFieldTrigger,
    PickerFieldValues,
    usePickerField,
    type PickerFieldContentPropsType,
    type PickerFieldTriggerPropsType,
    type PickerFieldCommonPropsType,
} from "./picker-field.js";
import {
    TimeColumns,
    timeLabels,
    type TimeColumnsLookType,
    type TimeLabelsType,
} from "./time-columns.js";
import { TimeSegment } from "./time-segment.js";
import { timeParts, TimeStepper } from "./time-stepper.js";

/** The Props of a `TimePicker`. */
export type TimePickerPropsType = Pick<
    PickerFieldCommonPropsType,
    "label" | "id" | "aria-label" | "name" | "required"
> &
    TimeColumnsLookType & {
        /**
         * The chosen time, such as `14:30`, or an empty string. Giving it
         * controls the TimePicker.
         */
        readonly value?: string | undefined;
        /** The time to start with, or none when it is left out. */
        readonly defaultValue?: string | undefined;
        /** Runs with the time the user chooses, or an empty string for none. */
        readonly onValueChange?: ((value: string) => void) | undefined;
        /**
         * What the field shows while no time is chosen, and the name of the button
         * that opens the layer.
         * @defaultValue `"Choose a time"`
         */
        readonly placeholder?: string | undefined;
        /**
         * Whether no time can be chosen.
         * @defaultValue `false`
         */
        readonly disabled?: boolean | undefined;
        /** A `TimePickerInput` or a `TimePickerTrigger`, and a `TimePickerContent`. */
        readonly children?: ReactNode;
    };

/** The Props of a `TimePickerInput`, and every other one of a `div`. */
export type TimePickerInputPropsType = Omit<
    ComponentPropsWithRef<"div">,
    "id" | "children"
> &
    InputLookType & {
        /** The picture of the button at the end, or `null` or `false` for no button. */
        readonly icon?: ReactNode;
    };

/** The Props of a `TimePickerTrigger`: those of a `PickerFieldTrigger`. */
export type TimePickerTriggerPropsType = PickerFieldTriggerPropsType;

/** The Props of a `TimePickerContent`: those of a `PickerFieldContent`. */
export type TimePickerContentPropsType = PickerFieldContentPropsType;

/** The Props of `TimePickerColumns`: those of a `div`. */
export type TimePickerColumnsPropsType = Omit<
    ComponentPropsWithRef<"div">,
    "children" | "defaultValue"
>;

/** The Props of `TimePickerStepper`: those of a `div`. */
export type TimePickerStepperPropsType = TimePickerColumnsPropsType;

/** What a TimePicker shares with its Parts. */
type TimePickerSharedType = TimeColumnsLookType & {
    /** The chosen time, or an empty string. */
    readonly value: string;
    /** Chooses a time. */
    readonly setValue: (value: string) => void;
};

const TimePickerContext = createContext<TimePickerSharedType | null>(null);

/** Gives what the TimePicker around a Part shares. */
function useTimePicker(part: string): TimePickerSharedType {
    const picker = useContext(TimePickerContext);
    if (picker === null)
        throw new Error(`${part} must be inside a TimePicker.`);

    return picker;
}

/**
 * Writes a time in words: as it is, or from 1 to 12 with the half of the day.
 * The halves are `AM` and `PM` unless `labels` gives others.
 *
 * @example
 * timeText("14:30", true); // "2:30 PM"
 */
export function timeText(
    time: string,
    hour12: boolean,
    labels?: Partial<TimeLabelsType>,
): string {
    if (!hour12 || time === "") return time;

    const { am, pm } = { ...timeLabels, ...labels };
    const { hour } = parseTime(time);
    const rest = time.slice(time.indexOf(":"));

    return `${String(hour % 12 || 12)}${rest} ${hour < 12 ? am : pm}`;
}

/**
 * Holds the chosen time, its field and its layer.
 *
 * @example
 * <TimePicker label="Start" minuteStep={15}>
 *     <TimePickerInput />
 *     <TimePickerContent>
 *         <TimePickerColumns />
 *     </TimePickerContent>
 * </TimePicker>
 * @see TimePickerModule, the whole of it from a few Props.
 */
export function TimePicker({
    value: valueProp,
    defaultValue = "",
    onValueChange,
    placeholder = timePickerProps.placeholder.default,
    min,
    max,
    hour12 = timePickerProps.hour12.default,
    seconds = timePickerProps.seconds.default,
    minuteStep,
    labels,
    disabled = timePickerProps.disabled.default,
    children,
    ...field
}: TimePickerPropsType): ReactElement {
    const [value, setValue, resets] = useFormValue({
        value: valueProp,
        defaultValue,
        onChange: onValueChange,
    });

    return (
        <TimePickerContext
            value={{
                value,
                setValue,
                min,
                max,
                hour12,
                seconds,
                minuteStep,
                labels,
            }}
        >
            <PickerField
                {...field}
                resets={resets}
                placeholder={placeholder}
                disabled={disabled}
                text={timeText(value, hour12, labels)}
                values={value === "" ? [] : [value]}
            >
                {children}
            </PickerField>
        </TimePickerContext>
    );
}

/**
 * Reads the words of a label, without the star of a required field, and without
 * the field and its layer when the label is around them.
 */
function wordsOfLabel(label: HTMLLabelElement): string {
    const words = label.cloneNode(true) as HTMLLabelElement;
    for (const other of words.querySelectorAll("[aria-hidden=true], [role=group], [role=dialog]"))
        other.remove();

    return words.textContent.trim();
}

/**
 * Renders the field the time is typed in, with a button at its end that opens
 * the layer. Alt and the arrow down open it too.
 *
 * Its parts are the hour, the minute and the others, and each has focus of its
 * own. The number that is typed takes the place of the old one, and Backspace
 * leaves the field with no time.
 *
 * @throws {Error} When it is not inside a `TimePicker`.
 * @example
 * <TimePickerInput size="sm" />
 * @see {@link TimePickerTrigger} A button with the time, which is not typed.
 */
export function TimePickerInput({
    variant = inputProps.variant.default,
    size = inputProps.size.default,
    state = inputProps.state.default,
    icon = <Clock aria-hidden="true" />,
    autoFocus,
    "aria-describedby": describedBy,
    "aria-invalid": invalid = state === "danger" || undefined,
    "aria-required": ariaRequired,
    className,
    onClick,
    onKeyDown,
    ...props
}: TimePickerInputPropsType): ReactElement {
    const { setValue, value, ...look } = useTimePicker("TimePickerInput");
    const field = usePickerField("TimePickerInput");
    const { open, setOpen, disabled, required, placeholder, resets } = field;
    // A label elsewhere on the page names the hour alone, so its words name all.
    const labelText = useLabels(() =>
        [...(field.button?.querySelector("input")?.labels ?? [])]
            .map(wordsOfLabel)
            .join(" "),
    );
    const box = useRef<HTMLDivElement>(null);
    const { setButton } = field;
    useLayoutEffect(() => {
        setButton(box.current as HTMLDivElement);
    }, [setButton]);

    return (
        <>
            <Slot ref={resets}>
                <Slot ref={box}>
                    <div
                        data-slot="time-picker-input"
                        data-status={state}
                        role="group"
                        aria-label={
                            field.fieldName ?? (labelText || placeholder)
                        }
                        {...props}
                        className={cn(
                            inputGroupClassName({ variant, size, state }),
                            timePartClassName("field"),
                            className,
                        )}
                        onClick={(event) => {
                            onClick?.(event);
                            if (event.defaultPrevented) return;
                            if (
                                (event.target as Element).closest("[role=spinbutton], button")
                            )
                                return;

                            event.currentTarget.querySelector("input")?.focus();
                        }}
                        onKeyDown={(event) => {
                            onKeyDown?.(event);
                            if (event.defaultPrevented || !isDrawn(icon))
                                return;
                            if (!event.altKey || event.key !== "ArrowDown")
                                return;

                            event.preventDefault();
                            setOpen(true);
                        }}
                    >
                        {value === "" && (
                            <span
                                data-slot="time-picker-placeholder"
                                aria-hidden="true"
                                className={timePartClassName("placeholder")}
                            >
                                {placeholder}
                            </span>
                        )}
                        <span
                            // The hours are before the minutes in every language.
                            dir="ltr"
                            className={cn(
                                timePartClassName("segments"),
                                value === "" && timePartClassName("empty"),
                            )}
                        >
                            {timeParts({
                                seconds: look.seconds === true,
                                hour12: look.hour12 === true,
                            }).map((part) => (
                                <Fragment key={part}>
                                    {(part === "minute" ||
                                        part === "second") && (
                                        <span aria-hidden="true">:</span>
                                    )}
                                    <TimeSegment
                                        {...look}
                                        part={part}
                                        value={value}
                                        onValueChange={setValue}
                                        disabled={disabled}
                                        aria-invalid={invalid}
                                        {...(part === "hour" && {
                                            id: field.buttonId,
                                            "aria-describedby": describedBy,
                                            "aria-required":
                                                ariaRequired ??
                                                (required || undefined),
                                            autoFocus,
                                        })}
                                    />
                                </Fragment>
                            ))}
                        </span>
                        {isDrawn(icon) && (
                            <Button
                                data-slot="time-picker-open"
                                variant="ghost"
                                size="icon-xs"
                                aria-label={placeholder}
                                aria-haspopup="dialog"
                                aria-expanded={open}
                                aria-controls={open ? field.layerId : undefined}
                                disabled={disabled}
                                onClick={() => {
                                    setOpen(!open);
                                }}
                            >
                                {icon}
                            </Button>
                        )}
                    </div>
                </Slot>
            </Slot>
            <PickerFieldValues />
        </>
    );
}

/**
 * Renders a button with the time, with a clock at its end. It opens the layer,
 * and the time cannot be typed.
 *
 * @throws {Error} When it is not inside a `TimePicker`.
 * @example
 * <TimePickerTrigger size="sm" />
 * @see {@link TimePickerInput} The same as a field to type in.
 */
export function TimePickerTrigger(
    props: TimePickerTriggerPropsType,
): ReactElement {
    useTimePicker("TimePickerTrigger");

    return (
        <PickerFieldTrigger
            data-slot="time-picker-trigger"
            icon={<Clock aria-hidden="true" />}
            {...props}
        />
    );
}

/**
 * Renders the layer the button opens.
 *
 * @throws {Error} When it is not inside a `TimePicker`.
 * @example
 * <TimePickerContent>
 *     <TimePickerColumns />
 * </TimePickerContent>
 * @see {@link TimePickerColumns}
 */
export function TimePickerContent(
    props: TimePickerContentPropsType,
): ReactElement {
    useTimePicker("TimePickerContent");

    return <PickerFieldContent data-slot="time-picker-content" {...props} />;
}

/**
 * Renders the columns of the hours and the minutes of the chosen time.
 *
 * @throws {Error} When it is not inside a `TimePicker`.
 * @example
 * <TimePickerColumns />
 * @see TimeColumns, the same with a value of your own.
 */
export function TimePickerColumns(
    props: TimePickerColumnsPropsType,
): ReactElement {
    const { setValue, ...columns } = useTimePicker("TimePickerColumns");

    return (
        <TimeColumns
            data-slot="time-picker-columns"
            {...props}
            {...columns}
            onValueChange={setValue}
        />
    );
}

/**
 * Renders the chosen time in large digits, with arrows to move them.
 *
 * @throws {Error} When it is not inside a `TimePicker`.
 * @example
 * <TimePickerStepper />
 * @see TimeStepper, the same with a value of your own.
 */
export function TimePickerStepper(
    props: TimePickerStepperPropsType,
): ReactElement {
    const { setValue, ...look } = useTimePicker("TimePickerStepper");

    return (
        <TimeStepper
            data-slot="time-picker-stepper"
            {...props}
            {...look}
            onValueChange={setValue}
        />
    );
}
