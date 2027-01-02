/**
 * The module of the CompareSlider: its two sides, from its children. A
 * CompareSlider Node in a Page document renders through it.
 */

import { Children, type ReactElement, type ReactNode } from "react";
import { cn } from "linen-ui";
import {
    CompareSlider,
    type CompareSliderPropsType,
} from "../../../elements/compare-slider/react/compare-slider.js";

/** The Props of a `CompareSliderModule`: those of a `CompareSlider`, with its sides as children. */
export type CompareSliderModulePropsType = Omit<
    CompareSliderPropsType,
    "before" | "after"
> & {
    /** What shows before the divider, then what shows after it. */
    readonly children?: ReactNode;
};

/**
 * Renders its first child over its second, with a divider to drag.
 *
 * @example
 * <CompareSliderModule label="Compare the edits" beforeLabel="Before" afterLabel="After">
 *     <Image src="/before.webp" alt="The ridge with no edit" />
 *     <Image src="/after.webp" alt="The ridge in warm light" />
 * </CompareSliderModule>
 * @see {@link CompareSlider} Takes each side as a Prop.
 */
export function CompareSliderModule({
    children,
    className,
    ...props
}: CompareSliderModulePropsType): ReactElement {
    const [before, after] = Children.toArray(children);

    return (
        <CompareSlider
            {...props}
            before={before}
            after={after}
            className={cn("[&_img]:w-full", className)}
        />
    );
}
