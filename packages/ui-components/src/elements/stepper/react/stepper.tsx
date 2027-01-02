/**
 * The styled Stepper: the steps of a task.
 */

import {
    Children,
    createContext,
    isValidElement,
    type ComponentPropsWithRef,
    type Context,
    type ReactElement,
} from "react";
import { cn } from "linen-ui";
import {
    stepperClassName,
    stepperProps,
    type StepperOrientationType,
} from "../core/stepper-definition.js";
import { type StepStatusType } from "../core/step-definition.js";
import { useValue } from "linen-ui/react";

/** The Props of a Stepper, and every other one of an `ol`. */
export type StepperPropsType = Omit<
    ComponentPropsWithRef<"ol">,
    "defaultValue"
> & {
    /**
     * The index of the current step, from 0. The number of steps means that all
     * are done. Giving it controls the Stepper.
     */
    readonly value?: number | undefined;
    /**
     * The index of the step to start with.
     * @defaultValue `0`
     */
    readonly defaultValue?: number | undefined;
    /** Runs with the index of the step the user goes to. */
    readonly onValueChange?: ((value: number) => void) | undefined;
    /**
     * Whether a press on the marker of a step goes to it.
     * @defaultValue `false`
     */
    readonly interactive?: boolean | undefined;
    /**
     * What a screen reader hears before the title of a step that is done.
     * @defaultValue `"Done"`
     */
    readonly doneLabel?: string | undefined;
    /**
     * Whether the steps are side by side or below each other.
     * @defaultValue `"horizontal"`
     */
    readonly orientation?: StepperOrientationType | undefined;
};

/** What a Stepper shares with one of its steps. */
export type StepSharedType = {
    /** The index of the step. */
    readonly index: number;
    /** Whether no step comes after it. */
    readonly last: boolean;
    /** Whether it is done, current or still to come. */
    readonly status: StepStatusType;
    /** The direction of the steps. */
    readonly orientation: StepperOrientationType;
    /** What a screen reader hears before the title of a step that is done. */
    readonly doneLabel: string;
    /** Goes to the step, or `undefined` when a press does nothing. */
    readonly go: (() => void) | undefined;
};

/** Gives a `Step` its place, or `null` outside a Stepper. */
export const StepContext: Context<StepSharedType | null> =
    createContext<StepSharedType | null>(null);

/**
 * Renders the steps of a task in order: the ones before the current step are
 * done and show a check, and the others show their number.
 *
 * It is an `ol`, and the current step has `aria-current`.
 *
 * @example
 * <Stepper defaultValue={1}>
 *     <Step>
 *         <StepRail>
 *             <StepIndicator />
 *             <StepSeparator />
 *         </StepRail>
 *         <StepContent>
 *             <StepTitle>Cart</StepTitle>
 *         </StepContent>
 *     </Step>
 *     <Step>
 *         <StepRail>
 *             <StepIndicator />
 *             <StepSeparator />
 *         </StepRail>
 *         <StepContent>
 *             <StepTitle>Address</StepTitle>
 *             <StepDescription>Where we send it.</StepDescription>
 *         </StepContent>
 *     </Step>
 * </Stepper>
 * @see {@link StepTrigger} A marker to press, in place of `StepIndicator`.
 * @see StepModule, a step from a few Props.
 */
export function Stepper({
    value: valueProp,
    defaultValue = stepperProps.defaultValue.default,
    onValueChange,
    interactive = false,
    doneLabel = "Done",
    orientation = stepperProps.orientation.default,
    className,
    children,
    ...props
}: StepperPropsType): ReactElement {
    const [value, setValue] = useValue({
        value: valueProp,
        defaultValue,
        onChange: onValueChange,
    });

    return (
        // Without the role, Safari does not read an unmarked list as one.
        <ol
            data-slot="stepper"
            role="list"
            {...props}
            className={cn(stepperClassName(orientation), className)}
        >
            {Children.toArray(children).map((step, index, { length }) => (
                <StepContext
                    // Its own key, so a step that comes or goes before it does
                    // not draw it anew.
                    key={isValidElement(step) ? step.key : index}
                    value={{
                        index,
                        last: index === length - 1,
                        status: statusOf(index, value),
                        orientation,
                        doneLabel,
                        go: interactive
                            ? () => {
                                  setValue(index);
                              }
                            : undefined,
                    }}
                >
                    {step}
                </StepContext>
            ))}
        </ol>
    );
}

/** Tells where the step at `index` is, when `current` is the current one. */
function statusOf(index: number, current: number): StepStatusType {
    if (index < current) return "done";

    return index === current ? "current" : "coming";
}
