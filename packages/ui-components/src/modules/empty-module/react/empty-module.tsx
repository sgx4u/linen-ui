/**
 * The module of the Empty: its Parts, arranged from a few Props. An Empty Node
 * in a Page document renders through it.
 */

import type { ReactElement, ReactNode } from "react";
import { isDrawn } from "linen-ui/react";
import {
    Empty,
    EmptyActions,
    EmptyDescription,
    EmptyIcon,
    EmptyTitle,
    type EmptyPartPropsType,
    type EmptyTextPropsType,
} from "../../../elements/empty/react/empty.js";

/** The Props of an `EmptyModule`: those of an `Empty`, and what its Parts show. */
export type EmptyModulePropsType = Omit<EmptyPartPropsType, "title"> & {
    /** The mark above the words, an inbox when left out. `null` or `false` draws none. */
    readonly icon?: ReactNode;
    /** What is missing, in a few words. */
    readonly title: ReactNode;
    /** A line more about it. With none, no line is drawn. */
    readonly description?: ReactNode;
    /** The next step, in a row, such as a Button. With none, no row is drawn. */
    readonly actions?: ReactNode;
    /** More Props for the box of the mark. */
    readonly iconProps?: EmptyPartPropsType | undefined;
    /** More Props for the title. */
    readonly titleProps?: EmptyTextPropsType | undefined;
    /** More Props for the description. */
    readonly descriptionProps?: EmptyTextPropsType | undefined;
    /** More Props for the row of the actions. */
    readonly actionsProps?: EmptyPartPropsType | undefined;
};

/**
 * Renders a place that has nothing in it yet: a mark, the title, the
 * description, the actions and the children below.
 *
 * The mark is hidden from a screen reader. The box has no role and no
 * accessible name, and the title is read as plain text.
 *
 * @example
 * <EmptyModule
 *     title="No files"
 *     description="Upload one to start."
 *     actions={<Button label="Upload" />}
 * />
 * @see {@link Empty} Composes the Parts by hand.
 */
export function EmptyModule({
    icon,
    title,
    description,
    actions,
    iconProps,
    titleProps,
    descriptionProps,
    actionsProps,
    children,
    ...root
}: EmptyModulePropsType): ReactElement {
    return (
        <Empty {...root}>
            {(icon === undefined || isDrawn(icon)) && (
                <EmptyIcon {...iconProps}>{icon}</EmptyIcon>
            )}
            <EmptyTitle {...titleProps}>{title}</EmptyTitle>
            {isDrawn(description) && (
                <EmptyDescription {...descriptionProps}>
                    {description}
                </EmptyDescription>
            )}
            {isDrawn(actions) && (
                <EmptyActions {...actionsProps}>{actions}</EmptyActions>
            )}
            {children}
        </Empty>
    );
}
