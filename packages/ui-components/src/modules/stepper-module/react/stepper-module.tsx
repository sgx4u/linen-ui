/**
 * The module of the Stepper: its Parts, arranged from a list of steps. A Stepper
 * Node in a Page document renders through it.
 */

import type { ReactElement, ReactNode } from "react";
import {
    Stepper,
    type StepperPropsType,
} from "../../../elements/stepper/react/stepper.js";
import { StepModule, type StepModulePropsType } from "./step-module.js";

/** One step of a `StepperModule`: the Props of a `StepModule`. */
export type StepperModuleItemType = Omit<
    StepModulePropsType,
    "children" | "content"
> & {
    /** More about the step, under its name. */
    readonly content?: ReactNode;
};

/** The Props of a `StepperModule`: those of a `Stepper`, and its steps. */
export type StepperModulePropsType = StepperPropsType & {
    /** The steps, in order. `children` come after them. */
    readonly items?: readonly StepperModuleItemType[] | undefined;
};

/**
 * Renders a whole Stepper from a list.
 *
 * @example
 * <StepperModule
 *     defaultValue={1}
 *     items={[
 *         { title: "Cart" },
 *         { title: "Address", content: "Where we send it." },
 *         { title: "Payment" },
 *     ]}
 * />
 * @see Stepper, to compose the Parts by hand.
 */
export function StepperModule({
    items = [],
    children,
    ...props
}: StepperModulePropsType): ReactElement {
    return (
        <Stepper {...props}>
            {items.map(({ content, ...item }, index) => (
                // The place of a step is what it is: two may have one name.
                <StepModule key={index} {...item}>
                    {content}
                </StepModule>
            ))}
            {children}
        </Stepper>
    );
}
