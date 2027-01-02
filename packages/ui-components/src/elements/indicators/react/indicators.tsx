/**
 * The styled Indicators. Markup and classes only.
 */

import type { ComponentPropsWithRef, ReactElement } from "react";
import { cn } from "linen-ui";
import { indicatorsClassName } from "../core/indicators-definition.js";
import { VisuallyHidden } from "../../visually-hidden/react/visually-hidden.js";

/** The Props of Indicators: its own, and every one of a `span`. */
export type IndicatorsPropsType = Omit<
    ComponentPropsWithRef<"span">,
    "children"
> & {
    /**
     * Words a screen reader reads in place of the star. With none, it reads
     * nothing.
     */
    readonly label?: string;
};

/**
 * Renders the star that marks a required field.
 *
 * The star is hidden from a screen reader, because a field says itself that
 * it is required. Where no field says it, give `label`, which is read and not
 * shown.
 *
 * @example
 * <Indicators label="required" />
 */
export function Indicators({
    label,
    className,
    ...props
}: IndicatorsPropsType): ReactElement {
    return (
        <span
            data-slot="indicators"
            {...props}
            className={cn(indicatorsClassName(), className)}
        >
            <span data-slot="indicators-mark" aria-hidden="true">
                *
            </span>
            {label !== undefined && <VisuallyHidden>{label}</VisuallyHidden>}
        </span>
    );
}
