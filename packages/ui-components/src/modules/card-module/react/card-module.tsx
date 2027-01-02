/**
 * The module of the Card: its Parts, arranged from a few Props. A Card Node in a
 * Page document renders through it.
 */

import type { ReactElement, ReactNode } from "react";
import { isDrawn } from "linen-ui/react";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardTitle,
    type CardDescriptionPropsType,
    type CardPartPropsType,
    type CardPropsType,
    type CardTitlePropsType,
} from "../../../elements/card/react/card.js";

/** The Props of a `CardModule`: those of a `Card`, and what its Parts show. */
export type CardModulePropsType = Omit<CardPropsType, "title"> & {
    /** The heading of the Card. With none, no heading is drawn. */
    readonly title?: ReactNode;
    /** The line under the title. With none, no line is drawn. */
    readonly description?: ReactNode;
    /** What stands at the end, such as a Button. With none, no footer is drawn. */
    readonly footer?: ReactNode;
    /** More Props for the title. */
    readonly titleProps?: CardTitlePropsType | undefined;
    /** More Props for the description. */
    readonly descriptionProps?: CardDescriptionPropsType | undefined;
    /** More Props for the box of the children. */
    readonly contentProps?: CardPartPropsType | undefined;
    /** More Props for the footer. */
    readonly footerProps?: CardPartPropsType | undefined;
};

/**
 * Renders a whole Card: a title, a description, the children as the content, and
 * a footer.
 *
 * A Part is left out when there is nothing in its value, such as `false`, an empty
 * text or an empty list. The Card has no role; the title is an `h3` heading.
 *
 * @example
 * <CardModule title="Pro" description="For small teams." variant="outline">
 *     Ten seats
 * </CardModule>
 * @see {@link Card} Composes the Parts by hand.
 */
export function CardModule({
    title,
    description,
    footer,
    titleProps,
    descriptionProps,
    contentProps,
    footerProps,
    children,
    ...root
}: CardModulePropsType): ReactElement {
    return (
        <Card {...root}>
            {isDrawn(title) && <CardTitle {...titleProps}>{title}</CardTitle>}
            {isDrawn(description) && (
                <CardDescription {...descriptionProps}>
                    {description}
                </CardDescription>
            )}
            {isDrawn(children) && (
                <CardContent {...contentProps}>{children}</CardContent>
            )}
            {isDrawn(footer) && (
                <CardFooter {...footerProps}>{footer}</CardFooter>
            )}
        </Card>
    );
}
