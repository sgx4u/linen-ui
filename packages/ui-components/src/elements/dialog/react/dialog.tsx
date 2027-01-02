/**
 * The root of the styled Dialog. It holds the open state and the
 * wiring for Dismiss and Focus trap, and shares them with the Parts
 * inside it. The Behaviors live in `linen-ui`.
 */

import {
    createContext,
    useCallback,
    useContext,
    useId,
    useImperativeHandle,
    useLayoutEffect,
    useRef,
    useState,
    type Context,
    type ReactElement,
    type ReactNode,
    type Ref,
} from "react";
import {
    createChangePipeline,
    dismiss,
    focusTrap,
    requestDismiss,
} from "linen-ui";
import type { ChangePipelineType, PartBindingsType } from "linen-ui";
import { dialogProps } from "../core/dialog-definition.js";
import {
    focusedElement,
    layerStack,
    listenOnPage,
    lockScroll,
} from "linen-ui/react";

/** What a `ref` on `Dialog` receives. */
export type DialogHandleType = {
    /**
     * The Change pipeline of the Dialog, where its `open` Changes are recorded
     * and can be cancelled. An opening or a closing by the `open` prop is
     * recorded too, but the prop wins over a cancel.
     */
    readonly pipeline: ChangePipelineType;
    /** The element of the `DialogTrigger`, or `null` when there is none. */
    readonly opener: HTMLElement | null;
};

/** The Props of `Dialog`. */
export type DialogPropsType = {
    /**
     * Whether the Dialog is open. Giving it makes the Dialog controlled: it
     * changes only when this does.
     */
    readonly open?: boolean;
    /**
     * Whether a Dialog that is not controlled starts open.
     * @defaultValue `false`
     */
    readonly defaultOpen?: boolean;
    /**
     * Whether the Dialog blocks the page behind it and keeps focus inside.
     * @defaultValue `true`
     */
    readonly modal?: boolean;
    /**
     * Runs with the state the user asks for, on a press of the trigger or a
     * close. It does not run when `open` changes.
     */
    readonly onOpenChange?: (open: boolean) => void;
    /**
     * The part of the page it opens in the middle of, in place of the window. It
     * is no wider than that part, and its backdrop covers only that part. A modal
     * one still blocks the whole page.
     */
    readonly section?: HTMLElement | null | undefined;
    /** The Parts: a `DialogTrigger` and a `DialogContent`. */
    readonly children?: ReactNode;
    /** Receives the handle of the Dialog. */
    readonly ref?: Ref<DialogHandleType | null>;
};

/** What the root shares with the Parts inside it. */
export type DialogSharedType = {
    /** Whether the Dialog is open. */
    readonly open: boolean;
    /** Whether the Dialog is modal. */
    readonly modal: boolean;
    /** The id the title carries, which names the `dialog`. */
    readonly titleId: string;
    /** The id the description carries. */
    readonly descriptionId: string;
    /** Whether a description is drawn. */
    readonly described: boolean;
    /** The element of the trigger, or `null` when there is none. */
    readonly opener: HTMLElement | null;
    /** The `dialog` element, or `null` before it is drawn. */
    readonly layer: HTMLDialogElement | null;
    /** What the Dialogs inside this one read from `DialogShowingContext`. */
    readonly showing: object | null;
    /** Keeps the `dialog` element. */
    readonly setLayer: (node: HTMLDialogElement | null) => void;
    /** Keeps the ref of the element that focus starts on. */
    readonly setInitialFocus: (ref: InitialFocusType | undefined) => void;
    /** Keeps whether a description is drawn. */
    readonly setDescribed: (described: boolean) => void;
    /** Keeps the element of the trigger. */
    readonly setOpener: (node: HTMLElement | null) => void;
    /**
     * Asks the Dialog to open, unless the Change is cancelled: a controlled one
     * only tells its parent through `onOpenChange`.
     */
    readonly requestOpen: () => void;
    /**
     * Asks Dismiss to close the Dialog, which it does only for a Change that is
     * not cancelled, and only when no other Dialog is on top. An open Popover or
     * menu in the Dialog closes with it.
     */
    readonly requestClose: () => void;
    /** Counts each opening and closing, to tell one opening from the next. */
    readonly turns: { readonly current: number };
};

/** The ref of the element inside a Dialog that takes focus as it opens. */
export type InitialFocusType = { readonly current: HTMLElement | null };

const DialogContext = createContext<DialogSharedType | null>(null);

/**
 * The Dialog around this place: `null` while it is closed, and a new object
 * each time it is shown. A Dialog inside it follows, because the browser puts
 * the `dialog` shown last on top. With no Dialog around it is an object.
 */
export const DialogShowingContext: Context<object | null> = createContext<
    object | null
>({});

/**
 * Reads what the nearest Dialog shares. `part` names the caller in the error
 * it throws when there is no `Dialog` around it.
 */
export function useDialog(part: string): DialogSharedType {
    const shared = useContext(DialogContext);
    if (shared === null) throw new Error(`${part} must be inside a Dialog.`);

    return shared;
}

/**
 * Renders the root Part of a Dialog, which holds its open state and draws no
 * element of its own.
 *
 * Compose `DialogTrigger` and `DialogContent` inside it; the name of the
 * `dialog` comes from the `DialogTitle`. Escape, a `DialogClose` and a press
 * on the backdrop of a modal Dialog close the top Dialog and return focus to
 * its trigger. A Dialog that is not modal also closes on a press or a focus
 * move outside it, which leaves focus where the press or the move puts it. Its
 * trigger gets focus back only when focus was inside. The page behind a modal
 * Dialog does not scroll while it is open.
 *
 * A Dialog inside the content of another is shown only while that one is, and
 * on top of it.
 *
 * With `role="alertdialog"` on its `DialogContent` only its buttons close it:
 * Escape, a press outside and the back gesture of a phone do nothing, and
 * `onOpenChange` does not run for them.
 *
 * It opens in the middle of the window, or in the middle of the `section` you
 * give.
 *
 * @example
 * <Dialog onOpenChange={(open) => console.log(open)}>
 *     <DialogTrigger>Edit profile</DialogTrigger>
 *     <DialogContent>
 *         <DialogTitle>Edit profile</DialogTitle>
 *         <DialogDescription>You can change these later.</DialogDescription>
 *         <DialogClose>Done</DialogClose>
 *     </DialogContent>
 * </Dialog>
 * @see {@link DialogTrigger}
 * @see {@link DialogContent}
 */
export function Dialog({
    open: openProp,
    defaultOpen = false,
    modal = dialogProps.modal.default,
    onOpenChange,
    section,
    children,
    ref,
}: DialogPropsType): ReactElement {
    const around = useContext(DialogShowingContext);
    const [asked, setAsked] = useState(defaultOpen);
    const [lastAround, setLastAround] = useState(around);
    if (around !== lastAround) {
        setLastAround(around);
        // It closed with the Dialog around it, and does not open with it again.
        if (around === null) setAsked(false);
    }
    const open = (openProp ?? asked) && around !== null;
    const [pipeline] = useState(() => createChangePipeline({ open }));
    const [layer, setLayer] = useState<HTMLDialogElement | null>(null);
    const [opener, setOpener] = useState<HTMLElement | null>(null);
    const [initialFocus, setInitialFocus] = useState<InitialFocusType>();
    const [showing, setShowing] = useState<object | null>(null);
    const [described, setDescribed] = useState(false);
    const [requests, setRequests] = useState(0);
    const titleId = useId();
    const descriptionId = useId();

    useImperativeHandle(ref ?? null, () => ({ pipeline, opener }), [
        pipeline,
        opener,
    ]);

    // Read through a ref, so a new callback or trigger does not show the
    // Dialog again.
    const controlled = openProp !== undefined;
    const latest = useRef({ controlled, onOpenChange, opener, initialFocus });
    useLayoutEffect(() => {
        latest.current = { controlled, onOpenChange, opener, initialFocus };
    });
    const hide = useRef(noop);
    const turns = useRef(0);
    useLayoutEffect(() => {
        turns.current += 1;
    }, [open]);

    const onDismiss = useCallback(() => {
        // At once and not with the next render, so focus is back on the trigger
        // when `onOpenChange` runs.
        if (!latest.current.controlled) hide.current();
        setAsked(false);
        setRequests((count) => count + 1);
        latest.current.onOpenChange?.(false);
    }, []);

    const requestClose = useCallback(() => {
        if (layer === null) return;

        requestDismiss({
            stack: popoversIn(layer).some((one) => layerStack.isTop(one))
                ? { ...layerStack, isTop: () => true }
                : layerStack,
            pipeline: openPipeline(pipeline),
            layer,
            onDismiss,
        });
    }, [layer, onDismiss, pipeline]);

    // Dismiss comes before the effect that shows the Dialog, so it is let go of
    // first, and does not read the focus that a close returns as the user
    // leaving. It lets go of the layer when it asks to close, so
    // `requests` binds it again for a parent that keeps the Dialog open.
    useLayoutEffect(() => {
        pipeline.commit({ name: "open", value: open, origin: "user" });
        if (!open || layer === null) return undefined;

        const bindings = dismiss({
            stack: layerStack,
            // An alert stays open, so its pipeline hears of no close.
            pipeline: isAlert(layer)
                ? createChangePipeline({ open })
                : openPipeline(pipeline),
            layer,
            open,
            onDismiss() {
                // It let go of the layer, so it binds again.
                if (isAlert(layer)) setRequests((count) => count + 1);
                else onDismiss();
            },
        });
        const release = listenOnPage(
            dialogBindings(bindings, layer),
            () => opener,
        );

        return () => {
            release();
            bindings.stop();
        };
    }, [layer, modal, onDismiss, open, opener, pipeline, requests]);

    // True while React takes the Dialog off the page. Its trigger leaves too, so
    // focus goes to where it was before instead.
    const leaving = useRef(false);
    useLayoutEffect(() => {
        leaving.current = false;

        return () => {
            leaving.current = true;
        };
    }, []);

    useLayoutEffect(() => {
        if (!open || layer === null) return undefined;

        // Dismiss lets go of the layer as it asks to close. This holds its place,
        // so a Dialog that opens at that moment is on top of one that stays open.
        const place = {};
        layerStack.add(layer, place);
        const before = focusedElement();
        // Whether the browser closes a Dialog that refused.
        let isForced = false;
        /** Shows the native `dialog`, and then the Dialogs inside it. */
        const show = (): void => {
            if (modal) layer.showModal();
            else layer.show();
            latest.current.initialFocus?.current?.focus();
            setShowing({});
        };
        show();
        const stopModal = modal
            ? holdPage(
                  layer,
                  latest.current.opener ?? before,
                  latest.current.initialFocus?.current,
              )
            : undefined;

        /**
         * Follows a close by the browser, as for `<form method="dialog">` or
         * the back gesture of a phone: it asks as a `DialogClose` does, and shows
         * the Dialog again when the close is refused, or until the parent answers.
         */
        const onNativeClose = (): void => {
            if (layer.open) return;

            if (!isForced) requestClose();
            isForced = false;
            if (hide.current !== noop) show();
        };
        layer.addEventListener("close", onNativeClose);
        /**
         * Gives the back gesture to the layer on top of the Dialog, as Escape,
         * and refuses it on an alert, where it works after a second.
         */
        const onCancel = (event: Event): void => {
            // A file field inside has such an event too.
            if (event.target !== layer) return;

            const isTop = layerStack.isTop(layer);
            if (isTop && !isAlert(layer)) return;

            event.preventDefault();
            isForced = !event.cancelable;
            if (isTop) return;

            pressEscape(focusedElement());
        };
        layer.addEventListener("cancel", onCancel);
        // The browser takes a modal Dialog that moves in the page, as with its
        // row, out of the top layer, and leaves it open.
        const moves = new MutationObserver(() => {
            if (!layer.isConnected || !layer.open || layer.matches(":modal"))
                return;

            const focused = focusedElement();
            layer.close();
            layer.showModal();
            focused.focus({ preventScroll: true });
        });
        if (modal) moves.observe(document, { childList: true, subtree: true });

        hide.current = () => {
            hide.current = noop;
            moves.disconnect();
            layerStack.remove(layer, place);
            const hadFocus = modal || layer.contains(document.activeElement);
            layer.removeEventListener("close", onNativeClose);
            layer.removeEventListener("cancel", onCancel);
            layer.close();
            stopModal?.();
            const target = leaving.current ? null : latest.current.opener;
            if (hadFocus) (target ?? before).focus();
            // Focus that had nowhere to go has closed no layer in it. The last
            // one in the page is the innermost.
            if (!leaving.current) {
                for (const one of popoversIn(layer).reverse()) {
                    if (layerStack.isTop(one)) pressEscape(one);
                }
            }
            setShowing(null);
        };

        return () => {
            hide.current();
        };
    }, [around, layer, modal, open, requestClose]);

    useLayoutEffect(() => {
        if (!open || layer === null) return undefined;

        return followSection(layer, section);
    }, [layer, open, section]);

    const shared: DialogSharedType = {
        open,
        modal,
        titleId,
        descriptionId,
        described,
        opener,
        layer,
        showing,
        setLayer,
        setInitialFocus,
        setDescribed,
        setOpener,
        requestOpen() {
            const change = pipeline.commit({
                name: "open",
                value: true,
                origin: "user",
            });
            if (change?.cancelled === true) return;

            setAsked(true);
            // Commits `open` as it is, when the parent does not open it.
            setRequests((count) => count + 1);
            onOpenChange?.(true);
        },
        requestClose,
        turns,
    };

    return <DialogContext value={shared}>{children}</DialogContext>;
}

/**
 * The pipeline that records the close of a shown Dialog. The `open` prop wins
 * over a cancelled opening, and Dismiss closes only what its pipeline says is
 * open, so such a Dialog gets a pipeline of its own.
 */
function openPipeline(pipeline: ChangePipelineType): ChangePipelineType {
    return pipeline.get("open") === true
        ? pipeline
        : createChangePipeline({ open: true });
}

/**
 * Keeps an open Dialog over one section of the page, as `--section`, the space
 * from each edge of the window to it, `--section-width` and `--section-height`.
 * Its backdrop covers the section, as `--section-edge` and `--section-corner`.
 * Without a section it is over the window. Returns how to stop, which leaves the
 * Dialog in its place while it goes.
 */
function followSection(
    layer: HTMLElement,
    section: HTMLElement | null | undefined,
): (() => void) | undefined {
    if (!section) {
        delete layer.dataset["section"];

        return undefined;
    }

    /** Reads where the section is now. */
    const place = (): void => {
        const { left, top, right, bottom } = section.getBoundingClientRect();
        // The part of the section that is out of the window has no Dialog.
        const edges = [
            top,
            document.documentElement.clientWidth - right,
            window.innerHeight - bottom,
            left,
        ].map((edge) => Math.max(0, edge)) as [number, number, number, number];
        /** Gives the space from each edge of the window, a `gap` further in. */
        const inset = (gap: number): string =>
            edges.map((edge) => `${String(edge + gap)}px`).join(" ");
        layer.style.setProperty("--section-edge", inset(0));
        layer.style.setProperty(
            "--section-corner",
            getComputedStyle(section).borderRadius,
        );
        layer.style.setProperty("--section", inset(16));
        layer.style.setProperty(
            "--section-width",
            `${String(document.documentElement.clientWidth - edges[1] - edges[3] - 32)}px`,
        );
        layer.style.setProperty(
            "--section-height",
            `${String(window.innerHeight - edges[0] - edges[2] - 32)}px`,
        );
    };
    place();
    layer.dataset["section"] = "";
    const sizes = new ResizeObserver(place);
    sizes.observe(section);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);

    return () => {
        sizes.disconnect();
        window.removeEventListener("resize", place);
        window.removeEventListener("scroll", place, true);
    };
}

/**
 * Keeps focus in a modal Dialog and stops the page behind it from scrolling.
 * Focus starts on `initial`, or else on the first control. Returns how to let go,
 * which gives focus back to `opener`.
 */
function holdPage(
    layer: HTMLElement,
    opener: HTMLElement,
    initial: HTMLElement | null | undefined,
): () => void {
    const trap = focusTrap({
        stack: layerStack,
        layer,
        opener,
        open: true,
        ...(initial ? { initial } : {}),
    });
    const release = listenOnPage(trap);
    const unlock = lockScroll(layer.ownerDocument);

    return () => {
        unlock();
        release();
        trap.stop();
    };
}

/**
 * The Dismiss bindings of an open layer, fitted to a native `dialog`. A press on
 * the backdrop lands on the `dialog` itself, so it is told apart by its place and
 * passed on as a press outside.
 */
function dialogBindings(
    bindings: PartBindingsType,
    layer: HTMLDialogElement,
): PartBindingsType {
    const { pointerdown } = bindings.listeners as Record<
        "pointerdown",
        (event: Event) => void
    >;

    return {
        ...bindings,
        listeners: {
            ...bindings.listeners,
            pointerdown(event) {
                const press = event as PointerEvent;
                if (press.target !== layer || isInBox(layer, press)) {
                    pointerdown(press);
                    return;
                }

                // The browser would move focus to the page as the press goes on.
                press.preventDefault();
                // Dismiss sees no path through the layer. It has to be this
                // event and not a copy: one event closes one layer, and the
                // Dialog under this one hears it next.
                press.composedPath = () => [];
                pointerdown(press);
                Reflect.deleteProperty(press, "composedPath");
            },
        },
    };
}

/** Whether only the buttons of a Dialog close it. */
function isAlert(layer: HTMLElement): boolean {
    return layer.getAttribute("role") === "alertdialog";
}

/** The Popovers and menus in a Dialog, without those of a Dialog inside it. */
function popoversIn(layer: HTMLElement): HTMLElement[] {
    return [...layer.querySelectorAll<HTMLElement>("[popover]")].filter(
        (one) => one.closest("dialog") === layer,
    );
}

/** Does what the Escape key does while focus is on `from`. */
function pressEscape(from: HTMLElement): void {
    from.dispatchEvent(
        new KeyboardEvent("keydown", {
            key: "Escape",
            bubbles: true,
            cancelable: true,
        }),
    );
}

/** Whether a press is inside the box of `element`. */
function isInBox(element: Element, press: PointerEvent): boolean {
    const { left, right, top, bottom } = element.getBoundingClientRect();
    const { clientX: x, clientY: y } = press;

    return x >= left && x <= right && y >= top && y <= bottom;
}

/** Stands in for hiding a Dialog that is not shown. */
function noop(): void {
    return undefined;
}
