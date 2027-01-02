/** The styled FloatingWindow and its Parts. */

import {
    createContext,
    useContext,
    useId,
    useLayoutEffect,
    useRef,
    useState,
    type ComponentPropsWithRef,
    type KeyboardEvent,
    type PointerEvent,
    type ReactElement,
    type ReactNode,
    type RefObject,
} from "react";
import { Maximize2, Minimize2, Minus, Square, X } from "lucide-react";
import { cn, isComposingKey, isRtl, keepsDrag } from "linen-ui";
import {
    focusedElement,
    isDrawn,
    Slot,
    useOverflow,
    usePointerFocus,
    useValue,
} from "linen-ui/react";
import { Button, type ButtonPropsType } from "../../button/react/button.js";
import type {
    GhostButtonType,
    IconOrWordsButtonType,
} from "../../button/react/button-defaults.js";
import { nameFor } from "../../button/react/name-for.js";
import { Portal } from "../../portal/react/portal.js";
import {
    floatingWindowClassName,
    floatingWindowHandleClassName,
    floatingWindowHandles,
    floatingWindowPartClassName,
    floatingWindowProps,
    type FloatingWindowHandleType,
} from "../core/floating-window-definition.js";
import {
    fitRect,
    resizeRect,
    startingPlace,
    windowMargin,
    type WindowEdgesType,
    type WindowRectType,
    type WindowSizeType,
} from "../core/geometry.js";
import { followPointer } from "../core/drag.js";

/** The Props of a `FloatingWindow`. */
export type FloatingWindowPropsType = {
    /** Whether the window is open. Giving it controls the window. */
    readonly open?: boolean | undefined;
    /**
     * Whether a window that is not controlled starts open.
     * @defaultValue `false`
     */
    readonly defaultOpen?: boolean | undefined;
    /** Runs with the state the user asks for. */
    readonly onOpenChange?: ((open: boolean) => void) | undefined;
    /**
     * Where it starts, in pixels from the start and the top of the window of the
     * browser, or of `section`. Left out, a narrow one, such as a phone, has it at
     * the bottom, so the header of the page stays free.
     * @defaultValue `{ x: 24, y: 24 }`
     */
    readonly defaultPosition?:
        | {
              /** From the start. */
              readonly x: number;
              /** From the top. */
              readonly y: number;
          }
        | undefined;
    /**
     * How large it starts, in pixels.
     * @defaultValue `{ width: 384, height: 288 }`
     */
    readonly defaultSize?: WindowSizeType | undefined;
    /**
     * The least width, in pixels, also of `defaultSize`. Less room wins.
     * @defaultValue `240`
     */
    readonly minWidth?: number | undefined;
    /**
     * The least height, in pixels, also of `defaultSize`. Less room wins.
     * @defaultValue `160`
     */
    readonly minHeight?: number | undefined;
    /**
     * Whether its size can be changed, at its edges and corners and by Shift
     * with the arrows.
     * @defaultValue `true`
     */
    readonly resizable?: boolean | undefined;
    /**
     * Whether it starts as its header alone.
     * @defaultValue `false`
     */
    readonly defaultMinimized?: boolean | undefined;
    /**
     * The part of the page it stays inside, in place of the window of the
     * browser. It is drawn in it, and it gets `position: relative` when it has no
     * position. With `null`, such as before a ref has it, nothing is drawn.
     */
    readonly section?: HTMLElement | null | undefined;
    /** The Parts: a `FloatingWindowTrigger` and a `FloatingWindowContent`. */
    readonly children?: ReactNode;
};

/** The Props of a `FloatingWindowTrigger`: those of a Button. */
export type FloatingWindowTriggerPropsType = ButtonPropsType;

/** The Props of a `FloatingWindowContent`, and every other one of a `div`. */
export type FloatingWindowContentPropsType = Omit<
    ComponentPropsWithRef<"div">,
    "role" | "id"
>;

/** The Props of a `FloatingWindowHeader`, and every other one of a `div`. */
export type FloatingWindowHeaderPropsType = Omit<
    ComponentPropsWithRef<"div">,
    "role"
> & {
    /**
     * The name of the grip, which says what the keys do. Without `resizable`
     * it leaves out the part about the size.
     * @defaultValue `"Move with the arrow keys, resize with Shift"`
     */
    readonly label?: string | undefined;
};

/** The Props of a `FloatingWindowTitle`: those of an `h2`, except `id`. */
export type FloatingWindowTitlePropsType = Omit<
    ComponentPropsWithRef<"h2">,
    "id"
>;

/** The Props of a `FloatingWindowBody`: those of a `div`. */
export type FloatingWindowBodyPropsType = ComponentPropsWithRef<"div">;

/**
 * The Props of a `FloatingWindowMinimize` or `FloatingWindowMaximize`: those of
 * a Button, whose children take the place of the icon and of `labels`.
 */
export type FloatingWindowTogglePropsType = FloatingWindowClosePropsType & {
    /**
     * The name of the button while the window is not in that state, and then
     * while it is.
     * @defaultValue `["Minimize", "Restore"]`, and `["Maximize", "Restore size"]`
     * for a `FloatingWindowMaximize`
     */
    readonly labels?: readonly [on: string, off: string] | undefined;
};

/** The Props of a `FloatingWindowClose`: those of a Button. */
export type FloatingWindowClosePropsType = Omit<
    ButtonPropsType,
    "variant" | "size"
> &
    GhostButtonType &
    IconOrWordsButtonType;

/** What a FloatingWindow shares with its Parts. */
type FloatingWindowSharedType = {
    /** Whether the window is open. */
    readonly open: boolean;
    /** Opens or closes it. */
    readonly setOpen: (open: boolean) => void;
    /** Whether only the header shows. */
    readonly minimized: boolean;
    /** Sets `minimized`. */
    readonly setMinimized: (minimized: boolean) => void;
    /** Whether it fills its bounds. */
    readonly maximized: boolean;
    /** Sets `maximized`. */
    readonly setMaximized: (maximized: boolean) => void;
    /** Whether its size can be changed. */
    readonly resizable: boolean;
    /** The place and size the user asked for. */
    readonly rect: WindowRectType;
    /** Keeps a place and size. */
    readonly setRect: (rect: WindowRectType) => void;
    /** The least size. */
    readonly minimum: WindowSizeType;
    /** The part of the page it is in. */
    readonly section: HTMLElement | null | undefined;
    /** The id of the window. */
    readonly id: string;
    /** The id of its title. */
    readonly titleId: string;
    /** The trigger, or `null`. */
    readonly opener: HTMLElement | null;
    /** Keeps the trigger. */
    readonly setOpener: (node: HTMLElement | null) => void;
    /** Where the window is drawn now. */
    readonly shown: RefObject<WindowRectType>;
    /**
     * Writes the place of the window on its styles. One that is given is where a
     * drag has it, and counts until `setRect` keeps a place.
     */
    readonly place: (node: HTMLElement, rect?: WindowRectType) => void;
};

const FloatingWindowContext = createContext<FloatingWindowSharedType | null>(
    null,
);

/**
 * Gives what the FloatingWindow around a Part shares.
 *
 * @throws {Error} When `part` is not inside a `FloatingWindow`.
 */
function useFloatingWindow(part: string): FloatingWindowSharedType {
    const shared = useContext(FloatingWindowContext);
    if (shared === null) {
        throw new Error(`${part} must be inside a FloatingWindow.`);
    }

    return shared;
}

/** The size of what a window stays inside. */
function boundsOf(section: HTMLElement | null | undefined): WindowSizeType {
    if (section) {
        return { width: section.clientWidth, height: section.clientHeight };
    }

    return {
        width: document.documentElement.clientWidth,
        height: window.innerHeight,
    };
}

/** Makes a section the place its windows are placed from. */
function holdWindows(section: HTMLElement): void {
    if (getComputedStyle(section).position === "static") {
        section.style.position = "relative";
    }
}

/**
 * Puts a window in front of the others. They are numbered anew, so the numbers
 * stay small and under what is above the windows.
 */
function bringToFront(node: HTMLElement): void {
    const others = [
        ...node.ownerDocument.querySelectorAll<HTMLElement>("[data-slot=floating-window-content]"),
    ]
        .filter((one) => one !== node)
        .sort((a, b) => Number(a.style.zIndex) - Number(b.style.zIndex));
    for (const [index, one] of [...others, node].entries()) {
        one.style.zIndex = String(40 + index);
    }
}

/**
 * Holds a window over the page that leaves the page usable. It draws no element
 * of its own.
 *
 * The window is moved by its header and resized at its edges and corners, or by
 * the arrow keys on the header. It stays inside the window of the browser, or
 * inside `section`, also as that changes size. It is as wide as they allow on a
 * phone. A press brings it in front of the other windows. As it opens, focus goes
 * into it, and as it closes, back to its trigger, or with none to what had focus
 * before. Escape closes it while focus is inside. A window that starts open leaves
 * focus alone.
 *
 * @example
 * <FloatingWindow>
 *     <FloatingWindowTrigger>Notes</FloatingWindowTrigger>
 *     <FloatingWindowContent>
 *         <FloatingWindowHeader>
 *             <FloatingWindowTitle>Notes</FloatingWindowTitle>
 *             <FloatingWindowClose />
 *         </FloatingWindowHeader>
 *         <FloatingWindowBody>Hello</FloatingWindowBody>
 *     </FloatingWindowContent>
 * </FloatingWindow>
 * @see Dialog, which asks for a decision.
 */
export function FloatingWindow({
    open: openProp,
    defaultOpen = floatingWindowProps.defaultOpen.default,
    onOpenChange,
    defaultPosition,
    defaultSize = { width: 384, height: 288 },
    minWidth = floatingWindowProps.minWidth.default,
    minHeight = floatingWindowProps.minHeight.default,
    resizable = floatingWindowProps.resizable.default,
    defaultMinimized = floatingWindowProps.defaultMinimized.default,
    section,
    children,
}: FloatingWindowPropsType): ReactElement {
    const [open, setOpen] = useValue({
        value: openProp,
        defaultValue: defaultOpen,
        onChange: onOpenChange,
    });
    const [minimized, setMinimized] = useState(defaultMinimized);
    const [maximized, setMaximized] = useState(false);
    const [rect, setRect] = useState<WindowRectType>({
        x: 24,
        y: 24,
        ...defaultPosition,
        ...defaultSize,
    });
    /** Whether the app or the user chose the place. */
    const [isPlaced, setIsPlaced] = useState(defaultPosition !== undefined);
    const [opener, setOpener] = useState<HTMLElement | null>(null);
    const shown = useRef(rect);
    /** Where a drag has the window, until it is let go of. */
    const dragged = useRef<WindowRectType>(undefined);
    const id = useId();
    const minimum = { width: minWidth, height: minHeight };
    usePointerFocus();

    /** Writes the place of the window on its styles, also while a drag has it. */
    const place = (node: HTMLElement, wanted?: WindowRectType): void => {
        const bounds = boundsOf(section);
        if (wanted !== undefined) dragged.current = wanted;
        const next =
            dragged.current ??
            (isPlaced ? rect : { ...rect, ...startingPlace(bounds) });
        const whole = {
            x: windowMargin,
            y: windowMargin,
            width: bounds.width,
            height: bounds.height,
        };
        const asked = maximized ? whole : next;
        const fitted = fitRect(asked, bounds, minimum);
        Object.assign(node.style, {
            insetInlineStart: `${String(fitted.x)}px`,
            width: `${String(fitted.width)}px`,
            height: minimized ? "" : `${String(fitted.height)}px`,
        });
        // A window that is only a header can go further down.
        const height = minimized ? node.offsetHeight : fitted.height;
        const { y } = minimized
            ? fitRect({ ...asked, height }, bounds, { ...minimum, height })
            : fitted;
        node.style.top = `${String(y)}px`;
        shown.current = { ...fitted, y };
    };

    return (
        <FloatingWindowContext
            value={{
                open,
                setOpen,
                minimized,
                setMinimized,
                maximized,
                setMaximized,
                resizable,
                rect,
                setRect(next) {
                    dragged.current = undefined;
                    setRect(next);
                    setIsPlaced(true);
                },
                minimum,
                section,
                id,
                titleId: `${id}-title`,
                opener,
                setOpener,
                shown,
                place,
            }}
        >
            {children}
        </FloatingWindowContext>
    );
}

/**
 * Renders the Button that opens the window, or closes it while it is open.
 *
 * @throws {Error} When it is not inside a `FloatingWindow`.
 * @example
 * <FloatingWindowTrigger variant="outline">Notes</FloatingWindowTrigger>
 * @see {@link FloatingWindow}
 */
export function FloatingWindowTrigger({
    onClick,
    ...props
}: FloatingWindowTriggerPropsType): ReactElement {
    const { open, setOpen, id, setOpener } = useFloatingWindow("FloatingWindowTrigger");

    return (
        // Joins the ref of the caller with the one the window goes back to.
        <Slot ref={setOpener}>
            <Button
                data-slot="floating-window-trigger"
                {...props}
                aria-haspopup="dialog"
                aria-expanded={open}
                aria-controls={open ? id : undefined}
                onClick={(event) => {
                    setOpen(!open);

                    return onClick?.(event);
                }}
            />
        </Slot>
    );
}

/**
 * Renders the window, a `dialog` that is not modal. A `FloatingWindowTitle`
 * names it, or give `aria-label` or `aria-labelledby`.
 *
 * @throws {Error} When it is not inside a `FloatingWindow`.
 * @example
 * <FloatingWindowContent aria-label="Preview">
 *     <FloatingWindowHeader><FloatingWindowClose /></FloatingWindowHeader>
 * </FloatingWindowContent>
 * @see {@link FloatingWindow}
 */
export function FloatingWindowContent(
    props: FloatingWindowContentPropsType,
): ReactElement | null {
    const { section } = useFloatingWindow("FloatingWindowContent");
    if (section === null) return null;

    return (
        <Portal {...(section ? { container: section } : {})}>
            <WindowBox {...props} />
        </Portal>
    );
}

/** What opens over the page and closes on Escape by itself, and what opened it. */
const layers = "dialog, [popover], [role=menu], [role=dialog], [role=alertdialog], [aria-haspopup][aria-expanded=true]";

/**
 * Tells whether Escape or a press on an element in a window is for a layer: it is
 * in one, or it opened one. What is in place, such as an Accordion or the list of
 * a Command, is none.
 */
function isOfLayer(element: Element, node: HTMLElement): boolean {
    if (element.closest(layers) !== node) return true;

    // The button of an ActionDial and the field of an AutoComplete have no
    // `aria-haspopup`, and the list of the second is inside its popover.
    const opened = element
        .closest("[aria-expanded=true]")
        ?.getAttribute("aria-controls");

    return document.getElementById(opened ?? "")?.closest("[popover]") != null;
}

/** The element of the window, once there is a place to draw it. */
function WindowBox({
    "aria-label": label,
    "aria-labelledby": labelledBy,
    className,
    children,
    ref,
    onKeyDown,
    onPointerDownCapture,
    onFocusCapture,
    ...props
}: FloatingWindowContentPropsType): ReactElement {
    const shared = useFloatingWindow("FloatingWindowContent");
    const { open, setOpen, section, id, titleId, opener, place } = shared;
    const { resizable, minimized, maximized } = shared;
    const [node, setNode] = useState<HTMLElement | null>(null);
    const wasOpen = useRef(open);
    /** What had focus before the window took it. */
    const cameFrom = useRef<HTMLElement>(null);

    // The bounds change size by themselves, so this follows them.
    useLayoutEffect(() => {
        if (node === null || !open) return undefined;

        if (section) holdWindows(section);
        place(node);
        /** Fits it again. */
        const again = (): void => {
            place(node);
        };
        const sizes = new ResizeObserver(again);
        sizes.observe(section ?? document.documentElement);
        window.addEventListener("resize", again);

        return () => {
            sizes.disconnect();
            window.removeEventListener("resize", again);
        };
    });

    // Focus follows an opening and a closing that happen after it was drawn.
    useLayoutEffect(() => {
        if (node === null || wasOpen.current === open) return;

        wasOpen.current = open;
        if (open) {
            bringToFront(node);
            cameFrom.current = focusedElement();
            node.focus({ preventScroll: true });
        } else if (node.contains(document.activeElement)) {
            (opener ?? cameFrom.current)?.focus();
        }
    }, [node, open, opener]);

    useLayoutEffect(() => {
        if (node !== null) bringToFront(node);
    }, [node]);

    return (
        // Joins the ref of the caller with the one the window is placed by.
        <Slot ref={setNode}>
            <div
                {...props}
                // Last, because the windows find each other by it.
                data-slot="floating-window-content"
                ref={ref}
                id={id}
                role="dialog"
                aria-label={label}
                aria-labelledby={
                    labelledBy ?? (label === undefined ? titleId : undefined)
                }
                tabIndex={-1}
                inert={!open}
                data-state={open ? "open" : "closed"}
                data-section={section ? "" : undefined}
                data-minimized={minimized ? "" : undefined}
                data-maximized={maximized ? "" : undefined}
                className={cn(floatingWindowClassName(), className)}
                onPointerDownCapture={(event) => {
                    onPointerDownCapture?.(event);
                    bringToFront(event.currentTarget);
                }}
                // On the way in, so a window inside this one comes after it.
                onFocusCapture={(event) => {
                    onFocusCapture?.(event);
                    bringToFront(event.currentTarget);
                }}
                onKeyDown={(event) => {
                    onKeyDown?.(event);
                    if (event.key !== "Escape" || event.defaultPrevented)
                        return;
                    if (isComposingKey(event.nativeEvent)) return;
                    // What opens from inside closes by itself, also from a portal.
                    if (
                        isOfLayer(event.target as Element, event.currentTarget)
                    ) {
                        return;
                    }

                    event.preventDefault();
                    setOpen(false);
                }}
            >
                {children}
                {resizable && !minimized && !maximized
                    ? floatingWindowHandles.map((handle) => (
                          <ResizeHandle key={handle} handle={handle} />
                      ))
                    : null}
            </div>
        </Slot>
    );
}

/** The edges a handle moves, `-1` the start or the top. */
function edgesOf(handle: FloatingWindowHandleType): WindowEdgesType {
    return {
        x: handle.includes("start") ? -1 : handle.includes("end") ? 1 : 0,
        y: handle.startsWith("top") ? -1 : handle.startsWith("bottom") ? 1 : 0,
    };
}

/** The window that a grip moves or resizes. */
function windowOf(grip: HTMLElement): HTMLElement {
    return grip.closest("[data-slot=floating-window-content]") as HTMLElement;
}

/**
 * Follows a press that moves or resizes the window: its styles change as the
 * pointer goes, and the state once it is let go of. `change` gives the window
 * for a distance toward the end and down.
 */
function dragWindow(
    event: PointerEvent<HTMLElement>,
    shared: FloatingWindowSharedType,
    change: (from: WindowRectType, dx: number, dy: number) => WindowRectType,
): void {
    const grip = event.currentTarget;
    const node = windowOf(grip);
    const from = shared.shown.current;
    const side = isRtl(node) ? -1 : 1;
    let next: WindowRectType | undefined;
    // No text is selected on the way, and focus still goes to the grip.
    event.preventDefault();
    grip.focus({ preventScroll: true });

    followPointer(
        grip,
        event.nativeEvent,
        (dx, dy) => {
            next = change(from, dx * side, dy);
            shared.place(node, next);
        },
        () => {
            // As drawn, so a window dragged past an edge keeps no more.
            if (next !== undefined) {
                shared.setRect({
                    ...shared.shown.current,
                    height: next.height,
                });
            }
        },
    );
}

/** One edge or corner that resizes the window. A screen reader has the keys. */
function ResizeHandle({
    handle,
}: {
    /** Which one. */
    readonly handle: FloatingWindowHandleType;
}): ReactElement {
    const shared = useFloatingWindow("FloatingWindowContent");

    return (
        <div
            data-slot="floating-window-handle"
            data-handle={handle}
            aria-hidden="true"
            className={floatingWindowHandleClassName(handle)}
            onPointerDown={(event) => {
                if (event.button !== 0) return;

                dragWindow(event, shared, (from, dx, dy) =>
                    resizeRect(
                        from,
                        edgesOf(handle),
                        dx,
                        dy,
                        boundsOf(shared.section),
                        shared.minimum,
                    ),
                );
            }}
        />
    );
}

/**
 * Renders the bar that moves the window. It takes focus, where the arrow keys
 * move the window by 10px, and with Shift resize it.
 *
 * @throws {Error} When it is not inside a `FloatingWindow`.
 * @example
 * <FloatingWindowHeader>
 *     <FloatingWindowTitle>Notes</FloatingWindowTitle>
 *     <FloatingWindowClose />
 * </FloatingWindowHeader>
 * @see {@link FloatingWindowContent}
 */
export function FloatingWindowHeader({
    label,
    className,
    onPointerDown,
    onKeyDown,
    ...props
}: FloatingWindowHeaderPropsType): ReactElement {
    const shared = useFloatingWindow("FloatingWindowHeader");
    const { maximized, minimized, resizable, section, minimum, setRect } =
        shared;

    /** Moves or resizes by 10px for an arrow key on the header itself. */
    const onArrow = (event: KeyboardEvent<HTMLElement>): void => {
        if (event.target !== event.currentTarget || maximized) return;
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        const side = isRtl(event.currentTarget) ? -1 : 1;
        const steps: Record<string, readonly [number, number]> = {
            ArrowLeft: [-10 * side, 0],
            ArrowRight: [10 * side, 0],
            ArrowUp: [0, -10],
            ArrowDown: [0, 10],
        };
        const step = steps[event.key];
        if (step === undefined) return;

        event.preventDefault();
        const [dx, dy] = step;
        const from = shared.shown.current;
        const bounds = boundsOf(section);
        if (event.shiftKey) {
            if (!resizable || minimized) return;

            setRect(resizeRect(from, { x: 1, y: 1 }, dx, dy, bounds, minimum));
            return;
        }
        const moved = fitRect(
            { ...from, x: from.x + dx, y: from.y + dy },
            bounds,
            minimum,
        );
        setRect({
            ...moved,
            y: minimized ? from.y + dy : moved.y,
            height: shared.rect.height,
        });
    };

    return (
        <div
            data-slot="floating-window-header"
            {...props}
            role="group"
            aria-label={
                label ??
                (resizable
                    ? "Move with the arrow keys, resize with Shift"
                    : "Move with the arrow keys")
            }
            tabIndex={0}
            data-fixed={maximized ? "" : undefined}
            className={cn(floatingWindowPartClassName("header"), className)}
            onPointerDown={(event) => {
                onPointerDown?.(event);
                if (event.defaultPrevented || event.button !== 0 || maximized) {
                    return;
                }
                // A control in the header keeps its own press, and so does what
                // opens from it, whose press gets here from a portal too.
                const target = event.target as Element;
                if (
                    keepsDrag(target) ||
                    target.closest("button, a, label, summary, [role=listbox]") ||
                    isOfLayer(target, windowOf(event.currentTarget))
                ) {
                    return;
                }

                dragWindow(event, shared, (from, dx, dy) => ({
                    ...from,
                    x: from.x + dx,
                    y: from.y + dy,
                    height: shared.rect.height,
                }));
            }}
            onKeyDown={(event) => {
                onKeyDown?.(event);
                if (!event.defaultPrevented) onArrow(event);
            }}
        />
    );
}

/**
 * Renders the `h2` heading that names the window.
 *
 * @throws {Error} When it is not inside a `FloatingWindow`.
 * @example
 * <FloatingWindowTitle>Theme notes</FloatingWindowTitle>
 * @see {@link FloatingWindowHeader}
 */
export function FloatingWindowTitle({
    className,
    ...props
}: FloatingWindowTitlePropsType): ReactElement {
    const { titleId } = useFloatingWindow("FloatingWindowTitle");

    return (
        <h2
            data-slot="floating-window-title"
            {...props}
            id={titleId}
            className={cn(floatingWindowPartClassName("title"), className)}
        />
    );
}

/**
 * Renders what the window holds, which scrolls when it does not fit. A
 * minimized window hides it.
 *
 * @throws {Error} When it is not inside a `FloatingWindow`.
 * @example
 * <FloatingWindowBody>Hello</FloatingWindowBody>
 * @see {@link FloatingWindowContent}
 */
export function FloatingWindowBody({
    className,
    ...props
}: FloatingWindowBodyPropsType): ReactElement {
    const { minimized } = useFloatingWindow("FloatingWindowBody");
    const { ref: box, overflows } = useOverflow();

    return (
        <Slot ref={box}>
            <div
                data-slot="floating-window-body"
                tabIndex={overflows ? 0 : undefined}
                {...props}
                hidden={minimized}
                className={cn(
                    floatingWindowPartClassName("body"),
                    className,
                    minimized && "hidden",
                )}
            />
        </Slot>
    );
}

/**
 * A button of the header, which keeps the handles under it. Its children, or its
 * `label`, take the place of the icon, and words in them that of its name.
 */
function HeaderButton({
    iconName,
    icon,
    className,
    variant = "ghost",
    label,
    children = label,
    ...props
}: ButtonPropsType & {
    /** The accessible name of the icon. */
    readonly iconName: string;
    /** What it shows without children. */
    readonly icon: ReactElement;
}): ReactElement {
    const hasOwn = isDrawn(children);

    return (
        <Button
            {...props}
            aria-label={
                props["aria-label"] ?? nameFor(children, iconName, label)
            }
            variant={variant}
            size={props.size ?? (hasOwn ? "sm" : "icon-sm")}
            className={cn(floatingWindowPartClassName("button"), className)}
        >
            {hasOwn ? children : icon}
        </Button>
    );
}

/**
 * Renders a Button that shows only the header, and then the whole window again.
 * It is an icon named by `labels`, unless you give `children`, whose words then
 * name it.
 *
 * @throws {Error} When it is not inside a `FloatingWindow`.
 * @example
 * <FloatingWindowMinimize />
 * @see {@link FloatingWindowMaximize}
 */
export function FloatingWindowMinimize({
    labels = ["Minimize", "Restore"],
    onClick,
    ...props
}: FloatingWindowTogglePropsType): ReactElement {
    const { minimized, setMinimized } = useFloatingWindow("FloatingWindowMinimize");

    return (
        <HeaderButton
            data-slot="floating-window-minimize"
            {...props}
            iconName={labels[minimized ? 1 : 0]}
            icon={
                minimized ? (
                    <Square aria-hidden="true" />
                ) : (
                    <Minus aria-hidden="true" />
                )
            }
            onClick={(event) => {
                setMinimized(!minimized);

                return onClick?.(event);
            }}
        />
    );
}

/**
 * Renders a Button that fills the bounds with the window, and then puts it back.
 * It is an icon named by `labels`, unless you give `children`, whose words then
 * name it.
 *
 * @throws {Error} When it is not inside a `FloatingWindow`.
 * @example
 * <FloatingWindowMaximize />
 * @see {@link FloatingWindowMinimize}
 */
export function FloatingWindowMaximize({
    labels = ["Maximize", "Restore size"],
    onClick,
    ...props
}: FloatingWindowTogglePropsType): ReactElement {
    const { maximized, setMaximized, setMinimized } = useFloatingWindow("FloatingWindowMaximize");

    return (
        <HeaderButton
            data-slot="floating-window-maximize"
            {...props}
            iconName={labels[maximized ? 1 : 0]}
            icon={
                maximized ? (
                    <Minimize2 aria-hidden="true" />
                ) : (
                    <Maximize2 aria-hidden="true" />
                )
            }
            onClick={(event) => {
                setMaximized(!maximized);
                setMinimized(false);

                return onClick?.(event);
            }}
        />
    );
}

/**
 * Renders a Button that closes the window. It is an X named Close, unless you
 * give `children`, whose words then name it.
 *
 * @throws {Error} When it is not inside a `FloatingWindow`.
 * @example
 * <FloatingWindowClose />
 * @see {@link FloatingWindow}
 */
export function FloatingWindowClose({
    onClick,
    ...props
}: FloatingWindowClosePropsType): ReactElement {
    const { setOpen } = useFloatingWindow("FloatingWindowClose");

    return (
        <HeaderButton
            data-slot="floating-window-close"
            {...props}
            iconName="Close"
            icon={<X aria-hidden="true" />}
            onClick={(event) => {
                setOpen(false);

                return onClick?.(event);
            }}
        />
    );
}
