/**
 * The styled FloatingActionButton. A Button in a fixed place.
 */

import type { ComponentPropsWithRef, ReactElement } from "react";
import { cn } from "linen-ui";
import {
    floatingActionButtonClassName,
    type FloatingActionButtonPositionType,
    floatingActionButtonProps,
} from "../core/floating-action-button-definition.js";
import { Button, type ButtonPropsType } from "../../button/react/button.js";

/**
 * The Props of a FloatingActionButton: those of a Button except `size`, and
 * its place in the window.
 */
export type FloatingActionButtonPropsType = Omit<ButtonPropsType, "size"> & {
    /**
     * The edge of the window it stays at: `bottom-end`, `bottom-start`,
     * `bottom-center`, `top-end` or `top-start`.
     * @defaultValue `"bottom-end"`
     */
    readonly position?: FloatingActionButtonPositionType;
    /**
     * More Props for the fixed `div` around the Button, such as a `className`
     * that moves it.
     */
    readonly rootProps?:
        Omit<ComponentPropsWithRef<"div">, "children"> | undefined;
};

/**
 * Renders a round Button that stays at an edge of the window.
 *
 * It takes the Props of a Button except `size`, and names itself as a Button
 * does: for an Icon alone, pass it as the child and name the Button with
 * `aria-label`. It sits in a fixed `div`, which
 * takes the `rootProps`.
 *
 * @example
 * <FloatingActionButton aria-label="New message" position="bottom-start">
 *     <Icon name="arrow-up" />
 * </FloatingActionButton>
 * @see {@link Button}
 */
export function FloatingActionButton({
    position = floatingActionButtonProps.position.default,
    rootProps,
    ...button
}: FloatingActionButtonPropsType): ReactElement {
    return (
        <div
            data-slot="floating-action-button-wrapper"
            {...rootProps}
            className={cn(
                floatingActionButtonClassName(position),
                rootProps?.className,
            )}
        >
            <Button data-slot="floating-action-button" {...button} />
        </div>
    );
}
