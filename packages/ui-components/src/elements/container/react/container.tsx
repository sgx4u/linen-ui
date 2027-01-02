/**
 * The styled Container. Markup and classes only.
 */

import type { ComponentPropsWithRef, ReactElement, ReactNode } from "react";
import { cn } from "linen-ui";
import {
    containerClassName,
    type ContainerSizeType,
    containerProps,
} from "../core/container-definition.js";

/** The Props of a Container: its own, and every one of a `div`. */
export type ContainerPropsType = ComponentPropsWithRef<"div"> & {
    /**
     * The widest the Container grows: `mobile` 36rem, `tablet` 48rem, `laptop`
     * 64rem, `desktop` 80rem or `wide` 90rem.
     * @defaultValue `"desktop"`
     */
    readonly size?: ContainerSizeType;
    /**
     * The `id` of the element, so a link such as `#pricing` goes to it.
     */
    readonly anchor?: string | undefined;
    /** What the Container centres. */
    readonly children?: ReactNode;
};

/**
 * Renders its children centred, no wider than `size`.
 *
 * It is a `div` with no role, as wide as its parent up to `size`, with
 * padding at the sides so the children do not touch the edge of a narrow
 * screen.
 *
 * @example
 * <Container size="tablet">
 *     <p>Settings</p>
 * </Container>
 */
export function Container({
    size = containerProps.size.default,
    anchor,
    id,
    className,
    ...props
}: ContainerPropsType): ReactElement {
    return (
        <div
            data-slot="container"
            {...props}
            id={anchor ?? id}
            className={cn(containerClassName(size), className)}
        />
    );
}
