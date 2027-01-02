/** The styled ScrollHint: a ScrollArea with hints and no scrollbar, in a box. */

import type { ReactElement } from "react";
import { cn } from "linen-ui";
import {
    ScrollArea,
    type ScrollAreaPropsType,
} from "../../scroll-area/react/scroll-area.js";
import {
    scrollHintClassName,
    type ScrollHintFadeColorType,
    type ScrollHintFadeSizeType,
    scrollHintProps,
} from "../core/scroll-hint-definition.js";

/**
 * The Props of a `ScrollHint`, and every other one of the region that scrolls,
 * which gets `ref` too. `className` is that of the box around it.
 */
export type ScrollHintPropsType = Omit<
    ScrollAreaPropsType,
    "orientation" | "hints" | "smooth" | "scrollbarGap"
> & {
    /**
     * The direction that scrolls: `vertical`, `horizontal` or `both`. Only its
     * edges fade.
     *
     * @defaultValue `"vertical"`
     */
    readonly orientation?: ScrollAreaPropsType["orientation"];
    /**
     * The color the edges fade to, which is the one behind the content:
     * `background`, `background-light`, `muted-light`, `muted` or `card`. For
     * another one, set `--hint-color` in `className`.
     *
     * @defaultValue `"background"`
     */
    readonly fadeColor?: ScrollHintFadeColorType | undefined;
    /**
     * How far a fade reaches: `xs` 24px, `sm` 32px, `md` 40px, `lg` 56px or
     * `xl` 80px.
     *
     * @defaultValue `"md"`
     */
    readonly fadeSize?: ScrollHintFadeSizeType | undefined;
};

/**
 * Renders a named region with no scrollbar. Each edge that hides content fades
 * and has an arrow, and a click of the mouse there scrolls toward it. A finger
 * goes through the fade, so it scrolls the region from there too.
 *
 * It takes focus, so the arrow keys scroll it. It fills the element around it,
 * or grows up to `height`. Give the size, the border and the corners in
 * `className`, and the padding to the content.
 *
 * @example
 * <ScrollHint label="Releases" className="h-48 rounded-xl border">
 *     <div className="p-4">{releases}</div>
 * </ScrollHint>
 * @see {@link ScrollArea} A region with a scrollbar, and `hints` when asked.
 */
export function ScrollHint({
    orientation = scrollHintProps.orientation.default,
    fadeColor = scrollHintProps.fadeColor.default,
    fadeSize = scrollHintProps.fadeSize.default,
    height,
    className,
    ...props
}: ScrollHintPropsType): ReactElement {
    return (
        <div
            data-slot="scroll-hint"
            className={cn(
                scrollHintClassName({ fadeColor, fadeSize }),
                // The border ends with the region, also in a taller place.
                height !== undefined && "max-h-max",
                className,
            )}
        >
            <ScrollArea
                {...props}
                height={height}
                orientation={orientation}
                hints
                smooth
                className="scrollbar-none"
            />
        </div>
    );
}
