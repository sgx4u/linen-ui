/**
 * The LiquidHeart: a Toggle that shows two hearts, one filled and one that is an
 * outline. CSS alone moves them.
 */

import type { ReactElement } from "react";
import { cn } from "linen-ui";
import { Heart } from "lucide-react";
import {
    liquidHeartClassName,
    liquidHeartPartClassName,
    liquidHeartProps,
} from "../core/liquid-heart-definition.js";
import {
    Toggle,
    type TogglePropsType,
} from "../../../elements/toggle/react/toggle.js";

/** The Props of a LiquidHeart: those of a Toggle, with a name of its own. */
export type LiquidHeartPropsType = Omit<
    TogglePropsType,
    "children" | "variant" | "label"
> & {
    /**
     * The accessible name. It stays the same when the heart is full.
     * @defaultValue `"Like"`
     */
    readonly label?: string;
};

/**
 * Renders a heart that fills like a glass when it is pressed, and empties when
 * it is pressed again.
 *
 * It is a Toggle, so a screen reader says whether it is pressed. It is full or
 * empty at once when the reader asks for reduced motion.
 *
 * @example
 * <LiquidHeart label="Like this post" onPressedChange={setLiked} />
 * @see {@link Toggle} The button under it.
 */
export function LiquidHeart({
    label = liquidHeartProps.label.default,
    size = liquidHeartProps.size.default,
    className,
    ...props
}: LiquidHeartPropsType): ReactElement {
    return (
        <Toggle
            data-slot="liquid-heart"
            aria-label={label}
            {...props}
            size={size}
            className={cn(liquidHeartClassName(), className)}
        >
            <span
                data-slot="liquid-heart-mark"
                className={liquidHeartPartClassName("heart")}
                aria-hidden="true"
            >
                <Heart className={liquidHeartPartClassName("liquid")} />
                <Heart className={liquidHeartPartClassName("outline")} />
                <span className={liquidHeartPartClassName("shine")} />
            </span>
        </Toggle>
    );
}
