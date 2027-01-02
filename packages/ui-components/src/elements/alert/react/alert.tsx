/**
 * The Parts of the styled Alert: the box holds the status and whether it is
 * open, and the others read them.
 */

import {
    createContext,
    useContext,
    useLayoutEffect,
    useRef,
    type ComponentPropsWithRef,
    type ReactElement,
} from "react";
import {
    CircleAlert,
    CircleCheck,
    Info,
    Lightbulb,
    TriangleAlert,
    X,
} from "lucide-react";
import { cn } from "linen-ui";
import { isDrawn, useValue } from "linen-ui/react";
import {
    alertClassName,
    alertPartClassName,
    alertProps,
    type AlertStatusType,
    type AlertVariantType,
} from "../core/alert-definition.js";
import { Button, type ButtonPropsType } from "../../button/react/button.js";
import type {
    GhostButtonType,
    SmallButtonType,
} from "../../button/react/button-defaults.js";
import { nameFor } from "../../button/react/name-for.js";

/** The Props of an `Alert`: its own, and every other one of a `div`. */
export type AlertPropsType = ComponentPropsWithRef<"div"> & {
    /**
     * What the message is about, which gives its color and its icon: `neutral`,
     * `info`, `success`, `warn` or `danger`.
     * @defaultValue `"neutral"`
     */
    readonly status?: AlertStatusType | undefined;
    /**
     * The look: `outline` has a plain box, `tinted` has the color of the status
     * behind it, and `bar` has that color along its start.
     * @defaultValue `"outline"`
     */
    readonly variant?: AlertVariantType | undefined;
    /** Whether it is shown. Giving it controls the Alert. */
    readonly open?: boolean | undefined;
    /**
     * Whether it is shown at the start.
     * @defaultValue `true`
     */
    readonly defaultOpen?: boolean | undefined;
    /** Runs with `false` when the user closes it. */
    readonly onOpenChange?: ((open: boolean) => void) | undefined;
};

/** The Props of the Parts of an Alert that hold others: those of a `div`. */
export type AlertPartPropsType = ComponentPropsWithRef<"div">;

/** The Props of an `AlertTitle`: those of a `p`. */
export type AlertTitlePropsType = ComponentPropsWithRef<"p">;

/** The Props of an `AlertClose`: those of a Button. */
export type AlertClosePropsType = Omit<ButtonPropsType, "variant" | "size"> &
    GhostButtonType &
    SmallButtonType;

/** What an Alert shares with its Parts. */
type AlertSharedType = {
    /** What the message is about. */
    readonly status: AlertStatusType;
    /** Takes the Alert away. */
    readonly close: () => void;
};

const AlertContext = createContext<AlertSharedType | null>(null);

/** The icon of each status. */
const icons = {
    neutral: Lightbulb,
    info: Info,
    success: CircleCheck,
    warn: TriangleAlert,
    danger: CircleAlert,
} as const;

/**
 * Gives what the Alert around a Part shares.
 *
 * @throws {Error} When `part` is not inside an `Alert`.
 */
function useAlert(part: string): AlertSharedType {
    const alert = useContext(AlertContext);
    if (alert === null) throw new Error(`${part} must be inside an Alert.`);

    return alert;
}

/**
 * Holds a message that stays on the page until it is closed, or for as long as
 * the page says so.
 *
 * A screen reader reads one that comes in later: `danger` at once, and any other
 * after what it is reading. Give another `role`, such as `note`, to one that is
 * always there.
 *
 * When it closes with focus inside, focus goes back to where it was before it
 * came in, if that is still on the page. An `onOpenChange` that moves focus itself
 * wins.
 *
 * @example
 * <Alert status="warn">
 *     <AlertIcon />
 *     <AlertContent>
 *         <AlertTitle>The theme has unsaved changes</AlertTitle>
 *         <AlertDescription>Save them before you leave.</AlertDescription>
 *         <AlertActions><Button size="sm" label="Save" /></AlertActions>
 *     </AlertContent>
 *     <AlertClose />
 * </Alert>
 * @see AlertModule, the whole of it from a few Props.
 * @see Toast, for a message that goes away by itself.
 */
export function Alert({
    status = alertProps.status.default,
    variant = alertProps.variant.default,
    open,
    defaultOpen = true,
    onOpenChange,
    role = status === "danger" ? "alert" : "status",
    className,
    onFocus,
    onBlur,
    ...props
}: AlertPropsType): ReactElement | null {
    const [isOpen, setIsOpen] = useValue({
        value: open,
        defaultValue: defaultOpen,
        onChange: onOpenChange,
    });
    /** What had focus before it came in, while it is inside. */
    const before = useRef<HTMLElement | null>(null);
    useLayoutEffect(() => {
        if (isOpen) return;

        // The page has it when it left with what had it.
        if (document.activeElement === document.body) {
            before.current?.focus({ preventScroll: true });
        }
        before.current = null;
    }, [isOpen]);
    if (!isOpen) return null;

    return (
        <AlertContext
            value={{
                status,
                close: () => {
                    setIsOpen(false);
                },
            }}
        >
            <div
                data-slot="alert"
                data-status={status}
                role={role}
                {...props}
                onFocus={(event) => {
                    onFocus?.(event);
                    const from = event.relatedTarget as HTMLElement | null;
                    if (from && !event.currentTarget.contains(from)) {
                        before.current = from;
                    }
                }}
                onBlur={(event) => {
                    onBlur?.(event);
                    // Another window or tab takes it for a while only.
                    if (
                        document.hasFocus() &&
                        !event.currentTarget.contains(event.relatedTarget)
                    ) {
                        before.current = null;
                    }
                }}
                className={cn(alertClassName({ status, variant }), className)}
            />
        </AlertContext>
    );
}

/**
 * Renders the icon of the status, or its children. A screen reader skips it.
 *
 * @throws {Error} When it is not inside an `Alert`.
 * @example
 * <AlertIcon />
 * @see {@link Alert}
 */
export function AlertIcon({
    className,
    children,
    ...props
}: AlertPartPropsType): ReactElement {
    const Icon = icons[useAlert("AlertIcon").status];

    return (
        <div
            data-slot="alert-icon"
            aria-hidden="true"
            {...props}
            className={cn(alertPartClassName("icon"), className)}
        >
            {isDrawn(children) ? children : <Icon />}
        </div>
    );
}

/**
 * Renders the column beside the icon, for the title and what is under it.
 *
 * @example
 * <AlertContent><AlertTitle>Saved</AlertTitle></AlertContent>
 * @see {@link Alert}
 */
export function AlertContent({
    className,
    ...props
}: AlertPartPropsType): ReactElement {
    return (
        <div
            data-slot="alert-content"
            {...props}
            className={cn(alertPartClassName("content"), className)}
        />
    );
}

/**
 * Renders what it is about, in a few words.
 *
 * @example
 * <AlertTitle>The theme is saved</AlertTitle>
 * @see {@link AlertDescription}
 */
export function AlertTitle({
    className,
    ...props
}: AlertTitlePropsType): ReactElement {
    return (
        <p
            data-slot="alert-title"
            {...props}
            className={cn(alertPartClassName("title"), className)}
        />
    );
}

/**
 * Renders more about it: a line, or a list.
 *
 * @example
 * <AlertDescription>Every page uses it from now on.</AlertDescription>
 * @see {@link AlertTitle}
 */
export function AlertDescription({
    className,
    ...props
}: AlertPartPropsType): ReactElement {
    return (
        <div
            data-slot="alert-description"
            {...props}
            className={cn(alertPartClassName("description"), className)}
        />
    );
}

/**
 * Renders a row for the next step, such as a Button and a Link.
 *
 * @example
 * <AlertActions><Button size="sm" label="Update" /></AlertActions>
 * @see {@link Alert}
 */
export function AlertActions({
    className,
    ...props
}: AlertPartPropsType): ReactElement {
    return (
        <div
            data-slot="alert-actions"
            {...props}
            className={cn(alertPartClassName("actions"), className)}
        />
    );
}

/**
 * Renders the Button that takes the Alert away. Its own `onClick` runs after
 * that. It is a cross named "Close", unless it has children or a `label`.
 * Children that draw nothing, such as `false`, count as none, and an icon alone
 * keeps the name. A `label` beside an icon is its accessible name.
 *
 * @throws {Error} When it is not inside an `Alert`.
 * @example
 * <AlertClose />
 * @see {@link Alert}
 */
export function AlertClose({
    className,
    onClick,
    children,
    label,
    "aria-label": ariaLabel,
    ...props
}: AlertClosePropsType): ReactElement {
    const { close } = useAlert("AlertClose");
    const words = isDrawn(children) ? children : label;
    const isCross = !isDrawn(words);

    return (
        <Button
            data-slot="alert-close"
            variant="ghost"
            size="sm"
            aria-label={ariaLabel ?? nameFor(words, "Close", label)}
            {...props}
            className={cn(
                alertPartClassName("close"),
                isCross && alertPartClassName("cross"),
                className,
            )}
            onClick={(event) => {
                close();

                return onClick?.(event);
            }}
        >
            {isCross ? <X aria-hidden="true" /> : words}
        </Button>
    );
}
