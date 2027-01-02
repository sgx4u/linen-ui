/**
 * The styled Separator. Markup and classes only.
 */

import type { ComponentPropsWithRef, ReactElement } from "react";
import { cn } from "linen-ui";
import {
    separatorClassName,
    type SeparatorVariantType,
    type SeparatorOrientationType,
    type SeparatorSizeType,
    separatorProps,
} from "../core/separator-definition.js";

/** The props of Separator: its own, and every one of a `div`. */
export type SeparatorPropsType = Omit<
    ComponentPropsWithRef<"div">,
    "children"
> & {
    /**
     * `horizontal` for a rule across, `vertical` for one that runs down.
     *
     * @defaultValue `"horizontal"`
     */
    readonly orientation?: SeparatorOrientationType;
    /**
     * The variant: `solid`, `dashed`, or `gradient`, which fades at both ends.
     *
     * @defaultValue `"solid"`
     */
    readonly variant?: SeparatorVariantType;
    /**
     * How thick the rule is: `sm`, `md` or `lg`.
     *
     * @defaultValue `"sm"`
     */
    readonly size?: SeparatorSizeType;
    /**
     * Hides the rule from a screen reader.
     *
     * @defaultValue `false`
     */
    readonly decorative?: boolean;
};

/**
 * Renders a rule between content.
 *
 * A screen reader announces it as a separator, with its orientation when
 * it is vertical; it has no accessible name. `decorative` hides it from a
 * screen reader, for a rule that only adds to the look.
 *
 * @example
 * <Separator orientation="vertical" decorative />
 */
export function Separator({
    orientation = separatorProps.orientation.default,
    variant = separatorProps.variant.default,
    size = separatorProps.size.default,
    decorative = false,
    className,
    ...props
}: SeparatorPropsType): ReactElement {
    return (
        <div
            data-slot="separator"
            {...props}
            className={cn(
                separatorClassName({ orientation, variant, size }),
                className,
            )}
            role={decorative ? "none" : "separator"}
            aria-orientation={
                !decorative && orientation === "vertical"
                    ? orientation
                    : undefined
            }
        />
    );
}
