/**
 * The styled VisuallyHidden. Markup and classes only.
 */

import type { ComponentPropsWithRef, ReactElement, ReactNode } from "react";
import { cn } from "linen-ui";
import { visuallyHiddenClassName } from "../core/visually-hidden-definition.js";
import { textBefore } from "linen-ui/react";

/** The props of VisuallyHidden: its own, and every one of a `span`. */
export type VisuallyHiddenPropsType = ComponentPropsWithRef<"span"> & {
    /** The words, before the children. */
    readonly text?: string;
    /** More words, or elements such as a skip link. */
    readonly children?: ReactNode;
};

/**
 * Renders words that a screen reader reads and the page does not show.
 *
 * The words are `text`, then the children; with neither, the `span` is empty. It
 * has no role or name of its own. The words appear while something inside them
 * has focus, which is what a skip link needs.
 *
 * @example
 * <VisuallyHidden>
 *     <a href="#main">Skip to content</a>
 * </VisuallyHidden>
 */
export function VisuallyHidden({
    text,
    children,
    className,
    ...props
}: VisuallyHiddenPropsType): ReactElement {
    return (
        <span
            data-slot="visually-hidden"
            {...props}
            className={cn(visuallyHiddenClassName(), className)}
        >
            {textBefore(text, children)}
        </span>
    );
}
