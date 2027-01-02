/**
 * The Parts of the styled Toast: one message, piece by piece.
 */

import {
    createContext,
    useContext,
    type ComponentPropsWithRef,
    type ReactElement,
} from "react";
import {
    CircleCheck,
    Info,
    LoaderCircle,
    OctagonX,
    TriangleAlert,
    X,
} from "lucide-react";
import { cn } from "linen-ui";
import { isDrawn } from "linen-ui/react";
import {
    toastClassName,
    toastIconClassName,
    toastPartClassName,
    toastProps,
    type ToastStatusType,
} from "../core/toast-definition.js";
import { Button, type ButtonPropsType } from "../../button/react/button.js";
import type {
    GhostButtonType,
    OutlineButtonType,
    SmallButtonType,
} from "../../button/react/button-defaults.js";
import { nameFor } from "../../button/react/name-for.js";

/** The Props of a `Toast`, and every other one of a `div`. */
export type ToastPropsType = ComponentPropsWithRef<"div"> & {
    /**
     * What it is about, which gives its icon.
     * @defaultValue `"neutral"`
     */
    readonly status?: ToastStatusType | undefined;
    /** Runs when the user presses a `ToastClose` or a `ToastAction`. */
    readonly onClose?: (() => void) | undefined;
    /**
     * Whether it fades out.
     * @defaultValue `false`
     */
    readonly leaving?: boolean | undefined;
};

/** The Props of a `ToastIcon`: those of an `svg`. */
export type ToastIconPropsType = Omit<ComponentPropsWithRef<"svg">, "children">;

/** The Props of a `ToastContent`: those of a `div`. */
export type ToastContentPropsType = ComponentPropsWithRef<"div">;

/** The Props of a `ToastTitle`: those of a `p`. */
export type ToastTitlePropsType = ComponentPropsWithRef<"p">;

/** The Props of a `ToastDescription`: those of a `p`. */
export type ToastDescriptionPropsType = ComponentPropsWithRef<"p">;

/** The Props of a `ToastAction`: those of a Button. */
export type ToastActionPropsType = Omit<ButtonPropsType, "variant" | "size"> &
    OutlineButtonType &
    SmallButtonType;

/** The Props of a `ToastClose`: those of a Button. */
export type ToastClosePropsType = Omit<ButtonPropsType, "variant" | "size"> &
    GhostButtonType &
    SmallButtonType;

/** What a Toast shares with its Parts. */
type ToastSharedType = {
    /** What the message is about. */
    readonly status: ToastStatusType;
    /** Takes the message away, when the caller can. */
    readonly onClose: (() => void) | undefined;
};

const ToastContext = createContext<ToastSharedType | null>(null);

/** The picture of each status. */
const icons = {
    neutral: Info,
    info: Info,
    success: CircleCheck,
    warn: TriangleAlert,
    danger: OctagonX,
    pending: LoaderCircle,
} as const;

/**
 * Gives what the Toast around a Part shares.
 *
 * @throws {Error} When `part` is not inside a `Toast`.
 */
function useToast(part: string): ToastSharedType {
    const toast = useContext(ToastContext);
    if (toast === null) throw new Error(`${part} must be inside a Toast.`);

    return toast;
}

/**
 * Holds one message.
 *
 * A screen reader hears it at once when it is `danger` or `warn`, and when the
 * user is idle otherwise.
 *
 * @example
 * <Toast status="success" onClose={hide}>
 *     <ToastIcon />
 *     <ToastContent>
 *         <ToastTitle>Saved</ToastTitle>
 *         <ToastDescription>Your changes are live.</ToastDescription>
 *         <ToastAction onClick={undo}>Undo</ToastAction>
 *     </ToastContent>
 *     <ToastClose />
 * </Toast>
 * @see ToastModule, the whole of it from a few Props.
 * @see Toaster, which shows the toasts of the app.
 */
export function Toast({
    status = toastProps.status.default,
    onClose,
    leaving = false,
    className,
    ...props
}: ToastPropsType): ReactElement {
    return (
        <ToastContext value={{ status, onClose }}>
            <div
                data-slot="toast"
                data-status={status}
                role={
                    status === "danger" || status === "warn"
                        ? "alert"
                        : "status"
                }
                data-leaving={leaving || undefined}
                {...props}
                className={cn(toastClassName(), className)}
            />
        </ToastContext>
    );
}

/**
 * Renders the picture of the status of the message.
 *
 * @throws {Error} When it is not inside a `Toast`.
 * @example
 * <ToastIcon className="size-6" />
 * @see {@link Toast}
 */
export function ToastIcon({
    className,
    ...props
}: ToastIconPropsType): ReactElement {
    const { status } = useToast("ToastIcon");
    const Picture = icons[status];

    return (
        <Picture
            data-slot="toast-icon"
            data-status={status}
            aria-hidden="true"
            {...props}
            className={cn(toastIconClassName(status), className)}
        />
    );
}

/**
 * Renders the column of words between the icon and the close button.
 *
 * @example
 * <ToastContent>
 *     <ToastTitle>Saved</ToastTitle>
 * </ToastContent>
 * @see {@link Toast}
 */
export function ToastContent({
    className,
    ...props
}: ToastContentPropsType): ReactElement {
    return (
        <div
            data-slot="toast-content"
            {...props}
            className={cn(toastPartClassName("content"), className)}
        />
    );
}

/**
 * Renders what happened.
 *
 * @example
 * <ToastTitle>Saved</ToastTitle>
 * @see {@link ToastContent}
 */
export function ToastTitle({
    className,
    ...props
}: ToastTitlePropsType): ReactElement {
    return (
        <p
            data-slot="toast-title"
            {...props}
            className={cn(toastPartClassName("title"), className)}
        />
    );
}

/**
 * Renders more words, under the title.
 *
 * @example
 * <ToastDescription>Your changes are live.</ToastDescription>
 * @see {@link ToastContent}
 */
export function ToastDescription({
    className,
    ...props
}: ToastDescriptionPropsType): ReactElement {
    return (
        <p
            data-slot="toast-description"
            {...props}
            className={cn(toastPartClassName("description"), className)}
        />
    );
}

/**
 * Renders a Button that takes the message away and then runs its `onClick`.
 *
 * @throws {Error} When it is not inside a `Toast`.
 * @example
 * <ToastAction onClick={undo}>Undo</ToastAction>
 * @see {@link Toast}
 */
export function ToastAction({
    className,
    onClick,
    ...props
}: ToastActionPropsType): ReactElement {
    const { onClose } = useToast("ToastAction");

    return (
        <Button
            size="sm"
            variant="outline"
            {...props}
            // Last, because the Toaster finds the button to focus by it.
            data-slot="toast-action"
            className={cn(toastPartClassName("action"), className)}
            onClick={(event) => {
                onClose?.();

                return onClick?.(event);
            }}
        />
    );
}

/**
 * Renders a Button that takes the message away, after its own `onClick`. With
 * nothing to show, as with children that draw nothing, it shows an X. Words of its
 * own name it, and an icon alone is named Close.
 *
 * @throws {Error} When it is not inside a `Toast`.
 * @example
 * <ToastClose />
 * @see {@link Toast}
 */
export function ToastClose({
    className,
    onClick,
    children,
    label,
    ...props
}: ToastClosePropsType): ReactElement {
    const { onClose } = useToast("ToastClose");
    const words = isDrawn(children) ? children : label;
    const isCross = !isDrawn(words);

    return (
        <Button
            size="sm"
            variant="ghost"
            {...props}
            aria-label={props["aria-label"] ?? nameFor(words, "Close", label)}
            // Last, because the Toaster finds the button to focus by it.
            data-slot="toast-close"
            className={cn(
                toastPartClassName("close"),
                isCross && toastPartClassName("cross"),
                className,
            )}
            onClick={(event) => {
                const done = onClick?.(event);
                onClose?.();

                return done;
            }}
        >
            {isCross ? <X className="size-4" aria-hidden="true" /> : words}
        </Button>
    );
}
