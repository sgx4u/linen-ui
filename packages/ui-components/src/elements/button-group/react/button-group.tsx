/**
 * The styled ButtonGroup. Markup and classes only. It joins the Buttons inside
 * it, with a thin line between them. Press stays on each Button.
 */

import type { ComponentPropsWithRef, ReactElement, ReactNode } from "react";
import { cn } from "linen-ui";
import {
    buttonGroupClassName,
    type ButtonGroupOrientationType,
    buttonGroupProps,
} from "../core/button-group-definition.js";
import { buttonGroupSeparatorClassName } from "../core/button-group-separator-definition.js";

/** The Props of a ButtonGroup: its own, and every one of a `div`. */
export type ButtonGroupPropsType = ComponentPropsWithRef<"div"> & {
    /** The accessible name of the group. It is not shown. */
    readonly label?: string;
    /**
     * Whether the Buttons sit in a `row` or in a `column`.
     * @defaultValue `"row"`
     */
    readonly orientation?: ButtonGroupOrientationType;
    /** The Buttons of the group. */
    readonly children?: ReactNode;
    /** The accessible name of the group. It wins over `label`. */
    readonly "aria-label"?: string;
};

/** The Props of a `ButtonGroupSeparator`: those of an `hr`. */
export type ButtonGroupSeparatorPropsType = ComponentPropsWithRef<"hr">;

/**
 * Renders Buttons joined into one group, in a row or a column.
 *
 * It is a `div` with the `group` role that joins the Buttons inside it, with
 * a thin line between them. Press stays on each Button. Its name is
 * `aria-label`, or else `label`; with neither the group has no name. In a Page
 * document, the Button Nodes go inside a ButtonGroup Node.
 *
 * A ButtonModule is joined too, but not one of the `variant` `progress`, whose
 * width changes: it keeps round corners on every side.
 *
 * @example
 * <ButtonGroup label="Range">
 *     <Button label="Day" variant="outline" />
 *     <Button label="Week" variant="outline" />
 * </ButtonGroup>
 * @example
 * <ButtonGroup label="Text tools">
 *     <Button variant="outline">Bold</Button>
 *     <Button variant="outline">Italic</Button>
 *     <ButtonGroupSeparator />
 *     <Button variant="outline">Undo</Button>
 * </ButtonGroup>
 */
export function ButtonGroup({
    label,
    orientation = buttonGroupProps.orientation.default,
    "aria-label": ariaLabel,
    className,
    ...props
}: ButtonGroupPropsType): ReactElement {
    return (
        <div
            data-slot="button-group"
            {...props}
            role="group"
            aria-label={ariaLabel ?? label}
            className={cn(buttonGroupClassName(orientation), className)}
        />
    );
}

/**
 * Renders the gap that splits the Buttons of a ButtonGroup into sets. The
 * Buttons on each side are joined among themselves, with round ends. It is still
 * one group with one name, and a screen reader skips the gap.
 *
 * @example
 * <ButtonGroupSeparator />
 * @example
 * <ButtonGroupSeparator className="size-4" />
 */
export function ButtonGroupSeparator({
    className,
    ...props
}: ButtonGroupSeparatorPropsType): ReactElement {
    return (
        <hr
            data-slot="button-group-separator"
            aria-hidden="true"
            {...props}
            className={cn(buttonGroupSeparatorClassName(), className)}
        />
    );
}
