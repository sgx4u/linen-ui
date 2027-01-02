/**
 * The Parts of the styled GradientPicker.
 */

import {
    createContext,
    useContext,
    useRef,
    type ComponentPropsWithRef,
    type ReactElement,
    type ReactNode,
} from "react";
import { Plus, Trash } from "lucide-react";
import { wrapNumber } from "@sgx4u/number";
import { cn } from "linen-ui";
import { gradientCss } from "../core/color.js";
import type { GradientStopType, GradientType } from "../core/color.js";
import type { InputStateType } from "../../input/core/input-definition.js";
import { isDrawn, Slot, useFormValue } from "linen-ui/react";
import {
    colorPickerClassName,
    colorPickerPartClassName,
} from "../core/color-picker-definition.js";
import { Button, type ButtonPropsType } from "../../button/react/button.js";
import type {
    OutlineButtonType,
    SmallButtonType,
} from "../../button/react/button-defaults.js";
import { nameFor } from "../../button/react/name-for.js";
import type { SmallInputType } from "../../input/react/input-defaults.js";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    type SelectPropsType,
    type SelectTriggerPropsType,
} from "../../select/react/select.js";
import { ControlLabel } from "../../field/react/field-labels.js";
import { Slider, type SliderPropsType } from "../../slider/react/slider.js";
import {
    ColorPicker,
    ColorPickerContent,
    ColorPickerTrigger,
} from "./color-picker.js";
import {
    ColorPickerAlpha,
    ColorPickerArea,
    ColorPickerFields,
    ColorPickerFormat,
    ColorPickerHue,
} from "./color-field-parts.js";

/** The words of the Parts of a GradientPicker. */
export type GradientLabelsType = {
    /** Names the list of kinds. */
    readonly type: string;
    /** The kind that goes along a line. */
    readonly linear: string;
    /** The kind that goes out from the middle. */
    readonly radial: string;
    /** The kind that goes around the middle. */
    readonly conic: string;
    /** Names the angle. */
    readonly angle: string;
    /** Names the color with a number, from 1. */
    readonly color: (number: number) => string;
    /** Names the button that removes the color with a number. */
    readonly remove: (number: number) => string;
    /** Names the place of the color with a number. */
    readonly position: (number: number) => string;
    /** The words of the button that adds a color. */
    readonly add: string;
    /** Names the bar with a thumb for each color. */
    readonly bar: string;
    /** Names the group of the kind, the angle and the buttons. */
    readonly fields: string;
    /** Names the square of a color. */
    readonly area: string;
    /** The words for a place on the square, both in percent. */
    readonly areaValue: (saturation: number, brightness: number) => string;
    /** Names the line of hues. */
    readonly hue: string;
    /** Names the line of the alpha. */
    readonly alpha: string;
    /** Names the written color. */
    readonly value: string;
    /** Names the button that takes a color of the screen. */
    readonly pipette: string;
    /** Names the menu of the formats. */
    readonly format: string;
};

/** The Props of a `GradientPicker`, and every other one of a `div`. */
export type GradientPickerPropsType = Omit<
    ComponentPropsWithRef<"div">,
    "defaultValue" | "onChange"
> & {
    /** The accessible name of the group. */
    readonly label: string;
    /** The gradient. Giving it controls the GradientPicker. */
    readonly value?: GradientType | undefined;
    /** The gradient to start with, or one from black to white. */
    readonly defaultValue?: GradientType | undefined;
    /** Runs with the gradient after each change. */
    readonly onValueChange?: ((value: GradientType) => void) | undefined;
    /** The words of its Parts, for another language. */
    readonly labels?: Partial<GradientLabelsType> | undefined;
    /**
     * Whether the value is wrong, as a Field with an error says. It is in
     * `data-status`, for a look of your own.
     */
    readonly state?: InputStateType | undefined;
};

/** The Props of a `GradientPickerPreview`: those of a `div`. */
export type GradientPickerPreviewPropsType = ComponentPropsWithRef<"div">;

/**
 * The Props of a `GradientPickerType`: those of a `SelectTrigger`, and the
 * label, name and disabled state of its Select.
 */
export type GradientPickerTypePropsType = Omit<
    SelectTriggerPropsType,
    "children" | "name" | "size"
> &
    SmallInputType &
    Pick<SelectPropsType, "name" | "disabled"> & {
        /** The words of its Label, drawn above it. */
        readonly label?: string | undefined;
    };

/** The Props of a `GradientPickerAngle`: those of a Slider. */
export type GradientPickerAnglePropsType = Omit<
    SliderPropsType,
    "label" | "value" | "defaultValue" | "onValueChange" | "max"
> & {
    /**
     * The largest angle, in degrees.
     * @defaultValue `360`
     */
    readonly max?: number | undefined;
};

/** The Props of a `GradientPickerStop`, and every other one of a `div`. */
export type GradientPickerStopPropsType = ComponentPropsWithRef<"div"> & {
    /** Which color of the gradient it changes, from 0. */
    readonly index: number;
};

/** The Props of a `GradientPickerAdd`: those of a Button. */
export type GradientPickerAddPropsType = Omit<
    ButtonPropsType,
    "variant" | "size"
> &
    OutlineButtonType &
    SmallButtonType;

/** What a GradientPicker shares with its Parts. */
type GradientPickerSharedType = {
    /** The gradient. */
    readonly value: GradientType;
    /** Chooses a gradient. */
    readonly setValue: (value: GradientType) => void;
    readonly labels: GradientLabelsType;
};

const GradientPickerContext = createContext<GradientPickerSharedType | null>(
    null,
);

/**
 * Gives what the GradientPicker around a Part shares.
 *
 * @throws {Error} When `part` is not inside a `GradientPicker`.
 */
function useGradientPicker(part: string): GradientPickerSharedType {
    const picker = useContext(GradientPickerContext);
    if (picker === null)
        throw new Error(`${part} must be inside a GradientPicker.`);

    return picker;
}

/** From black to white. */
export const greys: GradientType = {
    type: "linear",
    angle: 90,
    stops: [
        { color: "#000000", position: 0 },
        { color: "#ffffff", position: 100 },
    ],
};

/** The words it says when the app gives none. */
export const gradientLabels: GradientLabelsType = {
    type: "Kind",
    linear: "Linear",
    radial: "Radial",
    conic: "Conic",
    angle: "Angle",
    color: (number) => `Color ${String(number)}`,
    remove: (number) => `Remove color ${String(number)}`,
    position: (number) => `Place of color ${String(number)}`,
    add: "Add a color",
    bar: "Colors of the gradient",
    fields: "Gradient",
    area: "Color",
    areaValue: (saturation, brightness) =>
        `Saturation ${String(saturation)}%, brightness ${String(brightness)}%`,
    hue: "Hue",
    alpha: "Alpha",
    value: "Color value",
    pipette: "Take a color of the screen",
    format: "Format",
};

const kinds = ["linear", "radial", "conic"] as const;

/**
 * Holds a gradient, and draws the group around its fields.
 *
 * @example
 * <GradientPicker label="Background">
 *     <GradientPickerPreview />
 *     <GradientPickerType />
 *     <GradientPickerAngle />
 *     <GradientPickerStops />
 *     <GradientPickerAdd />
 * </GradientPicker>
 * @see GradientPickerModule, one bar with the fields of the chosen color.
 */
export function GradientPicker({
    label,
    value: valueProp,
    defaultValue = greys,
    onValueChange,
    labels,
    state,
    className,
    ...props
}: GradientPickerPropsType): ReactElement {
    const [value, setValue, resets] = useFormValue({
        value: valueProp,
        defaultValue,
        onChange: onValueChange,
    });

    return (
        <GradientPickerContext
            value={{
                value,
                setValue,
                labels: { ...gradientLabels, ...labels },
            }}
        >
            <Slot ref={resets}>
                <div
                    role="group"
                    aria-label={label}
                    data-status={state}
                    {...props}
                    // A Field gives it to its control, and a group has none.
                    aria-required={undefined}
                    // Last, because a stop that is removed finds the others by it.
                    data-slot="gradient-picker"
                    className={cn(colorPickerClassName(), className)}
                />
            </Slot>
        </GradientPickerContext>
    );
}

/**
 * Renders a bar with the colors at their places.
 *
 * @throws {Error} When it is not inside a `GradientPicker`.
 * @example
 * <GradientPickerPreview />
 * @see {@link GradientPicker}
 */
export function GradientPickerPreview({
    className,
    style,
    ...props
}: GradientPickerPreviewPropsType): ReactElement {
    const { value } = useGradientPicker("GradientPickerPreview");

    return (
        <div
            data-slot="gradient-picker-preview"
            {...props}
            className={cn(
                colorPickerPartClassName("gradientPreview"),
                className,
            )}
            style={{
                // Along the line of the places, whatever its direction is.
                background: gradientCss({
                    type: "linear",
                    angle: 90,
                    stops: value.stops,
                }),
                ...style,
            }}
        />
    );
}

/**
 * Renders the Select of the kind of the gradient.
 *
 * @throws {Error} When it is not inside a `GradientPicker`.
 * @example
 * <GradientPickerType />
 * @see {@link GradientPickerAngle}
 */
export function GradientPickerType({
    label,
    id,
    name: fieldName,
    disabled,
    "aria-label": ariaLabel,
    ...props
}: GradientPickerTypePropsType): ReactElement {
    const { value, setValue, labels } = useGradientPicker("GradientPickerType");
    // A `label` that is drawn names it.
    const name = ariaLabel ?? (label === undefined ? labels.type : undefined);

    return (
        <ControlLabel label={label} id={id}>
            {(controlId) => (
                <Select
                    name={fieldName}
                    disabled={disabled}
                    value={value.type}
                    onValueChange={(next) => {
                        setValue({
                            ...value,
                            type: next as GradientType["type"],
                        });
                    }}
                >
                    <SelectTrigger
                        data-slot="gradient-picker-type"
                        size="sm"
                        {...props}
                        id={controlId}
                        aria-label={name}
                    />
                    <SelectContent>
                        {kinds.map((kind) => (
                            <SelectItem key={kind} value={kind}>
                                {labels[kind]}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            )}
        </ControlLabel>
    );
}

/**
 * Renders the angle and its Slider on one line, and nothing for a radial gradient,
 * which has none. With `labelHidden` only the Slider shows. An angle that is not on
 * the line, such as -45, shows as the same direction on it, 315, where the line has
 * that direction.
 *
 * @throws {Error} When it is not inside a `GradientPicker`.
 * @example
 * <GradientPickerAngle />
 * @see {@link GradientPickerType}
 */
export function GradientPickerAngle({
    labelHidden = false,
    valueText = degreesOf,
    min = 0,
    max = 360,
    ...props
}: GradientPickerAnglePropsType): ReactElement | null {
    const { value, setValue, labels } = useGradientPicker("GradientPickerAngle");
    if (value.type === "radial") return null;

    const isOnLine = value.angle >= min && value.angle <= max;
    const wrapped = wrapNumber({
        value: value.angle,
        lower: min,
        upper: min + 360,
    }) as number;
    const angle = isOnLine || wrapped > max ? value.angle : wrapped;

    return (
        <div
            data-slot="gradient-picker-angle-row"
            className={colorPickerPartClassName("gradientAngle")}
        >
            {!labelHidden && (
                // The Slider has the name and the value for a screen reader.
                <span
                    data-slot="gradient-picker-angle-label"
                    className={colorPickerPartClassName("gradientAngleLabel")}
                    aria-hidden="true"
                >
                    {`${labels.angle} (${valueText(angle)})`}
                </span>
            )}
            <Slider
                data-slot="gradient-picker-angle"
                {...props}
                min={min}
                max={max}
                label={labels.angle}
                labelHidden
                valueText={valueText}
                value={angle}
                onValueChange={(next) => {
                    setValue({ ...value, angle: next as number });
                }}
            />
        </div>
    );
}

/** Writes an angle in degrees. */
function degreesOf(angle: number): string {
    return `${String(angle)}°`;
}

/**
 * Renders one color of the gradient: its ColorPicker, its place and a button to
 * remove it. Its `children` come after them.
 *
 * @throws {Error} When it is not inside a `GradientPicker`.
 * @example
 * <GradientPickerStop index={0} />
 * @see {@link GradientPickerStops}
 */
export function GradientPickerStop({
    index,
    className,
    children,
    ...props
}: GradientPickerStopPropsType): ReactElement {
    const { value, setValue, labels } = useGradientPicker("GradientPickerStop");
    const { stops } = value;
    const { color, position } = stops[index] as GradientStopType;
    const number = index + 1;
    const remove = useRef<HTMLElement>(null);
    /** Changes the color or its place. */
    const change = (next: Partial<GradientStopType>): void => {
        setValue({
            ...value,
            stops: stops.map((stop, at) =>
                at === index ? { ...stop, ...next } : stop,
            ),
        });
    };

    return (
        <div
            data-slot="gradient-picker-stop"
            {...props}
            className={cn(colorPickerPartClassName("gradientStop"), className)}
        >
            <div
                data-slot="gradient-picker-stop-row"
                className={colorPickerPartClassName("gradientStopRow")}
            >
                <ColorPicker
                    alpha
                    aria-label={labels.color(number)}
                    value={color}
                    onValueChange={(next) => {
                        change({ color: next });
                    }}
                >
                    <ColorPickerTrigger size="sm" />
                    <ColorPickerContent>
                        <ColorPickerFields>
                            <ColorPickerArea
                                aria-label={labels.area}
                                valueText={labels.areaValue}
                            />
                            <ColorPickerHue aria-label={labels.hue} />
                            <ColorPickerAlpha aria-label={labels.alpha} />
                            <ColorPickerFormat
                                valueLabel={labels.value}
                                pipetteLabel={labels.pipette}
                            />
                        </ColorPickerFields>
                    </ColorPickerContent>
                </ColorPicker>
                <Button
                    data-slot="gradient-picker-stop-remove"
                    size="sm"
                    variant="ghost"
                    ref={remove}
                    aria-label={labels.remove(number)}
                    className={colorPickerPartClassName("gradientIconButton")}
                    disabled={stops.length < 3}
                    // At two colors it is disabled, and must keep the focus.
                    focusableWhenDisabled
                    onClick={() => {
                        // The last button goes away, so focus moves back one.
                        if (index === stops.length - 1) {
                            const all = remove.current
                                ?.closest("[data-slot=gradient-picker]")
                                ?.querySelectorAll<HTMLElement>("[data-slot=gradient-picker-stop-remove]");
                            all?.[index - 1]?.focus();
                        }
                        setValue({
                            ...value,
                            stops: stops.filter((_, at) => at !== index),
                        });
                    }}
                >
                    <Trash
                        className={colorPickerPartClassName("gradientIcon")}
                        aria-hidden="true"
                    />
                </Button>
            </div>
            <Slider
                data-slot="gradient-picker-stop-position"
                label={labels.position(number)}
                value={position}
                onValueChange={(next) => {
                    change({ position: next as number });
                }}
            />
            {children}
        </div>
    );
}

/**
 * Renders a `GradientPickerStop` for every color. It draws no element of its
 * own.
 *
 * @throws {Error} When it is not inside a `GradientPicker`.
 * @example
 * <GradientPickerStops />
 * @see {@link GradientPickerStop}
 */
export function GradientPickerStops(): ReactNode {
    const { value } = useGradientPicker("GradientPickerStops");

    return value.stops.map((_, index) => (
        <GradientPickerStop key={index} index={index} />
    ));
}

/**
 * Renders the Button that adds a color at the end. Its own `onClick` runs after
 * that. An icon alone as its children is named by the `labels` of the picker.
 *
 * @throws {Error} When it is not inside a `GradientPicker`.
 * @example
 * <GradientPickerAdd />
 * @see {@link GradientPickerStops}
 */
export function GradientPickerAdd({
    onClick,
    children,
    label,
    ...props
}: GradientPickerAddPropsType): ReactElement {
    const { value, setValue, labels } = useGradientPicker("GradientPickerAdd");
    const words = isDrawn(children) ? children : label;

    return (
        <Button
            data-slot="gradient-picker-add"
            size="sm"
            variant="outline"
            {...props}
            aria-label={
                props["aria-label"] ?? nameFor(words, labels.add, label)
            }
            onClick={(event) => {
                const last = value.stops.at(-1) as GradientStopType;
                setValue({
                    ...value,
                    stops: [...value.stops, { ...last, position: 100 }],
                });

                return onClick?.(event);
            }}
        >
            {isDrawn(words) ? (
                words
            ) : (
                <>
                    <Plus
                        className={colorPickerPartClassName("gradientIcon")}
                        aria-hidden="true"
                    />
                    {labels.add}
                </>
            )}
        </Button>
    );
}
