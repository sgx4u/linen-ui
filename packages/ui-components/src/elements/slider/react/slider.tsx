/**
 * The styled Slider: one native range input, or two on one line for a range.
 * The browser brings the keys, the touch and the form value.
 */

import {
    useEffect,
    useImperativeHandle,
    useLayoutEffect,
    useRef,
    type ComponentPropsWithRef,
    type CSSProperties,
    type MouseEvent,
    type ReactElement,
    type ReactNode,
} from "react";
import { cn, isRtl } from "linen-ui";
import {
    sliderClassName,
    sliderInputClassName,
    sliderProps,
    sliderTrackClassName,
    sliderValueClassName,
    type SliderEffectType,
    type SliderOrientationType,
} from "../core/slider-definition.js";
import {
    type EffectsByNameType,
    useEffects,
    useFormValue,
} from "linen-ui/react";
import { tilt } from "linen-ui/effects/tilt";
import { type InputStateType } from "../../input/core/input-definition.js";
import { GroupLabel } from "../../field/react/field-labels.js";

/** What a Slider holds: one number, or the lower and the upper of two. */
export type SliderValueType = number | readonly [low: number, high: number];

/** The Props of a Slider: its own, and every one of a `div`. */
export type SliderPropsType = Omit<
    ComponentPropsWithRef<"div">,
    "children" | "defaultValue"
> & {
    /** The name. Each end of a range adds its own word to it. */
    readonly label: string;
    /**
     * Whether only a screen reader gets the `label`, as in a Field that shows it.
     * @defaultValue `false`
     */
    readonly labelHidden?: boolean | undefined;
    /** The value. Giving it controls the Slider. */
    readonly value?: SliderValueType | undefined;
    /**
     * The value to start with: a number, or two for a range. It is `min` when it
     * is left out.
     */
    readonly defaultValue?: SliderValueType | undefined;
    /** Runs with each value while the user moves. */
    readonly onValueChange?: ((value: SliderValueType) => void) | undefined;
    /** Runs with the value once the user lets go. */
    readonly onValueCommit?: ((value: SliderValueType) => void) | undefined;
    /**
     * Whether a double click on a thumb takes it back to the `defaultValue`. It
     * does nothing without one. A controlled Slider can have both.
     * @defaultValue `false`
     */
    readonly resetOnDoubleClick?: boolean | undefined;
    /**
     * The smallest value.
     * @defaultValue `0`
     */
    readonly min?: number | undefined;
    /**
     * The largest value.
     * @defaultValue `100`
     */
    readonly max?: number | undefined;
    /**
     * The distance between two values.
     * @defaultValue `1`
     */
    readonly step?: number | undefined;
    /**
     * Whether it cannot be moved and is left out of its form.
     * @defaultValue `false`
     */
    readonly disabled?: boolean | undefined;
    /**
     * Whether it has focus as soon as it is drawn, on the first thumb of a range.
     * @defaultValue `false`
     */
    readonly autoFocus?: boolean | undefined;
    /**
     * Whether the line lies or stands. One that stands grows upwards.
     * @defaultValue `"horizontal"`
     */
    readonly orientation?: SliderOrientationType | undefined;
    /**
     * Whether the value shows over its thumb, or beside it on a line that stands. It
     * needs about 36 pixels of room there.
     * @defaultValue `false`
     */
    readonly showValue?: boolean | undefined;
    /**
     * What the shown value does. `tilt` leans it back by the speed of its
     * thumb. It needs `showValue`.
     */
    readonly effects?: readonly SliderEffectType[] | undefined;
    /** The name the form sends the value under, twice for a range. */
    readonly name?: string | undefined;
    /** Gives the words a screen reader says for a value, such as 5 euros. */
    readonly valueText?: ((value: number) => string) | undefined;
    /**
     * The words for the thumbs of a range, each after the `label` in its name.
     * @defaultValue `["minimum", "maximum"]`
     */
    readonly thumbLabels?: readonly [low: string, high: string] | undefined;
    /**
     * Whether the value is wrong. `danger` tells a screen reader so, as
     * `aria-invalid` does.
     * @defaultValue `"none"`
     */
    readonly state?: InputStateType | undefined;
};

/** The effects of a Slider. An app adds one of its own here. */
const sliderEffects: EffectsByNameType<SliderEffectType> = { tilt };

/** Half of the width of a thumb, in pixels. */
const thumbRadius = 12;

/** Whether the pointer is on the thumb of a range input, and not on its line. */
function isOnThumb({
    clientX,
    clientY,
    currentTarget: input,
}: MouseEvent<HTMLInputElement>): boolean {
    const box = input.getBoundingClientRect();
    const [min, max] = [Number(input.min), Number(input.max)];
    const share = max > min ? (input.valueAsNumber - min) / (max - min) : 0;
    const vertical = input.ariaOrientation === "vertical";
    const place = vertical || isRtl(input) ? 1 - share : share;
    /** The middle of the thumb along a side of the box. */
    const along = (start: number, length: number): number =>
        start + thumbRadius + (length - thumbRadius * 2) * place;
    const x = vertical ? box.left + box.width / 2 : along(box.left, box.width);
    const y = vertical ? along(box.top, box.height) : box.top + box.height / 2;

    return Math.hypot(clientX - x, clientY - y) <= thumbRadius;
}

/** Renders the value of one thumb. A screen reader has it from the thumb. */
function SliderValue({
    place,
    orientation,
    effects,
    children,
}: {
    /** Where the thumb is on the line. */
    readonly place: string;
    /** Whether the line lies or stands. */
    readonly orientation: SliderOrientationType;
    /** The effects of the value. */
    readonly effects: readonly SliderEffectType[] | undefined;
    /** The value, in words. */
    readonly children: ReactNode;
}): ReactElement {
    const target = useEffects<SliderEffectType, HTMLSpanElement>({
        effects,
        byName: sliderEffects,
        ref: undefined,
    });

    return (
        <span
            data-slot="slider-value"
            ref={target}
            className={sliderValueClassName(orientation)}
            style={{ "--place": place } as CSSProperties}
            aria-hidden="true"
        >
            {/* Or right-to-left text draws a minus after the number. */}
            <bdi>{children}</bdi>
        </span>
    );
}

/**
 * Renders a line with a thumb to choose a number, or two thumbs for a range.
 *
 * Each thumb is a `slider`: the arrow keys move it one step, Page Up and Page
 * Down further, and Home and End to the limits. A thumb of a range stops at the
 * other one. With `resetOnDoubleClick` a double click on a thumb takes it back
 * to where it started.
 *
 * @example
 * <Slider label="Volume" defaultValue={40} />
 * <Slider label="Price" defaultValue={[20, 80]} step={5} />
 * <Slider label="Volume" showValue effects={["tilt"]} />
 * <Slider label="Volume" defaultValue={40} resetOnDoubleClick />
 */
export function Slider({
    label,
    labelHidden = false,
    value: valueProp,
    defaultValue,
    onValueChange,
    onValueCommit,
    resetOnDoubleClick = sliderProps.resetOnDoubleClick.default,
    min = sliderProps.min.default,
    max = sliderProps.max.default,
    step = sliderProps.step.default,
    disabled = sliderProps.disabled.default,
    autoFocus = false,
    orientation = sliderProps.orientation.default,
    showValue = sliderProps.showValue.default,
    effects,
    name,
    valueText,
    thumbLabels = ["minimum", "maximum"],
    id,
    "aria-label": ariaLabel = label,
    "aria-labelledby": labelledBy,
    "aria-describedby": describedBy,
    state = "none",
    "aria-invalid": invalid = state === "danger" || undefined,
    ref,
    className,
    ...props
}: SliderPropsType): ReactElement {
    const root = useRef<HTMLDivElement>(null);
    useImperativeHandle(ref, () => root.current as HTMLDivElement, []);
    const [value, setValue, resets] = useFormValue<SliderValueType>({
        value: valueProp,
        defaultValue: defaultValue ?? min,
        onChange: onValueChange,
    });
    const range = typeof value !== "number";
    const thumbs = range ? value : [value];

    const latest = useRef({ value, onValueCommit });
    useLayoutEffect(() => {
        latest.current = { value, onValueCommit };
    });
    // React's `onChange` runs on every move. The browser's own `change` runs
    // once the user lets go.
    useEffect(() => {
        const line = root.current as HTMLDivElement;
        /** Tells the parent the value the user has let go at. */
        const commit = (): void => {
            latest.current.onValueCommit?.(latest.current.value);
        };
        line.addEventListener("change", commit);

        return () => {
            line.removeEventListener("change", commit);
        };
    }, []);

    // A press on the line brings the thumb under the pointer, so only a double
    // click whose two presses both began on the thumb counts.
    const presses = useRef<readonly boolean[]>([]);

    /** Takes a thumb back to the default value, up to the other thumb. */
    function reset(index: number): void {
        if (!resetOnDoubleClick || defaultValue === undefined) return;
        if (presses.current.length < 2 || presses.current.includes(false)) {
            return;
        }
        const start =
            typeof defaultValue === "number"
                ? defaultValue
                : (defaultValue[index] as number);
        let next: SliderValueType = start;
        if (range) {
            next =
                index === 0
                    ? [Math.min(start, value[1]), value[1]]
                    : [value[0], Math.max(start, value[0])];
        }
        setValue(next);
        onValueCommit?.(next);
    }

    /** The middle of a thumb of 24 pixels, which stays inside the line. */
    const middleOf = (one: number): string => {
        const share = max > min ? (one - min) / (max - min) : 0;

        return `calc(12px + (100% - 24px) * ${String(share)})`;
    };

    return (
        <GroupLabel label={label} hidden={labelHidden}>
            <div
                data-slot="slider"
                data-status={state}
                {...props}
                // A Field gives it to its control, and a slider has none.
                aria-required={undefined}
                ref={root}
                className={cn(sliderClassName(orientation), className)}
            >
                <span
                    data-slot="slider-track"
                    className={sliderTrackClassName(orientation)}
                    style={
                        {
                            "--from": range ? middleOf(value[0]) : "0%",
                            "--to": middleOf(
                                thumbs[thumbs.length - 1] as number,
                            ),
                        } as CSSProperties
                    }
                />
                {thumbs.map((thumb, index) => (
                    <input
                        data-slot="slider-thumb"
                        key={index}
                        ref={index === 0 ? resets : undefined}
                        type="range"
                        className={sliderInputClassName(orientation, range)}
                        // Two thumbs at the last step can only be moved by the
                        // lower one, so it goes on top there. That step is less
                        // than `max` when the steps do not end at it. The factor is
                        // for decimals, such as 1.2 - 0.1, which is under 1.1.
                        style={
                            range &&
                            index === 0 &&
                            value[0] > max - step * 0.999
                                ? { zIndex: 1 }
                                : undefined
                        }
                        aria-label={
                            range
                                ? `${ariaLabel}, ${thumbLabels[index] as string}`
                                : ariaLabel
                        }
                        // A range keeps the words that tell its thumbs apart.
                        aria-labelledby={range ? undefined : labelledBy}
                        aria-describedby={describedBy}
                        aria-invalid={invalid}
                        id={index === 0 ? id : undefined}
                        aria-orientation={orientation}
                        aria-valuetext={valueText?.(thumb)}
                        name={name}
                        min={min}
                        max={max}
                        step={step}
                        disabled={disabled}
                        autoFocus={autoFocus && index === 0}
                        value={thumb}
                        onPointerDown={(event) => {
                            presses.current = [
                                ...presses.current.slice(-1),
                                isOnThumb(event),
                            ];
                        }}
                        onDoubleClick={() => {
                            reset(index);
                        }}
                        onChange={(event) => {
                            const next = event.currentTarget.valueAsNumber;
                            if (!range) setValue(next);
                            else if (index === 0) {
                                setValue([Math.min(next, value[1]), value[1]]);
                            } else
                                setValue([value[0], Math.max(next, value[0])]);
                        }}
                    />
                ))}
                {showValue &&
                    thumbs.map((thumb, index) => (
                        <SliderValue
                            key={index}
                            place={middleOf(thumb)}
                            orientation={orientation}
                            effects={effects}
                        >
                            {valueText?.(thumb) ?? thumb}
                        </SliderValue>
                    ))}
            </div>
        </GroupLabel>
    );
}
