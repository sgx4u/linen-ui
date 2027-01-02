/**
 * One step of a StepperModule. A Step Node in a Page document renders through it.
 */

import { useContext, type ReactElement, type ReactNode } from "react";
import { isDrawn } from "linen-ui/react";
import { StepContext } from "../../../elements/stepper/react/stepper.js";
import {
    StepContent,
    StepDescription,
    StepIndicator,
    StepRail,
    Step,
    StepSeparator,
    StepTitle,
    StepTrigger,
    type StepContentPropsType,
    type StepIndicatorPropsType,
    type StepPropsType,
    type StepTriggerPropsType,
} from "../../../elements/stepper/react/step.js";

/** The Props of a `StepModule`: those of a `Step`, its name and its marker. */
export type StepModulePropsType = Omit<StepPropsType, "title"> & {
    /** The name of the step. */
    readonly title: string;
    /** What the marker shows in place of the number. */
    readonly icon?: ReactNode;
    /** More Props for the marker, when the Stepper is not `interactive`. */
    readonly indicatorProps?: StepIndicatorPropsType | undefined;
    /** More Props for the marker, when it is a button. */
    readonly triggerProps?: StepTriggerPropsType | undefined;
    /** More Props for the box of the words. */
    readonly contentProps?: StepContentPropsType | undefined;
};

/**
 * Renders one step of a Stepper. Its children are more about it, under its name.
 *
 * @throws {Error} When it is not inside a `Stepper`.
 * @example
 * <StepModule title="Address">Where we send it.</StepModule>
 * @see {@link Step} Composes the Parts by hand.
 * @see Stepper, the list the steps are in.
 */
export function StepModule({
    title,
    icon,
    indicatorProps,
    triggerProps,
    contentProps,
    children,
    ...root
}: StepModulePropsType): ReactElement {
    const step = useContext(StepContext);
    if (step === null) throw new Error("Step must be inside a Stepper.");

    return (
        <Step {...root}>
            <StepRail>
                {step.go === undefined ? (
                    <StepIndicator {...indicatorProps}>{icon}</StepIndicator>
                ) : (
                    <StepTrigger
                        aria-label={`Go to step ${String(step.index + 1)}, ${title}`}
                        {...triggerProps}
                    >
                        {icon}
                    </StepTrigger>
                )}
                <StepSeparator />
            </StepRail>
            <StepContent {...contentProps}>
                <StepTitle>{title}</StepTitle>
                {isDrawn(children) && (
                    <StepDescription>{children}</StepDescription>
                )}
            </StepContent>
        </Step>
    );
}
