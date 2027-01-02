/**
 * The Parts of the styled Step: one step of a Stepper, its marker, its line and
 * its words.
 */

import {
    useContext,
    type ComponentPropsWithRef,
    type ReactElement,
} from "react";
import { cn } from "linen-ui";
import { isDrawn } from "linen-ui/react";
import {
    stepClassName,
    stepLineClassName,
    stepMarkerClassName,
    stepPartClassName,
    stepRailClassName,
} from "../core/step-definition.js";
import { StepContext, type StepSharedType } from "./stepper.js";
import { nameFor } from "../../button/react/name-for.js";
import { Icon } from "../../icon/react/icon.js";
import { VisuallyHidden } from "../../visually-hidden/react/visually-hidden.js";

/** The Props of a `Step`: those of an `li`. */
export type StepPropsType = Omit<ComponentPropsWithRef<"li">, "aria-current">;

/** The Props of a `StepRail`: those of a `div`. */
export type StepRailPropsType = ComponentPropsWithRef<"div">;

/** The Props of a `StepIndicator`: those of a `span`. */
export type StepIndicatorPropsType = ComponentPropsWithRef<"span">;

/** The Props of a `StepTrigger`: those of a `button`. */
export type StepTriggerPropsType = Omit<
    ComponentPropsWithRef<"button">,
    "type"
>;

/** The Props of a `StepSeparator`: those of a `span`. */
export type StepSeparatorPropsType = ComponentPropsWithRef<"span">;

/** The Props of a `StepContent`: those of a `div`. */
export type StepContentPropsType = ComponentPropsWithRef<"div">;

/** The Props of a `StepTitle`: those of a `p`. */
export type StepTitlePropsType = ComponentPropsWithRef<"p">;

/** The Props of a `StepDescription`: those of a `div`. */
export type StepDescriptionPropsType = ComponentPropsWithRef<"div">;

/**
 * Gives the place of the step around a Part.
 *
 * @throws {Error} When `part` is not inside a `Stepper`.
 */
function useStep(part: string): StepSharedType {
    const step = useContext(StepContext);
    if (step === null) throw new Error(`${part} must be inside a Stepper.`);

    return step;
}

/** What a marker shows with no children: a check when done, else the number. */
function markOf({ status, index }: StepSharedType): ReactElement | number {
    return status === "done" ? <Icon name="check" size="sm" /> : index + 1;
}

/**
 * Holds one step of a Stepper, which has `aria-current` while it is the current
 * one. It has to be a direct child of the Stepper.
 *
 * @throws {Error} When it is not inside a `Stepper`.
 * @example
 * <Step>
 *     <StepRail>
 *         <StepIndicator />
 *         <StepSeparator />
 *     </StepRail>
 *     <StepContent>
 *         <StepTitle>Address</StepTitle>
 *     </StepContent>
 * </Step>
 * @see StepModule, the whole of it from a few Props.
 */
export function Step({ className, ...props }: StepPropsType): ReactElement {
    const { last, status, orientation } = useStep("Step");

    return (
        <li
            data-slot="step"
            data-status={status}
            {...props}
            className={cn(
                stepClassName({
                    orientation,
                    place: last ? "last" : "before",
                }),
                className,
            )}
            aria-current={status === "current" ? "step" : undefined}
        />
    );
}

/**
 * Renders the box with the marker of a step and the line to the next one.
 *
 * @throws {Error} When it is not inside a `Stepper`.
 * @example
 * <StepRail>
 *     <StepIndicator />
 *     <StepSeparator />
 * </StepRail>
 * @see {@link Step}
 */
export function StepRail({
    className,
    ...props
}: StepRailPropsType): ReactElement {
    const { orientation } = useStep("StepRail");

    return (
        <div
            data-slot="step-rail"
            {...props}
            className={cn(stepRailClassName(orientation), className)}
        />
    );
}

/**
 * Renders the marker of a step, hidden from a screen reader. With no children it
 * shows a check when the step is done, else its number.
 *
 * @throws {Error} When it is not inside a `Stepper`.
 * @example
 * <StepIndicator>$</StepIndicator>
 * @see {@link StepTrigger}, a marker that is pressed.
 */
export function StepIndicator({
    className,
    children,
    ...props
}: StepIndicatorPropsType): ReactElement {
    const step = useStep("StepIndicator");

    return (
        <span
            data-slot="step-indicator"
            data-status={step.status}
            aria-hidden="true"
            {...props}
            className={cn(stepMarkerClassName(step.status), className)}
        >
            {isDrawn(children) ? children : markOf(step)}
        </span>
    );
}

/**
 * Renders the marker of a step as a button that goes to it, in place of a
 * `StepIndicator`. It is disabled when the Stepper is not `interactive`. Its name
 * is `Go to step` and the number, unless `aria-label` says more or its children
 * have words, which then name it. Your `onClick` runs first, and its
 * `preventDefault` keeps the current step.
 *
 * @throws {Error} When it is not inside a `Stepper`.
 * @example
 * <StepTrigger aria-label="Go to step 2, Address" />
 * @see {@link StepIndicator}
 */
export function StepTrigger({
    disabled = false,
    onClick,
    className,
    children,
    ...props
}: StepTriggerPropsType): ReactElement {
    const step = useStep("StepTrigger");

    return (
        <button
            data-slot="step-trigger"
            data-status={step.status}
            {...props}
            aria-label={
                props["aria-label"] ??
                nameFor(children, `Go to step ${String(step.index + 1)}`)
            }
            type="button"
            disabled={disabled || step.go === undefined}
            className={cn(stepMarkerClassName(step.status), className)}
            onClick={(event) => {
                onClick?.(event);
                if (!event.defaultPrevented) step.go?.();
            }}
        >
            {isDrawn(children) ? children : markOf(step)}
        </button>
    );
}

/**
 * Renders the line to the next step. The last step draws none.
 *
 * @throws {Error} When it is not inside a `Stepper`.
 * @example
 * <StepSeparator />
 * @see {@link StepRail}
 */
export function StepSeparator({
    className,
    ...props
}: StepSeparatorPropsType): ReactElement | null {
    const { last, status, orientation } = useStep("StepSeparator");
    if (last) return null;

    return (
        <span
            data-slot="step-separator"
            data-status={status}
            aria-hidden="true"
            {...props}
            className={cn(
                stepLineClassName({ status, orientation }),
                className,
            )}
        />
    );
}

/**
 * Renders the words of a step, beside or below its marker.
 *
 * @example
 * <StepContent>
 *     <StepTitle>Address</StepTitle>
 *     <StepDescription>Where we send it.</StepDescription>
 * </StepContent>
 * @see {@link Step}
 */
export function StepContent({
    className,
    ...props
}: StepContentPropsType): ReactElement {
    return (
        <div
            data-slot="step-content"
            {...props}
            className={cn(stepPartClassName("content"), className)}
        />
    );
}

/**
 * Renders the name of a step. A done one also says so in words that are not
 * shown.
 *
 * @throws {Error} When it is not inside a `Stepper`.
 * @example
 * <StepTitle>Address</StepTitle>
 * @see {@link StepContent}
 */
export function StepTitle({
    className,
    children,
    ...props
}: StepTitlePropsType): ReactElement {
    const { status, doneLabel } = useStep("StepTitle");

    return (
        <p
            data-slot="step-title"
            {...props}
            className={cn(stepPartClassName("title"), className)}
        >
            {status === "done" && <VisuallyHidden text={`${doneLabel}: `} />}
            {children}
        </p>
    );
}

/**
 * Renders more about a step, under its name.
 *
 * @example
 * <StepDescription>Where we send it.</StepDescription>
 * @see {@link StepContent}
 */
export function StepDescription({
    className,
    ...props
}: StepDescriptionPropsType): ReactElement {
    return (
        <div
            data-slot="step-description"
            {...props}
            className={cn(stepPartClassName("description"), className)}
        />
    );
}
