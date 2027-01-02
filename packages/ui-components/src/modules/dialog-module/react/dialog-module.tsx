/**
 * The module of the Dialog: its Parts, arranged from a few Props. A Dialog Node in a
 * Page document renders through it.
 */

import type { ReactElement, ReactNode } from "react";
import { cn } from "linen-ui";
import {
    dialogPartClassName,
    dialogProps,
} from "../../../elements/dialog/core/dialog-definition.js";
import { isDrawn, wordsOr } from "linen-ui/react";
import {
    Dialog,
    type DialogPropsType,
} from "../../../elements/dialog/react/dialog.js";
import {
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogTitle,
    DialogTrigger,
    type DialogContentPropsType,
    type DialogClosePropsType,
    type DialogDescriptionPropsType,
    type DialogTitlePropsType,
    type DialogTriggerPropsType,
} from "../../../elements/dialog/react/dialog-parts.js";

/** The Props of a `DialogModule`: those of a `Dialog`, and what its Parts show. */
export type DialogModulePropsType = DialogPropsType &
    Pick<DialogContentPropsType, "size" | "padding"> & {
        /** The heading, which names the Dialog. */
        readonly title: ReactNode;
        /** The line under the title, which describes the `dialog`. With none, no line is drawn. */
        readonly description?: ReactNode;
        /**
         * The words of the trigger. Blank ones count as none, so it always has a
         * name.
         * @defaultValue `"Open"`
         */
        readonly triggerLabel?: string | undefined;
        /** Props for the `DialogTrigger`. */
        readonly triggerProps?: DialogTriggerPropsType | undefined;
        /** Props for the `DialogContent`. */
        readonly contentProps?: DialogContentPropsType | undefined;
        /** Props for the `DialogTitle`. */
        readonly titleProps?: DialogTitlePropsType | undefined;
        /** Props for the `DialogDescription`. */
        readonly descriptionProps?: DialogDescriptionPropsType | undefined;
        /**
         * Props for the `DialogClose`, such as an `aria-label` in another
         * language than its Close.
         */
        readonly closeProps?: DialogClosePropsType | undefined;
    };

/**
 * Renders a whole Dialog: a trigger, a title, a description, the children and a
 * close button that shows an X and is named Close.
 *
 * A description that React draws nothing for, such as `undefined`, `null` or
 * `false`, is left out.
 *
 * @example
 * <DialogModule title="Delete file" triggerLabel="Delete">
 *     <p>This cannot be undone.</p>
 * </DialogModule>
 * @see {@link Dialog} Composes the Parts by hand.
 */
export function DialogModule({
    title,
    description,
    triggerLabel,
    size,
    padding,
    triggerProps,
    contentProps,
    titleProps,
    descriptionProps,
    closeProps,
    children,
    ...root
}: DialogModulePropsType): ReactElement {
    return (
        <Dialog {...root}>
            <DialogTrigger {...triggerProps}>
                {wordsOr(triggerLabel, dialogProps.triggerLabel.default)}
            </DialogTrigger>
            <DialogContent size={size} padding={padding} {...contentProps}>
                <DialogTitle
                    {...titleProps}
                    className={cn(
                        dialogPartClassName("besideCorner"),
                        titleProps?.className,
                    )}
                >
                    {title}
                </DialogTitle>
                {isDrawn(description) && (
                    <DialogDescription {...descriptionProps}>
                        {description}
                    </DialogDescription>
                )}
                {children}
                <DialogClose
                    variant="ghost"
                    size="icon-sm"
                    {...closeProps}
                    className={cn(
                        dialogPartClassName("corner"),
                        closeProps?.className,
                    )}
                />
            </DialogContent>
        </Dialog>
    );
}
