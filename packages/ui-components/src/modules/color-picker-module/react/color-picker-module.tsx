/**
 * The module of the ColorPicker: its Parts, arranged from a few Props. A
 * ColorPicker Node in a Page document renders through it.
 */

import type { ReactElement } from "react";
import type { PickerFieldCommonPropsType } from "../../../elements/time-picker/react/picker-field.js";
import {
    ColorPickerContent,
    ColorPicker,
    ColorPickerTrigger,
    type ColorPickerPropsType,
    type ColorPickerTriggerPropsType,
    type ColorPickerContentPropsType,
} from "../../../elements/color-picker/react/color-picker.js";
import {
    ColorPickerFields,
    type ColorPickerFieldsPropsType,
} from "../../../elements/color-picker/react/color-field-parts.js";

/** The Props of a `ColorPickerModule`: those of a `ColorPicker`, its look and its Parts. */
export type ColorPickerModulePropsType = Omit<
    PickerFieldCommonPropsType,
    "placeholder"
> &
    Omit<ColorPickerPropsType, "children"> & {
        /** More Props for the button. */
        readonly triggerProps?: ColorPickerTriggerPropsType | undefined;
        /** More Props for the layer. */
        readonly contentProps?:
            Omit<ColorPickerContentPropsType, "children"> | undefined;
        /** More Props for the box of the fields. */
        readonly fieldsProps?: ColorPickerFieldsPropsType | undefined;
    };

/**
 * Renders a button with a color and its value, which opens the fields to change
 * it.
 *
 * `label` draws its Label too; without it a Label of yours names it, or
 * `aria-label`. With a `name`, the form gets the value.
 *
 * @example
 * <ColorPickerModule
 *     label="Brand color"
 *     defaultValue="#7c3aed"
 *     swatches={["#7c3aed", "#059669"]}
 * />
 * @example
 * <ColorPickerModule label="Background" mode="both" alpha formatMenu />
 * @see ColorFields, the fields without a button.
 * @see GradientPickerModule, a gradient as an object, without a button.
 * @see {@link ColorPicker} Composes the Parts by hand.
 */
export function ColorPickerModule({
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
    triggerProps,
    contentProps,
    fieldsProps,
    ...root
}: ColorPickerModulePropsType): ReactElement {
    return (
        <ColorPicker {...root}>
            <ColorPickerTrigger
                variant={variant}
                size={size}
                state={state}
                className={className}
                aria-describedby={describedBy}
                aria-invalid={invalid}
                aria-required={ariaRequired}
                autoFocus={autoFocus}
                onFocus={onFocus}
                onBlur={onBlur}
                {...triggerProps}
            />
            <ColorPickerContent {...contentProps}>
                <ColorPickerFields {...fieldsProps} />
            </ColorPickerContent>
        </ColorPicker>
    );
}
