/**
 * The NumberInput: an InputGroup with the field of a number, and buttons that
 * step it and repeat while held.
 */

import {
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
    type PointerEvent as ReactPointerEvent,
    type MouseEvent,
    type ReactElement,
} from "react";
import { cn, isComposingKey } from "linen-ui";
import { useFormValue } from "linen-ui/react";
import { ChevronDown, ChevronUp, Minus, Plus } from "lucide-react";
import {
    numberInputButtons,
    numberInputPartClassName,
    numberInputProps,
    type NumberInputControlsType,
} from "../core/number-input-definition.js";
import {
    numberFormatterOf,
    readNumber,
    snapNumber,
    stepNumber,
} from "../core/number-value.js";
import { Button } from "../../../elements/button/react/button.js";
import { ControlLabel } from "../../../elements/field/react/field-labels.js";
import { inputProps } from "../../../elements/input/core/input-definition.js";
import type { InputPropsType } from "../../../elements/input/react/input.js";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "../../../elements/input-group/react/input-group.js";

/** The words of a NumberInput that are not seen. */
export type NumberInputLabelsType = {
    /** The name of the button that goes up. */
    readonly increase: string;
    /** The name of the button that goes down. */
    readonly decrease: string;
};

const numberInputLabels: NumberInputLabelsType = {
    increase: "Increase",
    decrease: "Decrease",
};

/** The Props of a NumberInput: those of its field, and its own. */
export type NumberInputPropsType = Omit<
    InputPropsType,
    "type" | "value" | "defaultValue" | "min" | "max" | "step" | "children"
> & {
    /**
     * Whether only a screen reader gets the `label`.
     * @defaultValue `false`
     */
    readonly labelHidden?: boolean | undefined;
    /** The number, or `null` for an empty field. Giving it controls the field. */
    readonly value?: number | null | undefined;
    /**
     * The number that a field that is not controlled starts with.
     * @defaultValue `null`
     */
    readonly defaultValue?: number | null | undefined;
    /**
     * Runs with each new number: of a step, or of typed words once the field
     * loses focus or Enter is pressed.
     */
    readonly onValueChange?: ((value: number | null) => void) | undefined;
    /** The smallest number. Home goes to it. */
    readonly min?: number | undefined;
    /** The largest number. End goes to it. */
    readonly max?: number | undefined;
    /**
     * What one press adds. Numbers are rounded to a step from `min`, or from 0.
     * With the percent style it is `0.01` when not given.
     * @defaultValue `1`
     */
    readonly step?: number | undefined;
    /**
     * What Page Up, Page Down and Shift with an arrow add.
     * @defaultValue Ten steps.
     */
    readonly largeStep?: number | undefined;
    /**
     * How the number is written, such as a currency or a unit. Every decimal of
     * the step is written, unless this names a number of digits. A number in
     * the compact or the scientific notation can be stepped, and is not read
     * back when edited.
     */
    readonly format?: Intl.NumberFormatOptions | undefined;
    /**
     * The locale the number is written and read in.
     * @defaultValue `"en"`
     */
    readonly locale?: string | undefined;
    /**
     * The buttons: `stacked` has two small arrows at the end, `split` minus at
     * the start and plus at the end, and `none` has no buttons.
     * @defaultValue `"stacked"`
     */
    readonly controls?: NumberInputControlsType | undefined;
    /** The words of the buttons, in another language. */
    readonly labels?: Partial<NumberInputLabelsType> | undefined;
};

/**
 * Runs a step when a button is pressed, again while it is held, and faster
 * after a moment. It stops on release, when the pointer leaves, when the window
 * loses focus, on `stop` and on unmount.
 */
function useHoldToRepeat(step: (by: number) => void): {
    readonly start: (event: ReactPointerEvent<HTMLElement>, by: number) => void;
    readonly stop: () => void;
} {
    // A timer runs the step of the latest render, which has the latest number.
    const latest = useRef(step);
    useLayoutEffect(() => {
        latest.current = step;
    });
    const held = useRef<AbortController>(undefined);
    useEffect(() => () => held.current?.abort(), []);

    /** Stops the repeating. */
    function stop(): void {
        held.current?.abort();
    }

    return {
        stop,
        start(event, by) {
            if (event.button !== 0) return;

            const button = event.currentTarget;
            // Focus stays where it is.
            event.preventDefault();
            // A finger that slides off the button then leaves it.
            if (button.hasPointerCapture(event.pointerId)) {
                button.releasePointerCapture(event.pointerId);
            }
            stop();
            const controller = new AbortController();
            held.current = controller;
            const { signal } = controller;
            let count = 0;
            let timer = 0;
            /** Steps, unless a `fieldset` around the button disables it. */
            const go = (): void => {
                if (!button.matches(":disabled")) latest.current(by);
            };
            /** Steps, and waits for the next. */
            const again = (): void => {
                go();
                count += 1;
                timer = window.setTimeout(again, count < 10 ? 100 : 40);
            };
            go();
            timer = window.setTimeout(again, 400);
            signal.addEventListener("abort", () => {
                window.clearTimeout(timer);
            });
            for (const type of ["pointerup", "pointercancel", "pointerleave"]) {
                button.addEventListener(type, stop, { signal });
            }
            window.addEventListener("pointerup", stop, { signal });
            window.addEventListener("blur", stop, { signal });
        },
    };
}

/**
 * Renders a field for a number, with buttons to step it.
 *
 * It is a `spinbutton`: the arrows go a step, Page Up, Page Down and Shift with
 * an arrow a large one, and Home and End go to `min` and `max`. Anything can be
 * typed; on Enter and when focus leaves, the number is held to the step and the
 * limits and written in the format. Words that are no number bring the last one
 * back. A form gets the plain number under `name`. `className` goes on the box,
 * and the other Props on the field.
 *
 * @example
 * <NumberInput label="Columns" defaultValue={3} min={1} max={6} />
 * @see {@link Slider} For a number chosen along a line.
 */
export function NumberInput({
    label,
    labelHidden = false,
    value: valueProp,
    defaultValue = null,
    onValueChange,
    min,
    max,
    step: stepProp,
    largeStep,
    format,
    locale = numberInputProps.locale.default,
    controls = numberInputProps.controls.default,
    labels,
    name,
    form,
    id,
    variant = inputProps.variant.default,
    size = inputProps.size.default,
    state = inputProps.state.default,
    required,
    disabled = false,
    readOnly = false,
    className,
    "aria-label": ariaLabel,
    onChange,
    onKeyDown,
    onBlur,
    ...props
}: NumberInputPropsType): ReactElement {
    const step =
        stepProp ??
        (format?.style === "percent" ? 0.01 : numberInputProps.step.default);
    const large = largeStep ?? step * 10;
    const limits = { min, max, step };
    const names = { ...numberInputLabels, ...labels };
    const [value, setValue, resets] = useFormValue<number | null>({
        value: valueProp,
        defaultValue,
        onChange: onValueChange,
        onReset() {
            setTyped(undefined);
        },
    });
    // What is typed, until it is read.
    const [typed, setTyped] = useState<string>();
    const written =
        value === null
            ? ""
            : numberFormatterOf({ locale, format, limits }).format(value);
    const blocked = disabled || readOnly;
    const isWhole =
        Number.isInteger(step) &&
        Number.isInteger(min ?? 0) &&
        format?.style !== "currency";
    // The number pads of an iPhone have no minus.
    const keypad =
        min !== undefined && min < 0 ? "text" : isWhole ? "numeric" : "decimal";

    /** Gives the number the field stands for now. */
    function read(): number | null {
        if (typed === undefined) return value;

        const next = readNumber({ text: typed, locale, format });
        if (next === undefined) return value;

        return next === null ? null : snapNumber(next, limits);
    }

    /** Chooses a number and writes it in the field. */
    function choose(next: number | null): void {
        setTyped(undefined);
        setValue(next);
    }

    /** Takes what was typed. */
    function commit(): void {
        if (typed !== undefined) choose(read());
    }

    const hold = useHoldToRepeat((by) => {
        if (!blocked) choose(stepNumber({ value: read(), by, ...limits }));
    });

    /** Steps for a press that no pointer made, as of a screen reader. */
    function pressByClick(event: MouseEvent<HTMLElement>): void {
        const button = (event.target as Element).closest("button");
        if (event.detail !== 0 || button === null || blocked) return;

        const by = button.dataset["way"] === "up" ? step : -step;
        choose(stepNumber({ value: read(), by, ...limits }));
    }

    /** Draws the button that goes one way. */
    function stepper(
        way: "up" | "down",
        icon: ReactElement,
        look: {
            size: "icon-xs" | "icon-sm" | "icon" | "icon-lg";
            className: string;
        },
    ): ReactElement {
        const limit = way === "up" ? max : min;
        const atLimit =
            typed === undefined &&
            value !== null &&
            limit !== undefined &&
            (way === "up" ? value >= limit : value <= limit);

        return (
            <Button
                data-slot={`number-input-${way}`}
                data-way={way}
                variant="ghost"
                size={look.size}
                className={look.className}
                // The arrows of the keyboard do the same in the field.
                tabIndex={-1}
                aria-label={way === "up" ? names.increase : names.decrease}
                disabled={blocked || atLimit}
                focusableWhenDisabled={!disabled}
                onPointerDown={(event) => {
                    hold.start(event, way === "up" ? step : -step);
                }}
                onContextMenu={(event) => {
                    event.preventDefault();
                }}
            >
                {icon}
            </Button>
        );
    }

    const beside = numberInputButtons[size];
    const besideLook = {
        size: beside.size,
        className: cn(numberInputPartClassName("button"), beside.button),
    };

    return (
        <ControlLabel
            label={labelHidden ? undefined : label}
            id={id}
            required={required}
        >
            {(controlId) => (
                <InputGroup
                    ref={resets}
                    data-slot="number-input"
                    variant={variant}
                    size={size}
                    state={state}
                    className={cn(
                        "flex-nowrap",
                        // The field reads left to right everywhere, so the group
                        // says on which side of the page the number is.
                        controls !== "split" &&
                            "rtl:**:data-[slot=input-group-input]:text-right",
                        className,
                    )}
                >
                    {controls === "split" && (
                        <InputGroupAddon
                            className={beside.place}
                            onClick={pressByClick}
                        >
                            {stepper("down", <Minus />, besideLook)}
                        </InputGroupAddon>
                    )}
                    <InputGroupInput
                        inputMode={keypad}
                        {...props}
                        id={controlId}
                        form={form}
                        state={state}
                        type="text"
                        role="spinbutton"
                        dir="ltr"
                        autoComplete="off"
                        required={required}
                        disabled={disabled}
                        readOnly={readOnly}
                        aria-label={labelHidden ? label : ariaLabel}
                        aria-valuenow={value ?? undefined}
                        aria-valuemin={min}
                        aria-valuemax={max}
                        aria-valuetext={value === null ? undefined : written}
                        value={typed ?? written}
                        className={cn(
                            numberInputPartClassName("input"),
                            controls === "split" &&
                                numberInputPartClassName("centered"),
                        )}
                        onChange={(event) => {
                            onChange?.(event);
                            setTyped(event.target.value);
                        }}
                        onBlur={(event) => {
                            onBlur?.(event);
                            hold.stop();
                            commit();
                        }}
                        onKeyDown={(event) => {
                            onKeyDown?.(event);
                            const { key, shiftKey } = event;
                            if (
                                event.defaultPrevented ||
                                isComposingKey(event.nativeEvent) ||
                                event.altKey ||
                                event.ctrlKey ||
                                event.metaKey
                            ) {
                                return;
                            }
                            if (key === "Enter") {
                                commit();
                                return;
                            }
                            if (blocked) return;

                            const amount =
                                shiftKey || key.startsWith("Page")
                                    ? large
                                    : step;
                            const by = {
                                ArrowUp: amount,
                                PageUp: amount,
                                ArrowDown: -amount,
                                PageDown: -amount,
                            }[key];
                            const end = shiftKey
                                ? undefined
                                : { Home: min, End: max }[key];
                            if (by !== undefined) {
                                event.preventDefault();
                                choose(
                                    stepNumber({
                                        value: read(),
                                        by,
                                        ...limits,
                                    }),
                                );
                            } else if (end !== undefined) {
                                event.preventDefault();
                                choose(end);
                            }
                        }}
                    />
                    {controls === "split" && (
                        <InputGroupAddon
                            place="end"
                            className={beside.place}
                            onClick={pressByClick}
                        >
                            {stepper("up", <Plus />, besideLook)}
                        </InputGroupAddon>
                    )}
                    {controls === "stacked" && (
                        <InputGroupAddon
                            place="end"
                            className={numberInputPartClassName("stack")}
                            onClick={pressByClick}
                        >
                            {(["up", "down"] as const).map((way) => (
                                <span key={way} className="flex flex-1">
                                    {stepper(
                                        way,
                                        way === "up" ? (
                                            <ChevronUp className="size-3.5" />
                                        ) : (
                                            <ChevronDown className="size-3.5" />
                                        ),
                                        {
                                            size: "icon-xs",
                                            className: cn(
                                                numberInputPartClassName("arrow"),
                                                numberInputPartClassName(way),
                                            ),
                                        },
                                    )}
                                </span>
                            ))}
                        </InputGroupAddon>
                    )}
                    {name !== undefined && (
                        <input
                            type="hidden"
                            name={name}
                            form={form}
                            disabled={disabled}
                            value={value ?? ""}
                        />
                    )}
                </InputGroup>
            )}
        </ControlLabel>
    );
}
