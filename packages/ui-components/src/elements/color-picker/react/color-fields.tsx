/**
 * Everything that changes a color, without a button around it.
 */

import type { ReactElement } from "react";
import { ColorPickerFields } from "./color-field-parts.js";
import { ColorPicker, type ColorFieldsLookType } from "./color-picker.js";

/** The Props of `ColorFields`. */
export type ColorFieldsPropsType = ColorFieldsLookType & {
    /** The color, as CSS writes it. */
    readonly value: string;
    /** Runs with the color the user chooses, written as `format` says. */
    readonly onValueChange: (value: string) => void;
};

/**
 * Renders the square, the line of hues, the line of the alpha, a text field, the
 * colors of `swatches`, and a pipette where the browser has one.
 *
 * A color typed in any of the formats is taken once it is one.
 *
 * @example
 * <ColorFields value={color} onValueChange={setColor} alpha />
 * @see ColorPickerModule, the same behind a button.
 * @see {@link ColorPicker} Composes the Parts by hand.
 */
export function ColorFields(props: ColorFieldsPropsType): ReactElement {
    return (
        <ColorPicker {...props}>
            <ColorPickerFields />
        </ColorPicker>
    );
}
