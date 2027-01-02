/**
 * The styled Step's Definition.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";
import type { StepperOrientationType } from "./stepper-definition.js";

/** Whether a step of the Stepper comes before another one or is the last. */
export type StepPlaceType = keyof typeof stepPlaceClasses;

/** Where a step of the Stepper is in the task. */
export type StepStatusType = keyof typeof stepMarkerStatusClasses;

const stepOrientationClasses = {
    horizontal: "flex-col gap-2",
    vertical: "flex-row gap-2",
} as const;

const stepPlaceClasses = {
    before: "",
    last: "flex-none",
} as const;

const stepClasses = {
    base: "flex",
    variants: { orientation: stepOrientationClasses, place: stepPlaceClasses },
    conditionals: [
        {
            when: { orientation: "horizontal", place: "before" },
            apply: "flex-1",
        },
    ],
} as const;

const stepRailOrientationClasses = {
    horizontal: "flex-row",
    vertical: "flex-col",
} as const;

const stepRailClasses = {
    base: "flex items-center gap-2",
    variants: { orientation: stepRailOrientationClasses },
};

const stepMarkerStatusClasses = {
    done: "bg-primary text-primary-foreground",
    current: "border-2 border-primary text-foreground",
    coming: "border text-muted-foreground",
} as const;

const stepMarkerClasses = {
    base: "flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary [button&]:cursor-pointer",
    variants: { status: stepMarkerStatusClasses },
};

const stepLineStatusClasses = {
    done: "bg-primary",
    current: "bg-border",
    coming: "bg-border",
} as const;

const stepLineOrientationClasses = {
    horizontal: "h-0.5 flex-1",
    vertical: "min-h-6 w-0.5 flex-1",
} as const;

const stepLineClasses = {
    base: "rounded-full transition-colors forced-colors:bg-[CanvasText]",
    variants: {
        status: stepLineStatusClasses,
        orientation: stepLineOrientationClasses,
    },
};

const stepProps = {
    title: { type: "text", required: true },
} as const;

/** The Step: a title, and more words about it. */
export const stepDefinition: ComponentDefinitionType<typeof stepProps> =
    /* @__PURE__ */ defineComponent({
        name: "Step",
        description: "One step of a Stepper.",
        pattern: "static",
        parts: { root: { element: "li" } },
        children: "any",
        props: stepProps,
        // The Stepper gives what sets the look, so a Step has no choice of it.
        classes: {},
    });

/**
 * Gives the classes of the `li` of one step.
 *
 * The caller says which step is the last one, because on a page each `li` is
 * the only child of its Node and `last:` would match them all.
 *
 * @example
 * stepClassName({ orientation: "horizontal", place: "last" });
 * @see {@link stepDefinition} The Definition of the Step.
 */
export function stepClassName(options: {
    readonly orientation: StepperOrientationType;
    readonly place: StepPlaceType;
}): string {
    return classNameOf(stepClasses, options);
}

/**
 * Gives the classes of the box with the marker of a step and the line to the
 * next one.
 *
 * @example
 * stepRailClassName("horizontal");
 * @see {@link stepDefinition} The Definition of the Step.
 */
export function stepRailClassName(orientation: StepperOrientationType): string {
    return classNameOf(stepRailClasses, { orientation });
}

/**
 * Gives the classes of the marker of a step, which is a button when the steps
 * can be pressed.
 *
 * @example
 * stepMarkerClassName("done");
 * @see {@link stepDefinition} The Definition of the Step.
 */
export function stepMarkerClassName(status: StepStatusType): string {
    return classNameOf(stepMarkerClasses, { status });
}

/**
 * Gives the classes of the line from a step to the next one.
 *
 * @example
 * stepLineClassName({ status: "done", orientation: "horizontal" });
 * @see {@link stepDefinition} The Definition of the Step.
 */
export function stepLineClassName(input: {
    /** Where the step is in the task. */
    readonly status: StepStatusType;
    /** The orientation to draw. */
    readonly orientation: StepperOrientationType;
}): string {
    return classNameOf(stepLineClasses, input);
}

const stepPartClasses = {
    content: "min-w-0 pb-4 text-sm",
    title: "font-semibold",
    description: "text-muted-foreground",
} as const;

/** The name of a Part inside a step. */
export type StepPartType = keyof typeof stepPartClasses;

/**
 * Gives the classes of one Part inside a step.
 *
 * @example
 * stepPartClassName("title");
 * @see {@link stepDefinition} The Definition of the Step.
 */
export function stepPartClassName(part: StepPartType): string {
    return stepPartClasses[part];
}
