/**
 * The styled Backdrop. Markup and classes only.
 */

import type { ComponentPropsWithRef, ReactElement } from "react";
import { cn } from "linen-ui";
import {
    backdropClassName,
    type BackdropVariantType,
    backdropProps,
} from "../core/backdrop-definition.js";

/** The Props of a Backdrop: its own, and every one of a `div`. */
export type BackdropPropsType = ComponentPropsWithRef<"div"> & {
    /**
     * Whether it is shown. Turn this off rather than leaving the Backdrop out,
     * so it can fade out.
     * @defaultValue `true`
     */
    readonly open?: boolean;
    /**
     * The color: `dark`, `light`, or `transparent` for the blur alone.
     * @defaultValue `"dark"`
     */
    readonly variant?: BackdropVariantType;
};

/**
 * Dims and blurs the page while it is open, and fades in and out. It takes no
 * press while it fades out.
 *
 * It is a `div` fixed over the whole window, hidden from a screen reader. It
 * has no handlers, so whatever is drawn in front of it decides when to take
 * it away.
 *
 * @example
 * <Backdrop open={open} onClick={close} />
 */
export function Backdrop({
    open = true,
    variant = backdropProps.variant.default,
    className,
    ...props
}: BackdropPropsType): ReactElement {
    return (
        <div
            data-slot="backdrop"
            data-state={open ? "open" : "closed"}
            {...props}
            aria-hidden="true"
            className={cn(backdropClassName({ variant }), className)}
        />
    );
}
