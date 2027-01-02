/**
 * The module of the Popover: its Parts, arranged from a few Props. A Popover
 * Node in a Page document renders through it.
 */

import type { ReactElement, ReactNode } from "react";
import { cn } from "linen-ui";
import { isDrawn, wordsOr } from "linen-ui/react";
import { popoverProps } from "../../../elements/popover/core/popover-definition.js";
import {
    Popover,
    PopoverContent,
    PopoverDescription,
    PopoverTitle,
    PopoverTrigger,
    type PopoverContentPropsType,
    type PopoverPropsType,
    type PopoverTriggerPropsType,
} from "../../../elements/popover/react/popover.js";

/**
 * The Props of a `PopoverModule`: those of a `Popover`, its look, and what its
 * Parts show.
 */
export type PopoverModulePropsType = PopoverPropsType &
    Pick<PopoverContentPropsType, "shadow" | "border"> & {
        /** The heading, which names the layer. */
        readonly title: ReactNode;
        /** The line under the title. With none, no line is drawn. */
        readonly description?: ReactNode;
        /**
         * The words of the trigger. Blank ones count as none, so it always has a
         * name.
         * @defaultValue `"Open"`
         */
        readonly triggerLabel?: string | undefined;
        /** More Props for the trigger. */
        readonly triggerProps?: PopoverTriggerPropsType | undefined;
        /** More Props for the layer, such as its `side`. */
        readonly contentProps?: PopoverContentPropsType | undefined;
    };

/**
 * Renders a whole Popover: a trigger, and beside it a layer with a title, an
 * optional description and the children.
 *
 * @example
 * <PopoverModule title="Filters" triggerLabel="Filter">
 *     <Checkbox label="In stock" />
 * </PopoverModule>
 * @see {@link Popover} Composes the Parts by hand.
 */
export function PopoverModule({
    title,
    description,
    triggerLabel,
    shadow,
    border,
    triggerProps,
    contentProps,
    children,
    ...root
}: PopoverModulePropsType): ReactElement {
    return (
        <Popover {...root}>
            <PopoverTrigger variant="outline" {...triggerProps}>
                {wordsOr(triggerLabel, popoverProps.triggerLabel.default)}
            </PopoverTrigger>
            <PopoverContent
                shadow={shadow}
                border={border}
                {...contentProps}
                className={cn("gap-3 open:grid", contentProps?.className)}
            >
                <PopoverTitle>{title}</PopoverTitle>
                {isDrawn(description) && (
                    <PopoverDescription className="-mt-3">
                        {description}
                    </PopoverDescription>
                )}
                {children}
            </PopoverContent>
        </Popover>
    );
}
