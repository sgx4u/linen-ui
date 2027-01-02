/**
 * The module of the Tooltip: its Parts, arranged from a few Props. A Tooltip
 * Node in a Page document renders through it.
 */

import type { ReactElement, ReactNode } from "react";
import type { LayerPositionType } from "linen-ui";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
    type TooltipContentPropsType,
    type TooltipPropsType,
} from "../../../elements/tooltip/react/tooltip.js";

/** The Props of a `TooltipModule`: the control, and what its words are. */
export type TooltipModulePropsType = Pick<
    TooltipContentPropsType,
    "variant" | "size"
> &
    Pick<TooltipPropsType, "openDelay"> & {
        /** The words. */
        readonly label: ReactNode;
        /**
         * The side of the control the words are on, where there is room.
         * @defaultValue `"top"`
         */
        readonly side?: NonNullable<LayerPositionType["side"]> | undefined;
        /** The control: one element, such as a Button. */
        readonly children?: ReactNode;
        /** More Props for the words. */
        readonly contentProps?: TooltipContentPropsType | undefined;
    };

/**
 * Renders a control, and a few words about it while the pointer or keyboard
 * focus is on it.
 *
 * The words describe the control for a screen reader and do not name it, so a
 * Button with only an Icon still needs an `aria-label`. Escape and a press on
 * the control hide them. A finger does not reach them, so they hold nothing the
 * user has to know.
 *
 * @example
 * <TooltipModule label="Saves a copy too">
 *     <Button>Save</Button>
 * </TooltipModule>
 * @see {@link Tooltip} Composes the Parts by hand.
 * @see HoverCardModule, for more than a few words.
 */
export function TooltipModule({
    label,
    variant,
    size,
    side,
    openDelay,
    contentProps,
    children,
}: TooltipModulePropsType): ReactElement {
    return (
        <Tooltip openDelay={openDelay}>
            <TooltipTrigger>{children}</TooltipTrigger>
            <TooltipContent
                variant={variant}
                size={size}
                side={side}
                {...contentProps}
            >
                {label}
            </TooltipContent>
        </Tooltip>
    );
}
