/**
 * The styled AspectRatio. Markup and classes only.
 */

import type { ComponentPropsWithRef, ReactElement, ReactNode } from "react";
import { cn } from "linen-ui";
import {
    aspectRatioClassName,
    type AspectRatioRatioType,
    aspectRatioProps,
} from "../core/aspect-ratio-definition.js";

/** The Props of an AspectRatio: its own, and every one of a `div`. */
export type AspectRatioPropsType = ComponentPropsWithRef<"div"> & {
    /**
     * The named proportion of the box: `square` is 1:1, `video` 16:9, `wide`
     * 21:9 and `portrait` 3:4.
     * @defaultValue `"video"`
     */
    readonly ratio?: AspectRatioRatioType;
    /**
     * What the box holds. An `img` directly inside is cropped to cover the box;
     * an Image keeps its `fit`.
     */
    readonly children?: ReactNode;
};

/**
 * Renders a box of one of the named ratios around its children.
 *
 * The box is a `div` as wide as its container, and it hides what overflows.
 * An `img` fills the box when it is directly in it or in a Link; inside another
 * element it is as wide as that element. The box has no role and no accessible
 * name. With no children it is an empty box.
 *
 * @example
 * <AspectRatio ratio="square">
 *     <img src="/harbour.jpg" alt="A harbour" />
 * </AspectRatio>
 */
export function AspectRatio({
    ratio = aspectRatioProps.ratio.default,
    className,
    ...props
}: AspectRatioPropsType): ReactElement {
    return (
        <div
            data-slot="aspect-ratio"
            {...props}
            className={cn(aspectRatioClassName(ratio), className)}
        />
    );
}
