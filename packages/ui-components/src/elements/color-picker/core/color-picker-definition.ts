/**
 * The styled ColorPicker's Definition.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";
import { inputProps } from "../../input/core/input-definition.js";

const colorPickerClasses = {
    base: "flex w-60 flex-col gap-3",
};

const colorAreaClasses = {
    base: "relative h-36 w-full cursor-crosshair touch-none rounded-md bg-[linear-gradient(to_top,black,transparent),linear-gradient(to_right,white,transparent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary aria-disabled:cursor-not-allowed aria-disabled:opacity-50 forced-colors:forced-color-adjust-none",
};

const colorThumbClasses = {
    base: "pointer-events-none absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-light shadow-md",
};

const colorSliderClasses = {
    base: "m-0 h-3 w-full cursor-pointer appearance-none rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50 forced-colors:forced-color-adjust-none [&::-moz-range-thumb]:size-3 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-light [&::-moz-range-thumb]:bg-transparent [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-light [&::-webkit-slider-thumb]:shadow-md",
};

const colorSwatchClasses = {
    base: "relative block size-5 shrink-0 overflow-hidden rounded-md border bg-[conic-gradient(var(--color-muted)_25%,transparent_0_50%,var(--color-muted)_0_75%,transparent_0)] bg-size-[12px_12px]",
};

const gradientThumbClasses = {
    base: "absolute top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 cursor-grab touch-none rounded-full border-2 border-light shadow-md ring-1 ring-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:cursor-grabbing aria-disabled:cursor-not-allowed data-current:z-10 data-current:ring-2 data-current:ring-primary forced-colors:forced-color-adjust-none",
};

/** The Props of the ColorPicker: the source of their values and defaults. */
export const colorPickerProps = {
    label: { type: "text", required: true },
    name: { type: "text" },
    defaultValue: { type: "text", default: "#000000" },
    mode: {
        type: "enum",
        values: ["solid", "gradient", "both"],
        default: "solid",
    },
    alpha: { type: "boolean", default: false },
    format: { type: "enum", values: ["hex", "rgb", "hsl"], default: "hex" },
    disabled: { type: "boolean", default: false },
    variant: inputProps.variant as typeof inputProps.variant,
    size: inputProps.size as typeof inputProps.size,
    state: inputProps.state as typeof inputProps.state,
} as const;

/**
 * The ColorPicker: a button with a color, which opens the fields to change
 * it.
 */
export const colorPickerDefinition: ComponentDefinitionType<
    typeof colorPickerProps
> = /* @__PURE__ */ defineComponent({
    name: "ColorPicker",
    description: "Chooses a color.",
    pattern: "static",
    parts: {
        root: { element: "button", role: "combobox", nameRequired: true },
        area: { element: "div", role: "slider" },
    },
    props: colorPickerProps,
    classes: colorPickerClasses,
});

/**
 * Gives the classes of the box around the fields of a color.
 *
 * @example
 * colorPickerClassName();
 * @see {@link colorPickerDefinition} The Definition of the ColorPicker.
 */
export function colorPickerClassName(): string {
    return classNameOf(colorPickerClasses);
}

/**
 * Gives the classes of the square of one hue. It gets full color to the right
 * and black to the bottom.
 *
 * @example
 * colorAreaClassName();
 * @see {@link colorPickerDefinition} The Definition of the ColorPicker.
 */
export function colorAreaClassName(): string {
    return classNameOf(colorAreaClasses);
}

/**
 * Gives the classes of the ring on the chosen place of the square.
 *
 * @example
 * colorThumbClassName();
 * @see {@link colorPickerDefinition} The Definition of the ColorPicker.
 */
export function colorThumbClassName(): string {
    return classNameOf(colorThumbClasses);
}

/**
 * Gives the classes of the native range field of a hue or an alpha.
 *
 * @example
 * colorSliderClassName();
 * @see {@link colorPickerDefinition} The Definition of the ColorPicker.
 */
export function colorSliderClassName(): string {
    return classNameOf(colorSliderClasses);
}

/**
 * Gives the classes of the small square that shows a color, on a pattern that
 * shows through it.
 *
 * @example
 * colorSwatchClassName();
 * @see {@link colorPickerDefinition} The Definition of the ColorPicker.
 */
export function colorSwatchClassName(): string {
    return classNameOf(colorSwatchClasses);
}

/**
 * Gives the classes of the thumb of one color on the bar of a gradient. The
 * chosen one has a ring.
 *
 * @example
 * gradientThumbClassName();
 * @see {@link colorPickerDefinition} The Definition of the ColorPicker.
 */
export function gradientThumbClassName(): string {
    return classNameOf(gradientThumbClasses);
}

const partClasses = {
    format: "flex items-center gap-2",
    // Room for the value beside the menu.
    withFormatMenu: "w-72",
    formatMenu: "w-20 shrink-0",
    eyeDropper: "size-8 px-0",
    eyeDropperIcon: "size-4",
    swatches: "flex flex-wrap gap-2",
    swatch: "cursor-pointer rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50",
    swatchColor: "absolute inset-0 forced-color-adjust-none",
    gradientPreview: "h-8 rounded-md border forced-color-adjust-none",
    gradientBar: "relative h-4 w-full cursor-copy aria-disabled:cursor-not-allowed aria-disabled:opacity-50",
    gradientBarTrack: "size-full rounded-full border forced-color-adjust-none",
    gradientAngle: "flex w-full items-center gap-2",
    // As wide as three digits, so the line keeps its length while it is moved.
    gradientAngleLabel: "min-w-22 shrink-0 text-sm font-medium tabular-nums",
    gradientStop: "flex flex-col gap-2",
    gradientStopRow: "flex gap-2",
    gradientIconButton: "size-8 px-0",
    gradientIcon: "size-4",
} as const;

/**
 * Gives the classes of one Part inside a ColorPicker or a GradientPicker.
 *
 * @example
 * colorPickerPartClassName("swatches");
 * @see {@link colorPickerDefinition} The Definition of the ColorPicker.
 */
export function colorPickerPartClassName(
    part: keyof typeof partClasses,
): string {
    return partClasses[part];
}
