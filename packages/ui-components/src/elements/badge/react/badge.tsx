/**
 * The styled Badge. Markup and classes only: a Badge takes no
 * input, so it has no Behavior.
 */

import type { ComponentPropsWithRef, ReactElement, ReactNode } from "react";
import { cn } from "linen-ui";
import {
    badgeClassName,
    type BadgeRadiusType,
    type BadgeSizeType,
    type BadgeVariantType,
    badgeProps,
} from "../core/badge-definition.js";
import { VisuallyHidden } from "../../visually-hidden/react/visually-hidden.js";

/** The Props of a Badge: its own, and every one of a `span`. */
export type BadgePropsType = ComponentPropsWithRef<"span"> & {
    /**
     * The look. `primary`, `secondary`, `success`, `warn`, `danger` and `muted`
     * fill the Badge. Each also has a `-light` one, with colored words on a
     * light wash, and an `-outline` one, with colored words and border.
     * `outline` has a border and no color.
     *
     * @defaultValue `"primary"`
     */
    readonly variant?: BadgeVariantType;
    /**
     * The size, from `xs` to `2xl`. `status-sm`, `status` and `status-lg` draw
     * a dot of the color, and a screen reader still gets the words.
     *
     * @defaultValue `"md"`
     */
    readonly size?: BadgeSizeType;
    /**
     * How round the corners are, from `none` to `full`.
     * @defaultValue `"full"`
     */
    readonly radius?: BadgeRadiusType;
    /** The words, used when there are no `children`. */
    readonly label?: string;
    /** The words of the Badge. They win over `label`. */
    readonly children?: ReactNode;
};

/**
 * Renders a Badge: a word or two that mark a state or a count.
 *
 * It is a `span` with no role, read as the text it holds. The words are the
 * children, or `label` when the children are `undefined` or `null`, which is
 * how a Node in a Page document names it. With neither it is empty.
 *
 * @example
 * <Badge variant="success">Paid</Badge>
 */
export function Badge({
    variant = badgeProps.variant.default,
    size = badgeProps.size.default,
    radius = badgeProps.radius.default,
    label,
    children,
    className,
    ...props
}: BadgePropsType): ReactElement {
    const words = children ?? label;

    return (
        <span
            data-slot="badge"
            {...props}
            className={cn(badgeClassName({ variant, size, radius }), className)}
        >
            {size.startsWith("status") ? (
                <VisuallyHidden>{words}</VisuallyHidden>
            ) : (
                words
            )}
        </span>
    );
}
