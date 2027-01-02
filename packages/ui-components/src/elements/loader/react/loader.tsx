/**
 * The styled Loader. Markup and classes only.
 */

import type { ComponentPropsWithRef, ReactElement } from "react";
import { cn } from "linen-ui";
import { LoaderCircle } from "lucide-react";
import {
    loaderClassName,
    loaderPieceClassName,
    loaderProps,
    type LoaderVariantType,
} from "../core/loader-definition.js";
import { VisuallyHidden } from "../../visually-hidden/react/visually-hidden.js";

/** The props of Loader: its own, and every one of a `span`. */
export type LoaderPropsType = Omit<
    ComponentPropsWithRef<"span">,
    "children"
> & {
    /**
     * The words a screen reader reads. They are not shown.
     *
     * @defaultValue `"Loading"`
     */
    readonly label?: string;
    /**
     * What moves: an arc that turns, `spokes` that light up one after the other,
     * or three `dots`.
     *
     * @defaultValue `"spin"`
     */
    readonly variant?: LoaderVariantType;
};

/** Draws the spokes or the dots, each of which starts a little later. */
function Pieces({
    variant,
}: {
    /** Which of the two to draw. */
    readonly variant: "spokes" | "dots";
}): ReactElement {
    const isSpokes = variant === "spokes";

    return (
        <svg
            className="size-full!"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={isSpokes ? 2.5 : 5}
            strokeLinecap="round"
            aria-hidden="true"
        >
            {Array.from({ length: isSpokes ? 8 : 3 }, (_, index) => (
                <line
                    key={index}
                    className={loaderPieceClassName(variant)}
                    style={{
                        animationDelay: isSpokes
                            ? `${String(index / 8 - 1)}s`
                            : `${String(index * 0.16)}s`,
                    }}
                    x1={isSpokes ? 12 : 4 + index * 8}
                    y1={isSpokes ? 2.5 : 12}
                    x2={isSpokes ? 12 : 4 + index * 8}
                    y2={isSpokes ? 6.5 : 12}
                    transform={
                        isSpokes
                            ? `rotate(${String(index * 45)} 12 12)`
                            : undefined
                    }
                />
            ))}
        </svg>
    );
}

/**
 * Renders a spinning mark with the `status` role.
 *
 * The mark is hidden from a screen reader, which reads `label` in its
 * place. The mark stands still when the reader asks for reduced motion.
 *
 * @example
 * <Loader label="Saving" />
 * @see {@link Skeleton} Holds the place of content that is loading.
 */
export function Loader({
    label = loaderProps.label.default,
    variant = loaderProps.variant.default,
    className,
    ...props
}: LoaderPropsType): ReactElement {
    return (
        <span
            {...props}
            data-slot="loader"
            className={cn(loaderClassName(variant), className)}
            role="status"
        >
            {/* Always as large as the box that turns, also where the element around
                it sizes its icons, or it turns off its middle. */}
            {variant === "spin" ? (
                <LoaderCircle className="size-full!" aria-hidden="true" />
            ) : (
                <Pieces variant={variant} />
            )}
            <VisuallyHidden>{label}</VisuallyHidden>
        </span>
    );
}
