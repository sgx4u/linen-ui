/**
 * The Parts of the styled HoverCard: what it is about, and the card beside it.
 */

import {
    createContext,
    useContext,
    useEffect,
    useId,
    useLayoutEffect,
    useState,
    type ComponentPropsWithRef,
    type HTMLAttributes,
    type ReactElement,
    type Ref,
} from "react";
import { cn } from "linen-ui";
import type { LayerPositionType } from "linen-ui";
import {
    hoverCardClassName,
    hoverCardRootClassName,
} from "../core/hover-card-definition.js";
import { popoverClassName } from "../../popover/core/popover-definition.js";
import { tooltipArrowClassName } from "../../tooltip/core/tooltip-definition.js";
import {
    holdsVisibleFocus,
    Slot,
    useHover,
    useOverflow,
    usePopup,
    useValue,
} from "linen-ui/react";

/** The Props of a `HoverCard`, and every other one of a `span`. */
export type HoverCardPropsType = ComponentPropsWithRef<"span"> & {
    /** Whether the card is shown. Giving it controls the HoverCard. */
    readonly open?: boolean | undefined;
    /** Runs with the state the user asks for. */
    readonly onOpenChange?: ((open: boolean) => void) | undefined;
    /**
     * How long the pointer is on it before the card shows, in milliseconds.
     * @defaultValue `200`
     */
    readonly openDelay?: number | undefined;
    /**
     * How long the pointer is away before the card hides, in milliseconds.
     * @defaultValue `200`
     */
    readonly closeDelay?: number | undefined;
};

/**
 * The Props of a `HoverCardTrigger`, which its child gets. Its children are the
 * link or the button the card is about.
 */
export type HoverCardTriggerPropsType = HTMLAttributes<HTMLElement> & {
    /** Receives the link or the button. */
    readonly ref?: Ref<HTMLElement> | undefined;
};

/**
 * The Props of a `HoverCardContent`, and every other one of a `div` except
 * `popover`.
 */
export type HoverCardContentPropsType = Omit<LayerPositionType, "gap"> &
    Omit<ComponentPropsWithRef<"div">, "popover"> & {
        /**
         * The space between the trigger and the card, in pixels.
         * @defaultValue `8`
         */
        readonly gap?: number | undefined;
    };

/** What a HoverCard shares with its Parts. */
type HoverCardSharedType = {
    /** Whether the card is shown. */
    readonly open: boolean;
    /** Hides the card at once. */
    readonly hide: () => void;
    /** The box around the trigger, or `null` before it is drawn. */
    readonly box: HTMLElement | null;
};

const HoverCardContext = createContext<HoverCardSharedType | null>(null);

/**
 * Holds a link and a card with more about it, in a `span`. The card shows while
 * the pointer or keyboard focus is on it, until neither is.
 *
 * @example
 * <HoverCard>
 *     <HoverCardTrigger>
 *         <a href="/ada">@ada</a>
 *     </HoverCardTrigger>
 *     <HoverCardContent>The library for people and AI agents.</HoverCardContent>
 * </HoverCard>
 * @see HoverCardModule, the whole of it from a few Props.
 */
export function HoverCard({
    open: openProp,
    onOpenChange,
    openDelay = 200,
    closeDelay = 200,
    onPointerEnter,
    onPointerLeave,
    onFocus,
    onBlur,
    className,
    ref,
    ...props
}: HoverCardPropsType): ReactElement {
    const [open, setOpen] = useValue({
        value: openProp,
        defaultValue: false,
        onChange: onOpenChange,
    });
    const [box, setBox] = useState<HTMLElement | null>(null);
    const { handlers, ask } = useHover({
        onOpenChange: setOpen,
        openDelay,
        closeDelay,
    });
    useEffect(() => {
        if (!open || box === null) return undefined;

        // React gives no `onBlur` when what has the focus is removed.
        const onFocusOut = ({ target }: FocusEvent): void => {
            // It is still on the page while the browser says so.
            queueMicrotask(() => {
                if ((target as Node).isConnected) return;
                // What took its place may have the focus, which `:focus-within`
                // does not say yet.
                const root = box.getRootNode() as Document;
                if (box.contains(root.activeElement)) return;
                if (!box.matches(":hover")) ask(false);
            });
        };
        box.addEventListener("focusout", onFocusOut);

        return () => {
            box.removeEventListener("focusout", onFocusOut);
        };
    }, [ask, box, open]);

    return (
        <HoverCardContext
            value={{
                open,
                hide() {
                    ask(false);
                },
                box,
            }}
        >
            <Slot ref={setBox}>
                <span
                    data-slot="hover-card"
                    data-state={open ? "open" : "closed"}
                    {...props}
                    ref={ref}
                    className={cn(hoverCardRootClassName(), className)}
                    onPointerEnter={(event) => {
                        onPointerEnter?.(event);
                        handlers.onPointerEnter(event);
                    }}
                    onPointerLeave={(event) => {
                        onPointerLeave?.(event);
                        // Keyboard focus on it keeps it open, as the pointer does.
                        if (!holdsVisibleFocus(event.currentTarget)) {
                            handlers.onPointerLeave(event);
                        }
                    }}
                    onFocus={(event) => {
                        onFocus?.(event);
                        // Focus that comes back from the card does not open it again.
                        if (
                            !event.currentTarget.contains(
                                event.relatedTarget,
                            ) &&
                            event.target.matches(":focus-visible")
                        ) {
                            ask(true);
                        }
                    }}
                    onBlur={(event) => {
                        onBlur?.(event);
                        if (
                            !event.currentTarget.contains(
                                event.relatedTarget,
                            ) &&
                            !event.currentTarget.matches(":hover")
                        ) {
                            ask(false);
                        }
                    }}
                />
            </Slot>
        </HoverCardContext>
    );
}

/**
 * Keeps your own element as what the card is about, and draws nothing of its
 * own. Props given here go to that element.
 *
 * @example
 * <HoverCardTrigger>
 *     <Link href="/ada">@ada</Link>
 * </HoverCardTrigger>
 * @see {@link HoverCardContent}
 */
export function HoverCardTrigger(
    props: HoverCardTriggerPropsType,
): ReactElement {
    return <Slot data-slot="hover-card-trigger" {...props} />;
}

/**
 * Whether a layer is as high as the room there is for it, so that its content may
 * not fit.
 */
function useFull(layer: HTMLElement | null): boolean {
    // Until it is measured, so it is first placed by the height it wants.
    const [full, setFull] = useState(true);
    useLayoutEffect(() => {
        if (layer === null) return undefined;

        const sizes = new ResizeObserver(() => {
            const room = parseFloat(layer.style.getPropertyValue("--room"));
            setFull(layer.offsetHeight > room - 1);
        });
        sizes.observe(layer);

        return () => {
            sizes.disconnect();
            setFull(true);
        };
    }, [layer]);

    return full;
}

/**
 * Renders the card beside the trigger while it is shown, with an arrow that
 * points at it. Escape and a press outside hide it, and focus inside it goes back
 * to the trigger. A card that is higher than the room beside the trigger scrolls,
 * is a tab stop and has no arrow. While it is shown, the trigger names it as its
 * details, so a screen reader can go to it.
 *
 * @throws {Error} When it is not inside a `HoverCard`.
 * @example
 * <HoverCardContent side="right">2.4 MB, changed today.</HoverCardContent>
 * @see {@link HoverCard}
 */
export function HoverCardContent({
    side,
    align,
    gap = 8,
    className,
    id: idProp,
    ref,
    ...props
}: HoverCardContentPropsType): ReactElement | null {
    const card = useContext(HoverCardContext);
    if (card === null) {
        throw new Error("HoverCardContent must be inside a HoverCard.");
    }

    const ownId = useId();
    const id = idProp ?? ownId;
    const { open, box } = card;

    // Before `usePopup`, which would give the focus to the box around the trigger,
    // and a `span` takes none.
    useLayoutEffect(() => {
        let trigger = box?.firstElementChild;
        // A renderer puts it in a `div` of its own.
        while (trigger?.hasAttribute("data-ui-node")) {
            trigger = trigger.firstElementChild;
        }
        if (!open || !trigger) return undefined;

        // On the element itself, because not every Component passes it on.
        trigger.setAttribute("aria-details", id);

        return () => {
            trigger.removeAttribute("aria-details");
            const layer = document.getElementById(id);
            if (layer?.contains(document.activeElement) === true) {
                (trigger as HTMLElement).focus({ preventScroll: true });
            }
        };
    }, [box, id, open]);

    const popup = usePopup({
        side,
        align,
        gap,
        open,
        anchor: box,
        onClose: card.hide,
    });
    const full = useFull(popup.layer);
    const { ref: scrollBox, overflows } = useOverflow();
    if (!popup.mounted) return null;

    return (
        <Slot {...popup.props}>
            <Slot ref={scrollBox}>
                <div
                    data-slot="hover-card-content"
                    // The arrow also sticks out, and it is there only without `full`.
                    tabIndex={full && overflows ? 0 : undefined}
                    {...props}
                    id={id}
                    ref={ref}
                    className={cn(
                        popoverClassName(),
                        hoverCardClassName(),
                        !full && tooltipArrowClassName(),
                        className,
                    )}
                />
            </Slot>
        </Slot>
    );
}
