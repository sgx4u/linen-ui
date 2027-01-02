/**
 * The Parts of the styled Dialog, one component each. They draw the
 * markup and the classes and read the open state from the
 * nearest `Dialog`. The trigger and the closing button are the styled
 * Button, so both run Press.
 */

import {
    useLayoutEffect,
    type ComponentPropsWithRef,
    type ReactElement,
    type ReactNode,
} from "react";
import { X } from "lucide-react";
import { cn } from "linen-ui";
import { isDrawn, Slot } from "linen-ui/react";
import { Button } from "../../button/react/button.js";
import type { ButtonPropsType } from "../../button/react/button.js";
import type { IconOrMediumButtonType } from "../../button/react/button-defaults.js";
import { nameFor } from "../../button/react/name-for.js";
import {
    dialogClassName,
    dialogPartClassName,
    dialogProps,
    type DialogPaddingType,
    type DialogSizeType,
} from "../core/dialog-definition.js";
import { DialogShowingContext, useDialog } from "./dialog.js";
import type { InitialFocusType } from "./dialog.js";

/** The Props of `DialogTrigger`, the same as those of a Button. */
export type DialogTriggerPropsType = ButtonPropsType;

/** The Props of `DialogClose`, the same as those of a Button. */
export type DialogClosePropsType = Omit<ButtonPropsType, "size"> &
    IconOrMediumButtonType;

/** The Props of `DialogTitle`: those of an `h2`, except `id`. */
export type DialogTitlePropsType = Omit<ComponentPropsWithRef<"h2">, "id">;

/** The Props of `DialogDescription`: those of a `p`, except `id`. */
export type DialogDescriptionPropsType = Omit<ComponentPropsWithRef<"p">, "id">;

/** The Props of `DialogContent`, and every other one of a `dialog`. */
export type DialogContentPropsType = Omit<
    ComponentPropsWithRef<"dialog">,
    "open"
> & {
    /** The accessible name, for a Dialog that shows no `DialogTitle`. */
    readonly "aria-label"?: string | undefined;
    /**
     * The ref of the element inside that takes focus each time the Dialog opens.
     * With none, or while it holds no element, the first control takes it.
     */
    readonly initialFocus?: InitialFocusType | undefined;
    /**
     * How wide it gets: `xs`, `sm`, `md`, `lg`, `xl`, or `fit` for as wide as what
     * it holds.
     * @defaultValue `"md"`
     */
    readonly size?: DialogSizeType | undefined;
    /**
     * The space inside: `md`, or `none` for a picture that fills it.
     * @defaultValue `"md"`
     */
    readonly padding?: DialogPaddingType | undefined;
};

/**
 * Renders the Button that opens the Dialog.
 *
 * It takes the Button's Props. The Dialog also keeps the element, to return
 * focus to it, and offers it as `opener` on its handle. It says it
 * opens a dialog and whether that dialog is open. Pressed while the Dialog is
 * open, which only a Dialog that is not modal allows, it closes the Dialog.
 * Its own `onClick` runs after that. Its name is chosen as a Button's is.
 *
 * @throws {Error} When it is not inside a `Dialog`.
 * @example
 * <DialogTrigger variant="outline">Edit profile</DialogTrigger>
 * @see {@link Dialog}
 * @see {@link DialogContent}
 */
export function DialogTrigger(props: DialogTriggerPropsType): ReactElement {
    const { setOpener, requestOpen, requestClose, open } =
        useDialog("DialogTrigger");

    return (
        // Joins the ref of the caller with the one that focus returns to.
        <Slot ref={setOpener}>
            <Button
                data-slot="dialog-trigger"
                {...props}
                aria-haspopup="dialog"
                aria-expanded={open}
                onClick={(event) => {
                    if (open) requestClose();
                    else requestOpen();

                    return props.onClick?.(event);
                }}
            />
        </Slot>
    );
}

/**
 * Renders the native `dialog`, named by the `DialogTitle` inside it and
 * described by the `DialogDescription`.
 *
 * As the Dialog opens, focus moves to the first control inside, or to
 * `initialFocus`. `autoFocus` does not change that, because React focuses such an
 * element only once, as it is first drawn in the closed Dialog.
 *
 * `aria-label` names it in place of the title, so a Dialog needs one of the two:
 * with neither it has no name. An open modal Dialog draws `aria-modal` and
 * `data-scroll-lock` only until it has a layer to bind, so the server HTML has
 * them. From then on Focus trap owns both: it sets them on open and puts back
 * what it found on close, so a second writer here would leave them on a closed
 * Dialog.
 *
 * Give it `role="alertdialog"` for a question that needs an answer: Escape and a
 * press outside then do not close it.
 *
 * @throws {Error} When it is not inside a `Dialog`.
 * @example
 * <DialogContent>
 *     <DialogTitle>Edit profile</DialogTitle>
 *     <DialogClose>Done</DialogClose>
 * </DialogContent>
 * @see {@link Dialog}
 */
export function DialogContent({
    "aria-label": label,
    "aria-describedby": describedBy,
    initialFocus,
    size = dialogProps.size.default,
    padding = dialogProps.padding.default,
    className,
    children,
    ...props
}: DialogContentPropsType): ReactElement {
    const {
        setLayer,
        setInitialFocus,
        layer,
        titleId,
        descriptionId,
        described,
        open,
        modal,
        showing,
    } = useDialog("DialogContent");

    useLayoutEffect(() => {
        setInitialFocus(initialFocus);
    }, [initialFocus, setInitialFocus]);

    return (
        // Joins the ref of the caller with the one the Dialog is shown by.
        <Slot ref={setLayer}>
            <dialog
                data-slot="dialog-content"
                aria-labelledby={label === undefined ? titleId : undefined}
                aria-label={label}
                aria-describedby={
                    [describedBy, described && descriptionId]
                        .filter(Boolean)
                        .join(" ") || undefined
                }
                {...(open && modal && layer === null
                    ? { "aria-modal": "true", "data-scroll-lock": "true" }
                    : {})}
                {...props}
                className={cn(dialogClassName({ size, padding }), className)}
            >
                <DialogShowingContext value={showing}>
                    {children}
                </DialogShowingContext>
            </dialog>
        </Slot>
    );
}

/**
 * Renders the `h2` heading that names the Dialog.
 *
 * @throws {Error} When it is not inside a `Dialog`.
 * @example
 * <DialogTitle>Edit profile</DialogTitle>
 * @see {@link DialogContent}
 */
export function DialogTitle({
    className,
    ...props
}: DialogTitlePropsType): ReactElement {
    const { titleId } = useDialog("DialogTitle");

    return (
        <h2
            data-slot="dialog-title"
            {...props}
            id={titleId}
            className={cn(dialogPartClassName("title"), className)}
        />
    );
}

/**
 * Renders the paragraph that describes the Dialog.
 *
 * The `dialog` points at it only while it is drawn, after what your own
 * `aria-describedby` on the `DialogContent` names.
 *
 * @throws {Error} When it is not inside a `Dialog`.
 * @example
 * <DialogDescription>You can change these later.</DialogDescription>
 * @see {@link DialogContent}
 */
export function DialogDescription({
    className,
    ...props
}: DialogDescriptionPropsType): ReactElement {
    const { descriptionId, setDescribed } = useDialog("DialogDescription");

    useLayoutEffect(() => {
        setDescribed(true);

        return () => {
            setDescribed(false);
        };
    }, [setDescribed]);

    return (
        <p
            data-slot="dialog-description"
            {...props}
            id={descriptionId}
            className={cn(dialogPartClassName("description"), className)}
        />
    );
}

/**
 * Renders a Button that asks the Dialog to close.
 *
 * One with nothing to show, which is no `children` or `label`, a blank string or
 * `false` for them, shows an X in a square. Words of its own name it, and the X
 * or an icon alone is named Close. `onClick` runs first, and the Dialog is asked
 * to close when it is done, so a rejected promise keeps the Dialog open. A Dialog
 * that has closed since the press, and is open again, stays open.
 *
 * @throws {Error} When it is not inside a `Dialog`.
 * @decision A promise that settles after its Dialog has closed does not close
 * the next opening, because one Dialog is often used for one item after another.
 * @decision An icon in it keeps the name Close and words in it name it, as in
 * every other close button.
 * @example
 * <DialogClose variant="ghost" onClick={() => save()}>
 *     Save changes
 * </DialogClose>
 * @see {@link Dialog}
 */
export function DialogClose(props: DialogClosePropsType): ReactElement {
    const dialog = useDialog("DialogClose");
    const words = wordsOf(props);

    return (
        <Button
            data-slot="dialog-close"
            {...props}
            aria-label={
                props["aria-label"] ?? nameFor(words, "Close", props.label)
            }
            {...(words !== undefined
                ? { children: words }
                : {
                      size: props.size ?? "icon-sm",
                      children: <X className="size-4" aria-hidden="true" />,
                  })}
            onClick={(event) => {
                // A handler typed `() => void` can still return any value.
                const done = props.onClick?.(event) as
                    Promise<void> | undefined;
                if (typeof done?.then === "function") {
                    const turn = dialog.turns.current;

                    return done.then(() => {
                        if (dialog.turns.current === turn) {
                            dialog.requestClose();
                        }
                    });
                }
                dialog.requestClose();

                return undefined;
            }}
        />
    );
}

/** The words of the Button, or `undefined` for none, which a blank string is. */
function wordsOf({ children, label }: DialogClosePropsType): ReactNode {
    return [children, label].find(
        (one) => isDrawn(one) && (typeof one !== "string" || one.trim() !== ""),
    );
}
