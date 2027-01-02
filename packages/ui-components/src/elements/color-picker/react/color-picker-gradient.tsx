/** The Parts of a ColorPicker that choose between a color and a gradient. */

import type { ReactElement } from "react";
import { Plus, Trash } from "lucide-react";
import { cn } from "linen-ui";
import { emptiestPlace } from "../core/color.js";
import type { GradientStopType } from "../core/color.js";
import { colorPickerPartClassName } from "../core/color-picker-definition.js";
import { Button, type ButtonPropsType } from "../../button/react/button.js";
import {
    Checkbox,
    type CheckboxPropsType,
} from "../../checkbox/react/checkbox.js";
import { useColorPicker } from "./color-picker.js";
import { GradientBar, type GradientBarPropsType } from "./gradient-bar.js";
import {
    gradientLabels,
    GradientPicker,
    GradientPickerAngle,
    GradientPickerType,
    type GradientLabelsType,
    type GradientPickerAnglePropsType,
    type GradientPickerPropsType,
    type GradientPickerTypePropsType,
} from "./gradient-picker.js";

/** The Props of a `ColorPickerMode`: those of a Checkbox. */
export type ColorPickerModePropsType = Omit<
    CheckboxPropsType,
    "checked" | "defaultChecked" | "onCheckedChange" | "indeterminate" | "size"
> & {
    /**
     * The size, one of those of a Checkbox.
     * @defaultValue `"sm"`
     */
    readonly size?: CheckboxPropsType["size"];
    /**
     * The words beside the checkbox.
     * @defaultValue `"Gradient"`
     */
    readonly label?: string | undefined;
};

/** The Props of a `ColorPickerGradientBar`: those of a GradientBar. */
export type ColorPickerGradientBarPropsType = Omit<
    GradientBarPropsType,
    "stops" | "onStopsChange" | "selected" | "onSelectedChange"
>;

/** The Props of a button with an icon, whose words are in `labels`. */
export type ColorPickerGradientButtonPropsType = Omit<
    ButtonPropsType,
    "label" | "children" | "aria-label"
>;

/** The Props of `ColorPickerGradientFields`: those of a `div`, and its words. */
export type ColorPickerGradientFieldsPropsType = Omit<
    GradientPickerPropsType,
    "label" | "value" | "defaultValue" | "onValueChange" | "labels" | "state"
> & {
    /**
     * The accessible name of the group.
     * @defaultValue `"Gradient"`
     */
    readonly label?: string | undefined;
    /** The words of its fields, for another language. */
    readonly labels?: Partial<GradientLabelsType> | undefined;
    /** More Props for the line of the angle. */
    readonly angleProps?: GradientPickerAnglePropsType | undefined;
    /** More Props for the choice of the kind. */
    readonly typeProps?: GradientPickerTypePropsType | undefined;
    /** More Props for the button that adds a color. `labels` has its words. */
    readonly addProps?: ColorPickerGradientButtonPropsType | undefined;
    /** More Props for the button that removes one. `labels` has its words. */
    readonly removeProps?: ColorPickerGradientButtonPropsType | undefined;
};

/**
 * Renders the checkbox that turns the one color into a gradient and back, and
 * nothing unless the root has `mode="both"`. Each keeps what was chosen in it.
 *
 * @throws {Error} When it is not inside a `ColorPicker`.
 * @example
 * <ColorPickerMode />
 * @see {@link ColorPickerGradientBar}
 */
export function ColorPickerMode({
    label = "Gradient",
    ...props
}: ColorPickerModePropsType): ReactElement | null {
    const { mode, gradient, setKind, disabled } =
        useColorPicker("ColorPickerMode");
    if (mode !== "both") return null;

    return (
        <Checkbox
            data-slot="color-picker-mode"
            size="sm"
            disabled={disabled}
            {...props}
            label={label}
            checked={gradient !== undefined}
            onCheckedChange={(checked) => {
                setKind(checked ? "gradient" : "solid");
            }}
        />
    );
}

/**
 * Renders the gradient as a bar with a thumb to drag for each color, and nothing
 * for one color. The other fields change the color whose thumb is chosen.
 *
 * @throws {Error} When it is not inside a `ColorPicker`.
 * @example
 * <ColorPickerGradientBar />
 * @see GradientBar, the same with colors of your own.
 */
export function ColorPickerGradientBar(
    props: ColorPickerGradientBarPropsType,
): ReactElement | null {
    const { gradient, setGradient, selected, setSelected, disabled } =
        useColorPicker("ColorPickerGradientBar");
    if (gradient === undefined) return null;

    return (
        <GradientBar
            data-slot="color-picker-gradient-bar"
            disabled={disabled}
            {...props}
            stops={gradient.stops}
            onStopsChange={(stops) => {
                setGradient({ ...gradient, stops });
            }}
            selected={selected}
            onSelectedChange={setSelected}
        />
    );
}

/**
 * Renders the angle of the gradient, and on one line its kind and the buttons that
 * add a color and remove the chosen one, and nothing for one color.
 *
 * @throws {Error} When it is not inside a `ColorPicker`.
 * @example
 * <ColorPickerGradientFields />
 * @see {@link ColorPickerGradientBar}
 */
export function ColorPickerGradientFields({
    label = "Gradient",
    labels,
    angleProps,
    typeProps,
    addProps,
    removeProps,
    className,
    children,
    ...props
}: ColorPickerGradientFieldsPropsType): ReactElement | null {
    const { gradient, setGradient, selected, setSelected, disabled } =
        useColorPicker("ColorPickerGradientFields");
    if (gradient === undefined) return null;

    const { stops } = gradient;
    const { add, remove } = { ...gradientLabels, ...labels };

    return (
        <div
            data-slot="color-picker-gradient-fields"
            {...props}
            className={cn("w-full", className)}
        >
            <GradientPicker
                label={label}
                labels={labels}
                value={gradient}
                onValueChange={setGradient}
                className="w-full"
            >
                <GradientPickerAngle disabled={disabled} {...angleProps} />
                <div
                    data-slot="color-picker-gradient-actions"
                    className={cn(
                        colorPickerPartClassName("gradientStopRow"),
                        "items-end",
                    )}
                >
                    <GradientPickerType
                        disabled={disabled}
                        {...typeProps}
                        className={cn("min-w-0 flex-1", typeProps?.className)}
                    />
                    <Button
                        data-slot="color-picker-gradient-add"
                        size="sm"
                        variant="outline"
                        disabled={disabled}
                        {...addProps}
                        aria-label={add}
                        className={cn(
                            colorPickerPartClassName("gradientIconButton"),
                            addProps?.className,
                        )}
                        onClick={(event) => {
                            const { color } = stops[
                                selected
                            ] as GradientStopType;
                            setGradient({
                                ...gradient,
                                stops: [
                                    ...stops,
                                    { color, position: emptiestPlace(stops) },
                                ],
                            });
                            setSelected(stops.length);

                            return addProps?.onClick?.(event);
                        }}
                    >
                        <Plus
                            className={colorPickerPartClassName("gradientIcon")}
                            aria-hidden="true"
                        />
                    </Button>
                    <Button
                        data-slot="color-picker-gradient-remove"
                        size="sm"
                        variant="outline"
                        {...removeProps}
                        aria-label={remove(selected + 1)}
                        className={cn(
                            colorPickerPartClassName("gradientIconButton"),
                            removeProps?.className,
                        )}
                        disabled={
                            (removeProps?.disabled ?? disabled) ||
                            stops.length < 3
                        }
                        // At two colors it is disabled, and must keep the focus.
                        focusableWhenDisabled={
                            !(removeProps?.disabled ?? disabled)
                        }
                        onClick={(event) => {
                            setGradient({
                                ...gradient,
                                stops: stops.filter((_, at) => at !== selected),
                            });

                            return removeProps?.onClick?.(event);
                        }}
                    >
                        <Trash
                            className={colorPickerPartClassName("gradientIcon")}
                            aria-hidden="true"
                        />
                    </Button>
                </div>
                {children}
            </GradientPicker>
        </div>
    );
}
