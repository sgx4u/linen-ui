/** The styled SmoothScroll. Markup, classes and the wiring of the wheel. */

import {
    useImperativeHandle,
    useLayoutEffect,
    useRef,
    type ComponentPropsWithRef,
    type ReactElement,
} from "react";
import { cn } from "linen-ui";
import type { ScrollAreaOrientationType } from "../../scroll-area/core/scroll-area-definition.js";
import { glideByWheel, leaveWheel } from "../core/glide-by-wheel.js";
import {
    smoothScrollClassName,
    smoothScrollProps,
} from "../core/smooth-scroll-definition.js";

/** The Props of a `SmoothScroll`, and every one of a `div`. */
export type SmoothScrollPropsType = ComponentPropsWithRef<"div"> & {
    /**
     * How long a turn of the wheel glides on: from 0, which scrolls as the
     * browser does, also inside another SmoothScroll, to 1, the longest.
     *
     * @defaultValue `0.5`
     */
    readonly momentum?: number | undefined;
    /**
     * The direction that glides: `vertical`, `horizontal` or `both`. With
     * `horizontal`, an upright wheel scrolls sideways.
     *
     * @defaultValue `"both"`
     */
    readonly orientation?: ScrollAreaOrientationType | undefined;
};

/**
 * Makes the mouse wheel glide over what is in it: the page, when it is around
 * the whole app, or each region that scrolls.
 *
 * It is a `div` that can scroll by itself too. Give that one a `role` of
 * `region`, an `aria-label` and a `tabIndex` of 0, so the keyboard reaches it.
 * Touch, the keys and the scrollbar stay as they are, and so does the wheel for
 * a reader who asks for reduced motion.
 *
 * @example
 * <SmoothScroll>
 *     <main>{page}</main>
 * </SmoothScroll>
 * @see {@link ScrollArea} A region that scrolls, to put inside it.
 */
export function SmoothScroll({
    momentum = smoothScrollProps.momentum.default,
    orientation = smoothScrollProps.orientation.default,
    className,
    ref,
    ...props
}: SmoothScrollPropsType): ReactElement {
    const root = useRef<HTMLDivElement>(null);
    useImperativeHandle(ref ?? null, () => root.current as HTMLDivElement, []);

    useLayoutEffect(
        () =>
            momentum === 0
                ? leaveWheel(root.current as HTMLDivElement)
                : glideByWheel({
                      root: root.current as HTMLDivElement,
                      momentum,
                      orientation,
                  }),
        [momentum, orientation],
    );

    return (
        <div
            data-slot="smooth-scroll"
            {...props}
            ref={root}
            className={cn(smoothScrollClassName(), className)}
        />
    );
}
