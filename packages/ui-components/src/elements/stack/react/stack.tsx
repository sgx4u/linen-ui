/**
 * The styled Stack. Markup and classes only.
 */

import type { ComponentPropsWithRef, ReactElement, ReactNode } from "react";
import { cn } from "linen-ui";
import {
    stackClassName,
    type StackAlignType,
    type StackDirectionType,
    type StackGapType,
    type StackJustifyType,
    stackProps,
} from "../core/stack-definition.js";

/** The props of Stack: its own, and every one of a `div`. */
export type StackPropsType = ComponentPropsWithRef<"div"> & {
    /**
     * `column`, or `row`, which wraps.
     *
     * @defaultValue `"column"`
     */
    readonly direction?: StackDirectionType;
    /**
     * The space between children: `none`, `xs`, `sm`, `md`, `lg` or `xl`.
     *
     * @defaultValue `"md"`
     */
    readonly gap?: StackGapType;
    /**
     * Where children sit across the direction: `stretch`, `start`,
     * `center` or `end`.
     *
     * @defaultValue `"stretch"`
     */
    readonly align?: StackAlignType;
    /**
     * Where children sit along the direction: `start`, `center`, `end` or
     * `between`.
     *
     * @defaultValue `"start"`
     */
    readonly justify?: StackJustifyType;
    /**
     * The `id` of the element, so a link such as `#pricing` goes to it.
     */
    readonly anchor?: string | undefined;
    /** What is laid out. */
    readonly children?: ReactNode;
};

/**
 * Lays its children out in a column, or in a row that wraps.
 *
 * It renders a `div` with no role or accessible name. With no children
 * the `div` is empty.
 *
 * @example
 * <Stack direction="row" gap="sm" justify="between">
 *     <span>Total</span>
 *     <span>42</span>
 * </Stack>
 */
export function Stack({
    direction = stackProps.direction.default,
    gap = stackProps.gap.default,
    align = stackProps.align.default,
    justify = stackProps.justify.default,
    anchor,
    id,
    className,
    ...props
}: StackPropsType): ReactElement {
    return (
        <div
            data-slot="stack"
            {...props}
            id={anchor ?? id}
            className={cn(
                stackClassName({ direction, gap, align, justify }),
                className,
            )}
        />
    );
}
