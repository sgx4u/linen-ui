/**
 * The line of a color picker for the hue or the alpha, a native range field.
 */

import type { ComponentPropsWithRef, ReactElement } from "react";
import { cn } from "linen-ui";
import { formatColor } from "../core/color.js";
import type { PickerColorType } from "../core/color.js";
import { colorSliderClassName } from "../core/color-picker-definition.js";

/** The Props of a ColorSlider, and every other one of an `input`. */
export type ColorSliderPropsType = Omit<
    ComponentPropsWithRef<"input">,
    "children" | "color" | "type" | "value" | "min" | "max" | "step"
> & {
    /** What it changes: the `hue`, or the `alpha`. */
    readonly channel: "hue" | "alpha";
    /** The color. */
    readonly color: PickerColorType;
    /** Runs with the color of the place the user goes to. */
    readonly onColorChange: (color: PickerColorType) => void;
};

/** All hues, from red to red. */
const hues = "linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)";

/**
 * Renders a line of all hues, or of one color from nothing to full.
 *
 * It is a native range field, so its keys and its drag are the browser's.
 *
 * @example
 * <ColorSlider channel="hue" color={color} onColorChange={setColor} />
 * @see ColorArea, for how full and how bright the color is.
 */
export function ColorSlider({
    channel,
    color,
    onColorChange,
    className,
    style,
    onChange,
    ...props
}: ColorSliderPropsType): ReactElement {
    const isHue = channel === "hue";
    const full = formatColor({ ...color, alpha: 1 }, "hex");

    return (
        <input
            data-slot="color-slider"
            type="range"
            dir="ltr"
            aria-label={isHue ? "Hue" : "Alpha"}
            min={0}
            max={isHue ? 360 : 1}
            step={isHue ? 1 : 0.01}
            {...props}
            value={color[channel]}
            className={cn(colorSliderClassName(), className)}
            style={{
                background: isHue
                    ? hues
                    : `linear-gradient(to right, transparent, ${full})`,
                ...style,
            }}
            onChange={(event) => {
                onChange?.(event);
                onColorChange({
                    ...color,
                    [channel]: event.currentTarget.valueAsNumber,
                });
            }}
        />
    );
}
