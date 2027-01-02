/**
 * The styled Grid. Markup and classes only.
 */

import type { ComponentPropsWithRef, ReactElement, ReactNode } from "react";
import { cn } from "linen-ui";
import {
    gridClassName,
    type GridColumnsType,
    type GridGapType,
    gridProps,
} from "../core/grid-definition.js";

/** The Props of a Grid: its own, and every one of a `div`. */
export type GridPropsType = ComponentPropsWithRef<"div"> & {
    /**
     * The number of columns on a page as wide as `laptop` of the theme: `1`,
     * `2`, `3` or `4`. From `mobile` on there are two at most, and below it one.
     * @defaultValue `"3"`
     */
    readonly columns?: GridColumnsType;
    /**
     * The space between the cells: `xs`, `sm`, `md`, `lg` or `xl`.
     * @defaultValue `"md"`
     */
    readonly gap?: GridGapType;
    /** The cells, one for each child. */
    readonly children?: ReactNode;
};

/**
 * Renders its children in equal columns, fewer on a narrow page.
 *
 * It is a `div` with no role and no accessible name.
 *
 * @example
 * <Grid columns="2" gap="lg">
 *     <p>One</p>
 *     <p>Two</p>
 * </Grid>
 */
export function Grid({
    columns = gridProps.columns.default,
    gap = gridProps.gap.default,
    className,
    ...props
}: GridPropsType): ReactElement {
    return (
        <div
            data-slot="grid"
            {...props}
            className={cn(gridClassName({ columns, gap }), className)}
        />
    );
}
