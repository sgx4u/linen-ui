/**
 * The module of the GradientPicker: the fields of a ColorPicker that chooses a
 * gradient, with the gradient as an object.
 */

import type { ReactElement } from "react";
import { Slot, useFormValue } from "linen-ui/react";
import {
    gradientCss,
    parseGradient,
    type GradientType,
} from "../../../elements/color-picker/core/color.js";
import {
    ColorPickerAlpha,
    ColorPickerArea,
    ColorPickerFields,
    ColorPickerFormat,
    ColorPickerHue,
    ColorPickerSwatches,
} from "../../../elements/color-picker/react/color-field-parts.js";
import {
    ColorPicker,
    type ColorPickerPropsType,
} from "../../../elements/color-picker/react/color-picker.js";
import {
    ColorPickerGradientBar,
    ColorPickerGradientFields,
    type ColorPickerGradientBarPropsType,
    type ColorPickerGradientFieldsPropsType,
} from "../../../elements/color-picker/react/color-picker-gradient.js";
import {
    gradientLabels,
    greys,
    type GradientPickerPropsType,
} from "../../../elements/color-picker/react/gradient-picker.js";

/** The Props of a `GradientPickerModule`: the gradient, and its Parts. */
export type GradientPickerModulePropsType = Omit<
    GradientPickerPropsType,
    "children"
> &
    Pick<
        ColorPickerPropsType,
        "format" | "formatMenu" | "swatches" | "disabled"
    > &
    Pick<
        ColorPickerGradientFieldsPropsType,
        "angleProps" | "typeProps" | "addProps" | "removeProps"
    > & {
        /**
         * Whether the alpha of a color can be changed.
         * @defaultValue `true`
         */
        readonly alpha?: boolean | undefined;
        /** More Props for the bar of the colors. */
        readonly barProps?: ColorPickerGradientBarPropsType | undefined;
    };

/**
 * Renders a gradient and the fields to change it: a bar with a thumb for each
 * color, the fields of the chosen color, the angle and the kind. It keeps two
 * colors at least, and gives them in the order of their places.
 *
 * `gradientCss`, in `color.ts` of the ColorPicker, writes the value for a style.
 *
 * @example
 * <GradientPickerModule label="Background" onValueChange={setGradient} />
 * @see ColorPickerModule, the same behind a button, with the value as CSS text.
 * @see {@link ColorPicker} Composes the Parts by hand.
 */
export function GradientPickerModule({
    label,
    value: valueProp,
    defaultValue = greys,
    onValueChange,
    labels,
    alpha = true,
    format,
    formatMenu,
    swatches,
    disabled,
    barProps,
    angleProps,
    typeProps,
    addProps,
    removeProps,
    state,
    ...props
}: GradientPickerModulePropsType): ReactElement {
    const [value, setValue, resets] = useFormValue({
        value: valueProp,
        defaultValue,
        onChange: onValueChange,
    });
    const words = { ...gradientLabels, ...labels };

    return (
        <ColorPicker
            mode="gradient"
            alpha={alpha}
            format={format}
            formatMenu={formatMenu}
            swatches={swatches}
            disabled={disabled}
            value={gradientCss(value)}
            onValueChange={(text) => {
                const next = parseGradient(text) as GradientType;
                // CSS has no angle for a radial one, so its own is kept.
                const isRadial =
                    next.type === "radial" || value.type === "radial";
                setValue(isRadial ? { ...next, angle: value.angle } : next);
            }}
        >
            <Slot ref={resets}>
                <ColorPickerFields
                    aria-label={label}
                    data-status={state}
                    {...props}
                    // A Field gives it to its control, and a group has none.
                    aria-required={undefined}
                >
                    <ColorPickerGradientBar
                        label={words.bar}
                        stopLabel={words.position}
                        {...barProps}
                    />
                    <ColorPickerArea
                        aria-label={words.area}
                        valueText={words.areaValue}
                    />
                    <ColorPickerHue aria-label={words.hue} />
                    <ColorPickerAlpha aria-label={words.alpha} />
                    <ColorPickerFormat
                        valueLabel={words.value}
                        pipetteLabel={words.pipette}
                        formatLabel={words.format}
                    />
                    <ColorPickerSwatches />
                    <ColorPickerGradientFields
                        label={words.fields}
                        labels={labels}
                        angleProps={angleProps}
                        typeProps={typeProps}
                        addProps={addProps}
                        removeProps={removeProps}
                    />
                </ColorPickerFields>
            </Slot>
        </ColorPicker>
    );
}
