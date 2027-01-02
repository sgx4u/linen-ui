/**
 * The styled Slider's Definition.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** A value of the Slider's `orientation` Prop. */
export type SliderOrientationType = keyof typeof orientationClasses;

/** An effect the Slider can have, in its `effects` Prop. */
export type SliderEffectType = (typeof sliderProps.effects.values)[number];

const orientationClasses = {
    horizontal: "h-6 w-full min-w-20",
    vertical: "h-40 w-6",
} as const;

const sliderClasses = {
    base: "relative grid has-disabled:opacity-50",
    variants: { orientation: orientationClasses },
};

/** The Props of the Slider: the source of their values and defaults. */
export const sliderProps = {
    label: { type: "text", required: true },
    name: { type: "text" },
    defaultValue: { type: "number" },
    min: { type: "number", default: 0 },
    max: { type: "number", default: 100 },
    step: { type: "number", default: 1 },
    disabled: { type: "boolean", default: false },
    orientation: {
        type: "enum",
        values: Object.keys(orientationClasses) as SliderOrientationType[],
        default: "horizontal",
    },
    showValue: { type: "boolean", default: false },
    resetOnDoubleClick: { type: "boolean", default: false },
    effects: { type: "text-list", values: ["tilt"] },
} as const;

/**
 * The Slider: a value, or a range of two, chosen along a line.
 */
export const sliderDefinition: ComponentDefinitionType<typeof sliderProps> =
    /* @__PURE__ */ defineComponent({
        name: "Slider",
        description: "A value chosen along a line.",
        pattern: "static",
        parts: {
            root: { element: "div" },
            track: { element: "span" },
            input: { element: "input", nameRequired: true },
            value: { element: "span" },
        },
        props: sliderProps,
        classes: sliderClasses,
    });

/**
 * Gives the classes of a Slider for one orientation.
 *
 * @example
 * sliderClassName("horizontal");
 * @see {@link sliderDefinition} The Definition of the Slider.
 * @see {@link sliderTrackClassName} Gives the classes of the line.
 * @see {@link sliderInputClassName} Gives the classes of each `input`.
 */
export function sliderClassName(orientation: SliderOrientationType): string {
    return classNameOf(sliderClasses, { orientation });
}

/**
 * Gives the classes of the line of a Slider. The part of it that is chosen goes
 * from `--from` to `--to`, two CSS lengths from its start.
 *
 * @example
 * sliderTrackClassName("horizontal");
 * @see {@link sliderClassName} Gives the classes of the Slider.
 */
export function sliderTrackClassName(
    orientation: SliderOrientationType,
): string {
    const place = {
        horizontal: "inset-x-0 top-1/2 h-2 -translate-y-1/2 before:inset-y-0 before:inset-s-(--from) before:inset-e-[calc(100%-var(--to))]",
        vertical: "inset-y-0 left-1/2 w-2 -translate-x-1/2 before:inset-x-0 before:top-[calc(100%-var(--to))] before:bottom-(--from)",
    };

    return `pointer-events-none absolute rounded-full bg-muted before:absolute before:rounded-full before:bg-primary forced-colors:border forced-colors:before:bg-[Highlight] ${place[orientation]}`;
}

/**
 * Gives the classes of the value over a thumb of a Slider, or beside one that
 * stands. It is at `--place` on the line. Its arrow points at the thumb, and it turns
 * around the tip of that.
 *
 * @example
 * sliderValueClassName("horizontal");
 * @see {@link sliderClassName} Gives the classes of the Slider.
 */
export function sliderValueClassName(
    orientation: SliderOrientationType,
): string {
    const place = {
        horizontal: "inset-s-(--place) bottom-full mb-2.5 origin-[50%_calc(100%+6px)] -translate-x-1/2 before:-bottom-1 before:left-[calc(50%-4px)] rtl:translate-x-1/2",
        vertical: "bottom-(--place) left-full ml-2.5 origin-[-6px_50%] translate-y-1/2 before:top-[calc(50%-4px)] before:-left-1",
    };

    return `pointer-events-none absolute rounded-md bg-foreground px-2 py-1 text-xs font-medium whitespace-nowrap text-background tabular-nums before:absolute before:size-2 before:rotate-45 before:bg-inherit forced-colors:border forced-colors:before:hidden ${place[orientation]}`;
}

/**
 * Gives the classes of a native range `input` of a Slider. Only its thumb takes
 * presses when there are two, so each can be reached.
 *
 * @example
 * sliderInputClassName("horizontal", false);
 * @see {@link sliderClassName} Gives the classes of the Slider.
 */
export function sliderInputClassName(
    orientation: SliderOrientationType,
    range: boolean,
): string {
    const place = {
        horizontal: "h-full w-full",
        vertical: "h-full w-full [direction:rtl] [writing-mode:vertical-lr]",
    };
    const thumb = "[&::-moz-range-thumb]:box-border [&::-moz-range-thumb]:size-6 [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-primary [&::-moz-range-thumb]:bg-background [&::-webkit-slider-thumb]:size-6 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-primary [&::-webkit-slider-thumb]:bg-background [&::-webkit-slider-thumb]:shadow";

    return `relative col-start-1 row-start-1 m-0 cursor-pointer appearance-none rounded-full bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed ${place[orientation]} ${thumb}${range ? " pointer-events-none [&::-moz-range-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:pointer-events-auto" : ""}`;
}
