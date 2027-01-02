/**
 * The place where the messages of a queue are shown, and the queue of the app.
 */

import {
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
    useSyncExternalStore,
    type ComponentPropsWithRef,
    type CSSProperties,
    type ReactElement,
} from "react";
import { createPortal } from "react-dom";
import { cn } from "linen-ui";
import { createToastQueue } from "../core/toast-queue.js";
import type { ToastQueueType, ToastType } from "../core/toast-queue.js";
import { stackToasts, type ToastPlaceType } from "../core/toast-stack.js";
import {
    isDrawn,
    Slot,
    useSwipe,
    type SwipeDirectionType,
} from "linen-ui/react";
import { useDirection } from "../../direction-provider/react/direction-provider.js";
import {
    toasterClassName,
    toasterItemClassName,
    type ToasterPositionType,
} from "../core/toast-definition.js";
import {
    Toast,
    ToastAction,
    ToastClose,
    ToastContent,
    ToastDescription,
    ToastIcon,
    ToastTitle,
} from "./toast.js";

/** The Props of a Toaster: its own, and every one of a `section`. */
export type ToasterPropsType = Omit<
    ComponentPropsWithRef<"section">,
    "children" | "popover"
> & {
    /**
     * The messages to show.
     * @defaultValue `toasts`
     */
    readonly queue?: ToastQueueType | undefined;
    /**
     * The edge of the window they are at. A finger can also drag a message out at
     * the top or the bottom one.
     * @defaultValue `"bottom-end"`
     */
    readonly position?: ToasterPositionType | undefined;
    /**
     * The accessible name of the place.
     * @defaultValue `"Notifications"`
     */
    readonly label?: string | undefined;
    /**
     * The accessible name of the button that closes a message.
     * @defaultValue `"Close"`
     */
    readonly closeLabel?: string | undefined;
};

/**
 * The messages of the app. `toasts.add` shows one from anywhere, once the app
 * has a `Toaster`.
 *
 * @example
 * toasts.add({ title: "Saved", status: "success" });
 */
export const toasts: ToastQueueType = /* @__PURE__ */ createToastQueue();

/**
 * Shows a message while a promise is pending, and then what came of it.
 *
 * @returns The promise itself.
 * @example
 * await toastPromise(save(), {
 *     pending: "Saving",
 *     success: "Saved",
 *     danger: "It was not saved",
 * });
 * @see {@link toasts}
 */
export async function toastPromise<Value>(
    promise: Promise<Value>,
    titles: Readonly<Record<"pending" | "success" | "danger", string>>,
    queue: ToastQueueType = toasts,
): Promise<Value> {
    const id = queue.add({ title: titles.pending, status: "pending" });
    /** Changes the message to what came of the promise. */
    const settle = (status: "success" | "danger"): void => {
        queue.update(id, { title: titles[status], status });
    };
    promise.then(
        () => {
            settle("success");
        },
        () => {
            settle("danger");
        },
    );

    return promise;
}

/** When each dialog opened, because the page does not tell which is on top. */
const openedAt = new WeakMap<EventTarget, number>();

/** The modal dialog on top, which makes all of the page around it inert. */
function topDialog(): Element | null {
    const dialogs = [...document.querySelectorAll("dialog:modal")];
    /** When a dialog opened, or 0 when no event told it. */
    const timeOf = (dialog: Element): number => openedAt.get(dialog) ?? 0;

    return dialogs.sort((a, b) => timeOf(a) - timeOf(b)).at(-1) ?? null;
}

/** Calls `callback` each time a dialog opens or closes. */
function watchDialogs(callback: () => void): () => void {
    /** Keeps when it opened. */
    const onToggle = ({ target, timeStamp }: Event): void => {
        openedAt.set(target as EventTarget, timeStamp);
        callback();
    };
    // Neither event bubbles. The first is not in every browser for a dialog.
    document.addEventListener("toggle", onToggle, true);
    document.addEventListener("close", callback, true);

    return () => {
        document.removeEventListener("toggle", onToggle, true);
        document.removeEventListener("close", callback, true);
    };
}

/** Where a message goes that a finger dragged away, past the edge on that side. */
const thrownTo: Readonly<Record<SwipeDirectionType, string>> = {
    left: "-110% 0",
    right: "110% 0",
    up: "0 calc(-100% - 1rem - var(--offset))",
    down: "0 calc(100% + 1rem + var(--offset))",
};

/** Where a finger can drag the messages of each position to. */
function swipesOf(
    position: ToasterPositionType,
): readonly SwipeDirectionType[] {
    if (position === "center") return ["left", "right"];

    return ["left", "right", position.startsWith("top") ? "up" : "down"];
}

/** The height a message needs for all of its words, also while it is cut off. */
function neededHeight(card: HTMLElement): number {
    const style = getComputedStyle(card);
    const parts = [...card.children].map((part) => {
        const { marginTop, marginBottom } = getComputedStyle(part);

        return (
            // The icon has no `offsetHeight`, and is never the tallest.
            ((part as HTMLElement).offsetHeight || 0) +
            parseFloat(marginTop) +
            parseFloat(marginBottom)
        );
    });

    return (
        Math.max(...parts) +
        parseFloat(style.paddingTop) +
        parseFloat(style.paddingBottom) +
        parseFloat(style.borderTopWidth) +
        parseFloat(style.borderBottomWidth)
    );
}

/**
 * Renders the messages of a queue at an edge of the window. An app has one.
 *
 * Several messages are a pile with the newest in front. It opens to a list while
 * the pointer or the focus of the keys is on it, and after a tap until one outside.
 * A list that is taller than the window scrolls.
 *
 * It is a native `popover`, so it is above the page. While a modal Dialog is open
 * it is drawn inside that one, because nothing around it can be read or pressed.
 * The time of the messages stops while the pointer or focus is on them. A screen
 * reader says each new message, and focus on one that leaves goes to the next, or
 * back to where it came from.
 *
 * A finger can drag a message away to the left, to the right, and to the edge of the
 * window they are at, which is down at the bottom and up at the top. It leaves that
 * way. Up and down scroll a list that is taller than the window instead, and the
 * page in every other direction.
 *
 * @example
 * <Toaster position="top-center" />
 * @see {@link toasts} Adds a message.
 */
export function Toaster({
    queue = toasts,
    position = "bottom-end",
    label,
    closeLabel,
    "aria-label": ariaLabel,
    ref,
    className,
    style,
    onClick,
    onPointerDown,
    onPointerEnter,
    onPointerLeave,
    onFocus,
    onBlur,
    ...props
}: ToasterPropsType): ReactElement {
    const list = useSyncExternalStore(queue.subscribe, queue.list, queue.list);
    const dialog = useSyncExternalStore(watchDialogs, topDialog, () => null);
    const direction = useDirection();
    const [, checkDialog] = useState({});
    const place = useRef<HTMLElement>(null);
    // What had focus before one of the messages took it.
    const cameFrom = useRef<HTMLElement | null>(null);
    const newest = list.at(-1)?.id;
    // Whether this Toaster stopped the time, and not the app.
    const held = useRef(false);
    const [open, setOpen] = useState(false);
    // Whether a tap opened the pile, which has no pointer that stays on it.
    const tapped = useRef(false);
    // Whether the last press was of a finger, which not every browser says in the
    // click.
    const touched = useRef(false);
    const [heights, setHeights] = useState<ReadonlyMap<number, number>>(
        new Map(),
    );
    const { places, height } = stackToasts({ toasts: list, heights, open });
    /** Stops the time of the messages. */
    const hold = (): void => {
        held.current = true;
        queue.pause();
    };
    /** Closes the pile and lets the time go on, but not under the focus. */
    const release = (focused: Element | null): void => {
        const node = place.current as HTMLElement;
        const inside = node.contains(focused);
        // The focus a click leaves behind stops the time, and opens nothing.
        if (!inside || focused?.matches(":focus-visible") !== true) {
            // The pile is at the end it scrolls from.
            node.scrollTop = 0;
            setOpen(false);
        }
        if (inside) return;

        held.current = false;
        queue.resume();
    };
    /** Releases them, unless the pointer is still on them or a tap opened them. */
    const letGo = (focused: Element | null): void => {
        if (list.length === 0) tapped.current = false;
        const under =
            list.length > 0 && (place.current as HTMLElement).matches(":hover");
        if (held.current && !under && !tapped.current) release(focused);
    };
    // A Toaster that is taken away would leave the time of its queue stopped.
    useEffect(
        () => () => {
            if (held.current) queue.resume();
        },
        [queue],
    );
    // A message that is taken away sends no event for the pointer or focus on it.
    useLayoutEffect(() => {
        letGo(document.activeElement);
    });
    useLayoutEffect(() => {
        const node = place.current as HTMLElement;
        // What opened last is on top, so it opens again over another layer.
        if (node.matches(":popover-open")) node.hidePopover();
        node.showPopover();
    }, [dialog, newest]);
    useEffect(() => {
        if (dialog === null) return undefined;

        // A dialog that is taken out of the page while open sends no event.
        const watcher = new MutationObserver(() => {
            if (!dialog.isConnected) checkDialog({});
        });
        watcher.observe(document, { childList: true, subtree: true });

        return () => {
            watcher.disconnect();
        };
    }, [dialog]);

    useEffect(() => {
        if (!open) return undefined;

        /** Releases them once the pointer is somewhere else. */
        const onPointer = ({ type, target }: PointerEvent): void => {
            const node = place.current as HTMLElement;
            if (node.contains(target as Node)) return;
            // The finger that opened the pile scrolls the page.
            if (tapped.current && type === "pointermove") return;

            tapped.current = false;
            release(document.activeElement);
        };
        // No `pointerleave` comes when the message under the pointer is gone.
        document.addEventListener("pointermove", onPointer);
        document.addEventListener("pointerdown", onPointer);

        return () => {
            document.removeEventListener("pointermove", onPointer);
            document.removeEventListener("pointerdown", onPointer);
        };
    });

    const [measure] = useState(
        () =>
            (id: number, needed: number | undefined): void => {
                setHeights((current) => {
                    if (current.get(id) === needed) return current;

                    const next = new Map(current);
                    if (needed === undefined) next.delete(id);
                    else next.set(id, needed);

                    return next;
                });
            },
    );

    const passFocus = (card: HTMLElement): void => {
        if (!card.contains(document.activeElement)) return;

        const beside = card.nextElementSibling ?? card.previousElementSibling;
        const next = beside?.querySelector<HTMLElement>("[data-slot=toast-action], [data-slot=toast-close]");
        if (next) next.focus();
        // The user may have scrolled on since.
        else cameFrom.current?.focus({ preventScroll: true });
    };

    const messages = (
        <Slot ref={place}>
            <section
                data-slot="toaster"
                aria-live="polite"
                dir={direction}
                {...props}
                ref={ref}
                popover="manual"
                aria-label={label ?? ariaLabel ?? "Notifications"}
                data-open={open || undefined}
                className={cn(toasterClassName(position), className)}
                style={
                    {
                        "--height": `${String(height)}px`,
                        ...style,
                    } as CSSProperties
                }
                onClick={(event) => {
                    onClick?.(event);
                    const button = (event.target as Element).closest("button");
                    if (!touched.current || button || list.length < 2) return;

                    tapped.current = true;
                    hold();
                    setOpen(true);
                }}
                onPointerDown={(event) => {
                    onPointerDown?.(event);
                    touched.current = event.pointerType === "touch";
                }}
                onPointerEnter={(event) => {
                    onPointerEnter?.(event);
                    hold();
                    // A finger that swipes one away does not open the pile.
                    if (event.pointerType !== "touch") setOpen(true);
                }}
                onPointerLeave={(event) => {
                    onPointerLeave?.(event);
                    letGo(document.activeElement);
                }}
                onFocus={(event) => {
                    onFocus?.(event);
                    const before = event.relatedTarget as HTMLElement | null;
                    if (
                        before !== null &&
                        !event.currentTarget.contains(before)
                    ) {
                        cameFrom.current = before;
                    }
                    hold();
                    if (event.target.matches(":focus-visible")) setOpen(true);
                }}
                onBlur={(event) => {
                    onBlur?.(event);
                    if (!event.currentTarget.contains(event.relatedTarget)) {
                        letGo(event.relatedTarget);
                    }
                }}
            >
                {list.map((toast) => (
                    <QueuedToast
                        key={toast.id}
                        toast={toast}
                        queue={queue}
                        closeLabel={closeLabel}
                        place={places.get(toast.id) as ToastPlaceType}
                        open={open}
                        position={position}
                        className={toasterItemClassName(position)}
                        onMeasure={measure}
                        onLeave={passFocus}
                    />
                ))}
            </section>
        </Slot>
    );

    return dialog === null ? messages : createPortal(messages, dialog);
}

/** One message of the queue, which leaves the list when it has faded out. */
function QueuedToast({
    toast,
    queue,
    closeLabel,
    place,
    open,
    position,
    className,
    onMeasure,
    onLeave,
}: {
    /** The message. */
    readonly toast: ToastType;
    /** The queue it is in. */
    readonly queue: ToastQueueType;
    /** The accessible name of its close button. */
    readonly closeLabel: string | undefined;
    /** Where it is on the pile or in the list. */
    readonly place: ToastPlaceType;
    /** Whether the pile is open to a list. */
    readonly open: boolean;
    /** The edge of the window they are at. */
    readonly position: ToasterPositionType;
    /** The classes that put it there. */
    readonly className: string;
    /** Takes the height it needs, and `undefined` once it is gone. */
    readonly onMeasure: (id: number, height: number | undefined) => void;
    /** Takes its element just before it is taken away. */
    readonly onLeave: (card: HTMLElement) => void;
}): ReactElement {
    const { id, leaving, action, title, description, status } = toast;
    const card = useRef<HTMLDivElement>(null);
    const [node, setNode] = useState<HTMLElement | null>(null);
    /** Whether a finger that goes up or down scrolls the list. */
    const [scrolls, setScrolls] = useState(false);
    useSwipe({
        element: node,
        directions: scrolls ? swipesOf("center") : swipesOf(position),
        onSwipe(way) {
            (card.current as HTMLElement).style.translate = thrownTo[way];
            queue.close(id);

            return true;
        },
    });
    useLayoutEffect(() => {
        if (node === null) return undefined;

        /** Tells the height its words need now. */
        const tell = (): void => {
            onMeasure(id, neededHeight(node));
        };
        tell();
        const sizes = new ResizeObserver(tell);
        for (const part of node.children) sizes.observe(part);

        return () => {
            sizes.disconnect();
            onMeasure(id, undefined);
        };
    }, [id, node, onMeasure]);
    const latestLeave = useRef(onLeave);
    useLayoutEffect(() => {
        latestLeave.current = onLeave;
    });
    useLayoutEffect(() => {
        const node = card.current as HTMLElement;
        if (!leaving) {
            // A change brings back one that was dragged away.
            node.style.translate = "";
            return;
        }

        const fades = node.getAnimations();
        void Promise.allSettled(fades.map(({ finished }) => finished)).then(
            () => {
                const isGone = queue
                    .list()
                    .some((one) => one.id === id && one.leaving);
                if (!isGone) return;

                latestLeave.current(node);
                queue.remove(id);
            },
        );
    }, [id, leaving, queue]);
    /** Closes the message. */
    const close = (): void => {
        queue.close(id);
    };

    return (
        <Toast
            ref={(element) => {
                card.current = element;
                setNode(element);
            }}
            status={status}
            leaving={leaving}
            onClose={close}
            data-behind={place.behind || undefined}
            data-hidden={place.hidden || undefined}
            className={className}
            onTouchStart={({ currentTarget }) => {
                // The box of the messages is what scrolls, once it is a list.
                const list = currentTarget.parentElement as HTMLElement;
                setScrolls(open && list.scrollHeight > list.clientHeight + 1);
            }}
            style={
                {
                    "--offset": `${String(place.offset)}px`,
                    "--scale": place.scale,
                    "--height":
                        place.height === undefined
                            ? "auto"
                            : `${String(place.height)}px`,
                } as CSSProperties
            }
            // The Toaster is there first and says what comes into it. A status of
            // its own would be read twice.
            {...(status === "danger" || status === "warn"
                ? {}
                : { role: undefined })}
        >
            <ToastIcon />
            <ToastContent>
                <ToastTitle>{title}</ToastTitle>
                {isDrawn(description) && (
                    <ToastDescription>{description}</ToastDescription>
                )}
                {action !== undefined && (
                    <ToastAction
                        onClick={() => {
                            action.onClick();
                        }}
                    >
                        {action.label}
                    </ToastAction>
                )}
            </ToastContent>
            <ToastClose
                {...(closeLabel === undefined
                    ? {}
                    : { "aria-label": closeLabel })}
            />
        </Toast>
    );
}
