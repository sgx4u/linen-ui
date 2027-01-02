/**
 * The styled RadioGroup's Definition.
 */

import { classNameOf, cn, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";
import {
    radioProps,
    type RadioSizeType,
    type RadioStateType,
} from "../../radio/core/radio-definition.js";

/** A value of the RadioGroup's `orientation` Prop. */
export type RadioGroupOrientationType = keyof typeof orientationClasses;
/** A value of the RadioGroup's `variant` Prop: how its choices are drawn. */
export type RadioGroupVariantType = "list" | "card";

const orientationClasses = {
    vertical: "flex-col items-start",
    horizontal: "flex-wrap items-center",
} as const;

const cardSizeClasses: Record<RadioSizeType, string> = {
    sm: "min-h-8 min-w-8 p-2 text-sm",
    md: "min-h-10 min-w-10 p-3 text-sm",
    lg: "min-h-12 min-w-12 p-4 text-base",
    xl: "min-h-14 min-w-14 p-5 text-lg",
};

/** The border of a card, and the border and the fill of the one that is chosen. */
const cardStateClasses: Record<RadioStateType, string> = {
    none: "has-[>[type=radio]:checked]:border-primary has-[>[type=radio]:checked]:bg-muted-accent",
    success: "border-success has-[>[type=radio]:checked]:border-transparent has-[>[type=radio]:checked]:bg-success-light",
    warn: "border-warn has-[>[type=radio]:checked]:border-transparent has-[>[type=radio]:checked]:bg-warn-light",
    danger: "border-danger has-[>[type=radio]:checked]:border-transparent has-[>[type=radio]:checked]:bg-danger-light",
};

const radioGroupClasses = {
    base: "flex gap-2",
    variants: { orientation: orientationClasses },
};

/** Cards below each other are all as wide as the widest one. */
const cardColumnClasses = "w-fit items-stretch";

/** The Props of the RadioGroup: the source of their values and defaults. */
export const radioGroupProps = {
    label: { type: "text", required: true },
    options: { type: "text-list", required: true },
    name: { type: "text" },
    defaultValue: { type: "text" },
    required: { type: "boolean", default: false },
    disabled: { type: "boolean", default: false },
    orientation: {
        type: "enum",
        values: Object.keys(orientationClasses) as RadioGroupOrientationType[],
        default: "vertical",
    },
    variant: {
        type: "enum",
        values: ["list", "card"],
        default: "list",
    },
    size: radioProps.size as typeof radioProps.size,
    state: radioProps.state as typeof radioProps.state,
} as const;

/**
 * The RadioGroup: the choices one question has, of which one is on.
 */
export const radioGroupDefinition: ComponentDefinitionType<
    typeof radioGroupProps
> = /* @__PURE__ */ defineComponent({
    name: "RadioGroup",
    description: "Asks for one choice of several.",
    pattern: "static",
    parts: {
        root: { element: "div", role: "radiogroup", nameRequired: true },
        card: { element: "label" },
    },
    props: radioGroupProps,
    classes: radioGroupClasses,
});

/**
 * Gives the classes of a RadioGroup for one orientation. Cards below each other
 * are all as wide as the widest one.
 *
 * @example
 * radioGroupClassName("vertical");
 * @see {@link radioGroupDefinition} The Definition of the RadioGroup.
 * @see {@link radioCardClassName} Gives the classes of a choice drawn as a card.
 */
export function radioGroupClassName(
    orientation: RadioGroupOrientationType,
    variant: RadioGroupVariantType = "list",
): string {
    return cn(
        classNameOf(radioGroupClasses, { orientation }),
        orientation === "vertical" && variant === "card" && cardColumnClasses,
    );
}

/**
 * Gives the classes of a choice that is a card, for one size and state. The whole
 * card is pressed. The one that is chosen has a `primary` border and a quiet fill.
 * With a state, the state colors the borders of the others, and the one that is
 * chosen has a fill in its color and no border.
 *
 * @example
 * radioCardClassName("md", "none");
 * @see {@link radioGroupClassName} Gives the classes of the group.
 */
export function radioCardClassName(
    size: RadioSizeType,
    state: RadioStateType,
): string {
    return cn(
        "relative flex cursor-pointer items-center justify-center gap-2 rounded-md border bg-background transition-colors not-has-[>[type=radio]:checked]:hover:bg-muted-accent has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary in-data-pointer-input:has-focus-visible:outline-none has-[>[type=radio]:disabled]:cursor-not-allowed has-[>[type=radio]:disabled]:opacity-50 forced-colors:has-[>[type=radio]:checked]:border-[Highlight] forced-colors:has-[>[type=radio]:checked]:outline-2",
        cardSizeClasses[size],
        cardStateClasses[state],
    );
}
