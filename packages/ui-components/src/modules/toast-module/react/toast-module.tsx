/**
 * The module of the Toast: its Parts, arranged from a few Props. It draws one
 * message.
 */

import type { ReactElement, ReactNode, Ref } from "react";
import { isDrawn } from "linen-ui/react";
import { type ToastStatusType } from "../../../elements/toast/core/toast-definition.js";
import {
    ToastClose,
    ToastContent,
    ToastDescription,
    ToastIcon,
    Toast,
    ToastTitle,
    type ToastClosePropsType,
} from "../../../elements/toast/react/toast.js";

/** The Props of a `ToastModule`: what its Parts show. */
export type ToastModulePropsType = {
    /** What happened. */
    readonly title: ReactNode;
    /** More words, under the title. */
    readonly description?: ReactNode;
    /**
     * What it is about, which gives its icon.
     * @defaultValue `"neutral"`
     */
    readonly status?: ToastStatusType | undefined;
    /** What stands under the words, such as an Undo Button. */
    readonly children?: ReactNode;
    /** Runs when the user closes it. Without it there is no button to close. */
    readonly onClose?: (() => void) | undefined;
    /**
     * Whether it fades out.
     * @defaultValue `false`
     */
    readonly leaving?: boolean | undefined;
    /** Props for the `ToastClose`, such as another name for it. */
    readonly closeProps?: ToastClosePropsType | undefined;
    /** Receives the element. */
    readonly ref?: Ref<HTMLDivElement> | undefined;
};

/**
 * Renders one message.
 *
 * A screen reader hears it at once when it is `danger` or `warn`, and when the
 * user is idle otherwise.
 *
 * @example
 * <ToastModule title="Saved" status="success" onClose={hide} />
 * @see {@link Toast} Composes the Parts by hand.
 * @see Toaster, which shows messages from anywhere in the app.
 */
export function ToastModule({
    title,
    description,
    status,
    children,
    onClose,
    leaving,
    closeProps,
    ref,
}: ToastModulePropsType): ReactElement {
    return (
        <Toast ref={ref} status={status} leaving={leaving} onClose={onClose}>
            <ToastIcon />
            <ToastContent>
                <ToastTitle>{title}</ToastTitle>
                {isDrawn(description) && (
                    <ToastDescription>{description}</ToastDescription>
                )}
                {children}
            </ToastContent>
            {onClose !== undefined && <ToastClose {...closeProps} />}
        </Toast>
    );
}
