/**
 * The styled Stepper's Definition.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** A value of the Stepper's `orientation` Prop. */
export type StepperOrientationType = keyof typeof stepperOrientationClasses;

const stepperOrientationClasses = {
    horizontal: "flex-row gap-2",
    vertical: "flex-col",
} as const;

const stepperClasses = {
    base: "m-0 flex w-full list-none ps-0",
    variants: { orientation: stepperOrientationClasses },
};

/** The Props of the Stepper: the source of their values and defaults. */
export const stepperProps = {
    defaultValue: { type: "number", default: 0, min: 0, whole: true },
    orientation: {
        type: "enum",
        values: Object.keys(
            stepperOrientationClasses,
        ) as StepperOrientationType[],
        default: "horizontal",
    },
} as const;

/**
 * The Stepper: the steps of a task, which are done, current or still to come.
 */
export const stepperDefinition: ComponentDefinitionType<typeof stepperProps> =
    /* @__PURE__ */ defineComponent({
        name: "Stepper",
        description: "The steps of a task and the current one.",
        pattern: "static",
        parts: { root: { element: "ol" } },
        children: ["Step"],
        props: stepperProps,
        classes: stepperClasses,
    });

/**
 * Gives the classes of the `ol` of a Stepper.
 *
 * @example
 * stepperClassName("horizontal");
 * @see {@link stepperDefinition} The Definition of the Stepper.
 */
export function stepperClassName(orientation: StepperOrientationType): string {
    return classNameOf(stepperClasses, { orientation });
}
