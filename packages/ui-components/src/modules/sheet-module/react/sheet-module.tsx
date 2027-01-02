/**
 * The module of the Sheet: its Parts, arranged from a few Props. A Sheet Node in a
 * Page document renders through it.
 */

import type { ReactElement, ReactNode } from "react";
import { cn } from "linen-ui";
import { dialogPartClassName } from "../../../elements/dialog/core/dialog-definition.js";
import { sheetProps } from "../../../elements/sheet/core/sheet-definition.js";
import { isDrawn, wordsOr } from "linen-ui/react";
import {
    DialogClose,
    DialogDescription,
    DialogTitle,
    DialogTrigger,
    type DialogClosePropsType,
    type DialogDescriptionPropsType,
    type DialogTitlePropsType,
    type DialogTriggerPropsType,
} from "../../../elements/dialog/react/dialog-parts.js";
import {
    Sheet,
    SheetContent,
    type SheetContentPropsType,
    type SheetPropsType,
} from "../../../elements/sheet/react/sheet.js";

/** The Props of a `SheetModule`: those of a `Sheet`, and what its Parts show. */
export type SheetModulePropsType = SheetPropsType &
    Pick<SheetContentPropsType, "side" | "size" | "padding"> & {
        /** The heading, which names the Sheet. */
        readonly title: ReactNode;
        /** The line under the title. With none, no line is drawn. */
        readonly description?: ReactNode;
        /**
         * The words of the trigger. Blank ones count as none, so it always has a
         * name.
         * @defaultValue `"Open"`
         */
        readonly triggerLabel?: string | undefined;
        /** Props for the `DialogTrigger`. */
        readonly triggerProps?: DialogTriggerPropsType | undefined;
        /** Props for the `SheetContent`. */
        readonly contentProps?: SheetContentPropsType | undefined;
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
 * Renders a whole Sheet: a trigger, and at an edge of the window a title, a
 * description, the children and a close button.
 *
 * A description that React draws nothing for, such as `undefined`, `null` or
 * `false`, is left out.
 *
 * @example
 * <SheetModule title="Menu" triggerLabel="Menu" side="left">
 *     <Link href="/docs" label="Docs" />
 * </SheetModule>
 * @see {@link Sheet} Composes the Parts by hand.
 */
export function SheetModule({
    title,
    description,
    triggerLabel,
    side,
    size,
    padding,
    triggerProps,
    contentProps,
    titleProps,
    descriptionProps,
    closeProps,
    children,
    ...root
}: SheetModulePropsType): ReactElement {
    return (
        <Sheet {...root}>
            <DialogTrigger {...triggerProps}>
                {wordsOr(triggerLabel, sheetProps.triggerLabel.default)}
            </DialogTrigger>
            <SheetContent
                side={side}
                size={size}
                padding={padding}
                {...contentProps}
            >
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
            </SheetContent>
        </Sheet>
    );
}
