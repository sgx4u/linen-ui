/** The styled CompareSlider's Definition. */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** A value of the CompareSlider's `orientation` Prop. */
export type CompareSliderOrientationType = keyof typeof orientationClasses;

const orientationClasses = {
    horizontal: "cursor-ew-resize touch-pan-y",
    vertical: "cursor-ns-resize touch-none",
} as const;

const compareSliderClasses = {
    base: "relative isolate grid w-full min-w-0 overflow-hidden rounded-xl select-none has-[>input:disabled]:cursor-default has-[>input:disabled]:touch-auto has-[>input:disabled]:opacity-50 [&_img]:pointer-events-none",
    variants: { orientation: orientationClasses },
};

/** The Props of the CompareSlider: the source of their values and defaults. */
export const compareSliderProps = {
    label: { type: "text", required: true },
    orientation: {
        type: "enum",
        values: Object.keys(
            orientationClasses,
        ) as CompareSliderOrientationType[],
        default: "horizontal",
    },
    defaultValue: { type: "number", min: 0, max: 100, default: 50 },
    name: { type: "text" },
    disabled: { type: "boolean", default: false },
    beforeLabel: { type: "text" },
    afterLabel: { type: "text" },
} as const;

/** The CompareSlider: two things on each other, with a divider to drag. */
export const compareSliderDefinition: ComponentDefinitionType<
    typeof compareSliderProps
> = /* @__PURE__ */ defineComponent({
    name: "CompareSlider",
    description: "Two things on top of each other, with a divider to drag.",
    pattern: "static",
    parts: {
        root: { element: "div" },
        before: { element: "div" },
        after: { element: "div" },
        input: { element: "input", nameRequired: true },
        handle: { element: "span" },
    },
    children: "any",
    props: compareSliderProps,
    nameProp: "label",
    classes: compareSliderClasses,
});

/**
 * Gives the classes of the box of a CompareSlider.
 *
 * @example
 * compareSliderClassName("horizontal");
 * @see {@link compareSliderDefinition} The Definition of the CompareSlider.
 */
export function compareSliderClassName(
    orientation: CompareSliderOrientationType,
): string {
    return classNameOf(compareSliderClasses, { orientation });
}

/**
 * Gives the classes of the layer of `before`, which lies on top and is cut at
 * `--value`, a percentage.
 *
 * @example
 * compareSliderBeforeClassName("horizontal");
 * @see {@link compareSliderDefinition} The Definition of the CompareSlider.
 */
export function compareSliderBeforeClassName(
    orientation: CompareSliderOrientationType,
): string {
    const cut = {
        horizontal: "[clip-path:inset(0_calc(100%-var(--value))_0_0)] rtl:[clip-path:inset(0_0_0_calc(100%-var(--value)))]",
        vertical: "[clip-path:inset(0_0_calc(100%-var(--value))_0)]",
    };

    return `z-10 col-start-1 row-start-1 grid min-w-0 ${cut[orientation]}`;
}

/**
 * Gives the classes of the divider at `--value` and of the round handle on it.
 *
 * @example
 * compareSliderHandleClassName("vertical").knob;
 * @see {@link compareSliderDefinition} The Definition of the CompareSlider.
 */
export function compareSliderHandleClassName(
    orientation: CompareSliderOrientationType,
): { readonly line: string; readonly knob: string } {
    const place = {
        horizontal: "inset-y-0 inset-s-(--value) w-0.5 -translate-x-1/2 rtl:translate-x-1/2",
        vertical: "inset-x-0 top-(--value) h-0.5 -translate-y-1/2",
    };

    return {
        line: `pointer-events-none absolute z-20 bg-light shadow-[0_0_4px_rgb(0_0_0/0.5)] group-has-[>input:disabled]/compare:hidden forced-colors:bg-[CanvasText] ${place[orientation]}`,
        knob: "absolute top-1/2 left-1/2 grid size-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border bg-light text-dark shadow-md group-has-[>input:focus-visible]/compare:outline-2 group-has-[>input:focus-visible]/compare:outline-offset-2 group-has-[>input:focus-visible]/compare:outline-primary",
    };
}
