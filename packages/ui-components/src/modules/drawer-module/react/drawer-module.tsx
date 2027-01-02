/**
 * The module of the Drawer: its Parts, arranged from a few Props.
 */

import type { ReactElement, ReactNode } from "react";
import { cn } from "linen-ui";
import { isDrawn, wordsOr } from "linen-ui/react";
import { dialogPartClassName } from "../../../elements/dialog/core/dialog-definition.js";
import { drawerProps } from "../../../elements/drawer/core/drawer-definition.js";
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
    Drawer,
    DrawerBody,
    DrawerContent,
    DrawerFooter,
    DrawerHeader,
    type DrawerContentPropsType,
    type DrawerPropsType,
} from "../../../elements/drawer/react/drawer.js";

/** The Props of a `DrawerModule`: those of a `Drawer`, and what its Parts show. */
export type DrawerModulePropsType = DrawerPropsType &
    Pick<DrawerContentPropsType, "side" | "showHandle" | "handleLabel"> & {
        /** The heading, which names the Drawer. */
        readonly title: ReactNode;
        /** The line under the title. With none, no line is drawn. */
        readonly description?: ReactNode;
        /** The actions at the bottom. With none, no footer is drawn. */
        readonly footer?: ReactNode;
        /**
         * The words of the trigger. Blank ones count as none, so it always has a
         * name.
         * @defaultValue `"Open"`
         */
        readonly triggerLabel?: string | undefined;
        /** Props for the `DialogTrigger`. */
        readonly triggerProps?: DialogTriggerPropsType | undefined;
        /** Props for the `DrawerContent`. */
        readonly contentProps?: DrawerContentPropsType | undefined;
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
 * Renders a whole Drawer: a trigger, and at an edge of the window a handle, a
 * title, a description, a close button, the children and a footer.
 *
 * A description or a footer that React draws nothing for, such as `undefined`,
 * `null` or `false`, is left out.
 *
 * @example
 * <DrawerModule title="Daily goal" triggerLabel="Set goal">
 *     <Slider aria-label="Steps" />
 * </DrawerModule>
 * @see {@link Drawer} Composes the Parts by hand.
 */
export function DrawerModule({
    title,
    description,
    footer,
    triggerLabel,
    side,
    showHandle,
    handleLabel,
    triggerProps,
    contentProps,
    titleProps,
    descriptionProps,
    closeProps,
    children,
    ...root
}: DrawerModulePropsType): ReactElement {
    return (
        <Drawer {...root}>
            <DialogTrigger {...triggerProps}>
                {wordsOr(triggerLabel, drawerProps.triggerLabel.default)}
            </DialogTrigger>
            <DrawerContent
                side={side}
                showHandle={showHandle}
                handleLabel={handleLabel}
                {...contentProps}
            >
                <DrawerHeader className="relative">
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
                    <DialogClose
                        variant="ghost"
                        size="icon-sm"
                        {...closeProps}
                        className={cn(
                            "absolute inset-e-0 top-0",
                            closeProps?.className,
                        )}
                    />
                </DrawerHeader>
                <DrawerBody>{children}</DrawerBody>
                {isDrawn(footer) && <DrawerFooter>{footer}</DrawerFooter>}
            </DrawerContent>
        </Drawer>
    );
}
