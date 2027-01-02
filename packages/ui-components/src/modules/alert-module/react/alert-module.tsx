/**
 * The module of the Alert: its Parts, arranged from a few Props. An Alert Node
 * in a Page document renders through it.
 */

import type { ReactElement, ReactNode } from "react";
import { isDrawn } from "linen-ui/react";
import {
    Alert,
    AlertActions,
    AlertClose,
    AlertContent,
    AlertDescription,
    AlertIcon,
    AlertTitle,
    type AlertClosePropsType,
    type AlertPartPropsType,
    type AlertPropsType,
    type AlertTitlePropsType,
} from "../../../elements/alert/react/alert.js";

/** The Props of an `AlertModule`: those of an `Alert`, and what its Parts show. */
export type AlertModulePropsType = Omit<AlertPropsType, "title"> & {
    /** The mark at the start, that of the status when left out. `null` or `false` draws none. */
    readonly icon?: ReactNode;
    /** What it is about, in a few words. */
    readonly title: ReactNode;
    /** More about it. With none, nothing is drawn. */
    readonly description?: ReactNode;
    /** The next step, in a row, such as a Button. With none, no row is drawn. */
    readonly actions?: ReactNode;
    /**
     * Whether it has a Button that takes it away.
     * @defaultValue `false`
     */
    readonly closable?: boolean | undefined;
    /** More Props for the box of the mark. */
    readonly iconProps?: AlertPartPropsType | undefined;
    /** More Props for the title. */
    readonly titleProps?: AlertTitlePropsType | undefined;
    /** More Props for the description. */
    readonly descriptionProps?: AlertPartPropsType | undefined;
    /** More Props for the row of the actions. */
    readonly actionsProps?: AlertPartPropsType | undefined;
    /** More Props for the Button that takes it away, such as its `aria-label`. */
    readonly closeProps?: AlertClosePropsType | undefined;
};

/**
 * Renders a message that stays on the page: a mark, the title, the description,
 * the actions, and the children in a row of their own like that of the actions.
 *
 * @example
 * <AlertModule
 *     status="success"
 *     title="The theme is saved"
 *     description="Every page uses it from now on."
 *     closable
 * />
 * @see {@link Alert} Composes the Parts by hand.
 */
export function AlertModule({
    icon,
    title,
    description,
    actions,
    closable = false,
    iconProps,
    titleProps,
    descriptionProps,
    actionsProps,
    closeProps,
    children,
    ...root
}: AlertModulePropsType): ReactElement {
    return (
        <Alert {...root}>
            {(icon === undefined || isDrawn(icon)) && (
                <AlertIcon {...iconProps}>{icon}</AlertIcon>
            )}
            <AlertContent>
                <AlertTitle {...titleProps}>{title}</AlertTitle>
                {isDrawn(description) && (
                    <AlertDescription {...descriptionProps}>
                        {description}
                    </AlertDescription>
                )}
                {isDrawn(actions) && (
                    <AlertActions {...actionsProps}>{actions}</AlertActions>
                )}
                {isDrawn(children) && <AlertActions>{children}</AlertActions>}
            </AlertContent>
            {closable && <AlertClose {...closeProps} />}
        </Alert>
    );
}
