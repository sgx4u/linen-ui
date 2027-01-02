/**
 * The Parts of the styled Tooltip: a control and a few words about it.
 */

import {
    createContext,
    useContext,
    useEffect,
    useId,
    useLayoutEffect,
    useRef,
    useState,
    type ComponentPropsWithRef,
    type HTMLAttributes,
    type ReactElement,
    type Ref,
} from "react";
import { cn } from "linen-ui";
import type { LayerPositionType } from "linen-ui";
import {
    tooltipClassName,
    tooltipProps,
    tooltipRootClassName,
    type TooltipSizeType,
    type TooltipVariantType,
} from "../core/tooltip-definition.js";
import { holdsVisibleFocus, Slot, useHover, usePopup } from "linen-ui/react";

/** The Props of a `Tooltip`, and every other one of a `span`. */
export type TooltipPropsType = ComponentPropsWithRef<"span"> & {
    /**
     * How long the pointer is on the control before the words show, in
     * milliseconds.
     * @defaultValue `300`
     */
    readonly openDelay?: number | undefined;
};

/**
 * The Props of a `TooltipTrigger`, which its child gets. Its children are the
 * control: one element, such as a Button.
 */
export type TooltipTriggerPropsType = HTMLAttributes<HTMLElement> & {
    /** Receives the control. */
    readonly ref?: Ref<HTMLElement> | undefined;
};

/**
 * The Props of a `TooltipContent`, and every other one of a `span` except `id`,
 * `role` and `popover`. Its children are the words.
 */
export type TooltipContentPropsType = Pick<LayerPositionType, "align"> &
    Omit<ComponentPropsWithRef<"span">, "id" | "role" | "popover"> & {
        /**
         * The side of the control to be on. `start` is the left, and the right in
         * a page that reads right to left. `end` is the other one.
         * @defaultValue `"top"`
         */
        readonly side?: LayerPositionType["side"];
        /**
         * The space between the control and the words, in pixels.
         * @defaultValue `8`
         */
        readonly gap?: number | undefined;
        /**
         * The look: `plain`, or filled with the color of its name.
         * @defaultValue `"plain"`
         */
        readonly variant?: TooltipVariantType | undefined;
        /**
         * The size of the words: `sm`, `md` or `lg`.
         * @defaultValue `"md"`
         */
        readonly size?: TooltipSizeType | undefined;
    };

/** What a Tooltip shares with its Parts. */
type TooltipSharedType = {
    /** Whether the words are shown. */
    readonly open: boolean;
    /** Hides the words at once. */
    readonly hide: () => void;
    /** The control, or `null` before it is drawn. */
    readonly control: Element | null;
    /** The id of the words. */
    readonly id: string;
};

const TooltipContext = createContext<TooltipSharedType | null>(null);

/** Gives the control in a box. A renderer puts it in a `div` of its own. */
function controlOf(box: Element): Element | null {
    const first = box.firstElementChild;

    return first?.hasAttribute("data-ui-node") === true
        ? controlOf(first)
        : first;
}

/** What a screen reader reads the description of. */
const takesDescription = "a[href], button, input, select, textarea, [role], [tabindex]";

/**
 * Gives the element the words describe: `control`, or what it holds when it is
 * only a box, as of a Checkbox with its label.
 */
function describedOf(control: Element): Element {
    return control.matches(takesDescription)
        ? control
        : (control.querySelector(takesDescription) ?? control);
}

/**
 * Holds a control and a few words about it, in a `span` that takes no room. The
 * words show while the pointer or keyboard focus is on it, until neither is.
 * The control has to be the first element inside, so the `TooltipTrigger` comes first.
 *
 * @example
 * <Tooltip>
 *     <TooltipTrigger>
 *         <Button>Save</Button>
 *     </TooltipTrigger>
 *     <TooltipContent>Saves a copy too</TooltipContent>
 * </Tooltip>
 * @see TooltipModule, the whole of it from a few Props.
 * @see HoverCard, for more than a few words.
 */
export function Tooltip({
    openDelay = 300,
    onPointerEnter,
    onPointerLeave,
    onPointerDown,
    onFocus,
    onBlur,
    className,
    ref,
    ...props
}: TooltipPropsType): ReactElement {
    const id = useId();
    const [open, setOpen] = useState(false);
    const box = useRef<HTMLElement>(null);
    const [control, setControl] = useState<Element | null>(null);
    // Read again with each of these, because another control can take its place.
    useLayoutEffect(() => {
        setControl(controlOf(box.current as HTMLElement));
    }, [open, props.children]);
    const { handlers, ask } = useHover({
        onOpenChange: setOpen,
        openDelay,
        closeDelay: 100,
    });
    const touched = useRef(false);
    useEffect(() => {
        if (!open) return undefined;

        const node = box.current as HTMLElement;
        // React gives no `onBlur` when what has the focus is removed.
        const onFocusOut = ({ target }: FocusEvent): void => {
            // It is still on the page while the browser says so.
            queueMicrotask(() => {
                if ((target as Node).isConnected) return;
                // What took its place may have the focus, which `:focus-within`
                // does not say yet.
                const root = node.getRootNode() as Document;
                if (node.contains(root.activeElement)) return;
                if (touched.current || !node.matches(":hover")) ask(false);
            });
        };
        node.addEventListener("focusout", onFocusOut);

        return () => {
            node.removeEventListener("focusout", onFocusOut);
        };
    }, [ask, open]);

    return (
        <TooltipContext
            value={{
                open,
                hide() {
                    ask(false);
                },
                control,
                id,
            }}
        >
            <Slot ref={box}>
                <span
                    data-slot="tooltip"
                    data-state={open ? "open" : "closed"}
                    {...props}
                    ref={ref}
                    className={cn(tooltipRootClassName(), className)}
                    onPointerEnter={(event) => {
                        onPointerEnter?.(event);
                        touched.current = event.pointerType === "touch";
                        handlers.onPointerEnter(event);
                    }}
                    onPointerLeave={(event) => {
                        onPointerLeave?.(event);
                        // Keyboard focus on it keeps it open, as the pointer does.
                        if (!holdsVisibleFocus(event.currentTarget)) {
                            handlers.onPointerLeave(event);
                        }
                    }}
                    onPointerDown={(event) => {
                        onPointerDown?.(event);
                        ask(false);
                    }}
                    onFocus={(event) => {
                        onFocus?.(event);
                        if (event.target.matches(":focus-visible")) ask(true);
                    }}
                    onBlur={(event) => {
                        onBlur?.(event);
                        // After a tap it still matches `:hover`, with no pointer on it.
                        if (
                            touched.current ||
                            !event.currentTarget.matches(":hover")
                        ) {
                            ask(false);
                        }
                    }}
                />
            </Slot>
        </TooltipContext>
    );
}

/**
 * Keeps your own element as the control, and draws nothing of its own. Props
 * given here go to that element.
 *
 * @example
 * <TooltipTrigger>
 *     <Button>Save</Button>
 * </TooltipTrigger>
 * @see {@link Tooltip}
 */
export function TooltipTrigger(props: TooltipTriggerPropsType): ReactElement {
    return <Slot data-slot="tooltip-trigger" {...props} />;
}

/**
 * Renders the words beside the control while they are shown, and makes them
 * describe it. Escape hides them. They are in a `span`, so a Tooltip can be in a
 * paragraph.
 *
 * @throws {Error} When it is not inside a `Tooltip`.
 * @example
 * <TooltipContent side="bottom" variant="dark">
 *     Saves a copy too
 * </TooltipContent>
 * @see {@link Tooltip}
 */
export function TooltipContent({
    variant = tooltipProps.variant.default,
    size = tooltipProps.size.default,
    side = tooltipProps.side.default,
    align,
    gap = 8,
    className,
    ref,
    ...props
}: TooltipContentPropsType): ReactElement | null {
    const tooltip = useContext(TooltipContext);
    if (tooltip === null) {
        throw new Error("TooltipContent must be inside a Tooltip.");
    }

    const { open, hide, control, id } = tooltip;
    const popup = usePopup({
        open,
        anchor: control,
        side,
        align,
        gap,
    });

    useLayoutEffect(() => {
        if (!open || control === null) return undefined;

        const described = describedOf(control);
        // On the element itself, because not every Component passes it on.
        // What describes the control already, such as a help text, stays.
        const describe = (): void => {
            const own = described.getAttribute("aria-describedby");
            if (own?.split(" ").includes(id)) return;

            described.setAttribute(
                "aria-describedby",
                own ? `${own} ${id}` : id,
            );
        };
        describe();
        // React writes over it when the value of the app changes.
        const changes = new MutationObserver(describe);
        changes.observe(described, { attributeFilter: ["aria-describedby"] });

        return () => {
            changes.disconnect();
            const rest = described
                .getAttribute("aria-describedby")
                ?.split(" ")
                .filter((one) => one !== id)
                .join(" ");
            if (rest) described.setAttribute("aria-describedby", rest);
            else described.removeAttribute("aria-describedby");
        };
    }, [control, id, open]);

    useEffect(() => {
        if (!open) return undefined;

        /** Hides the words, wherever focus is, and not the layer around them. */
        const onKeyDown = (event: KeyboardEvent): void => {
            if (event.key !== "Escape") return;

            event.preventDefault();
            event.stopPropagation();
            hide();
        };
        // On the window, so it runs before the layer hears the key.
        window.addEventListener("keydown", onKeyDown, { capture: true });

        return () => {
            window.removeEventListener("keydown", onKeyDown, { capture: true });
        };
    }, [hide, open]);

    if (!popup.mounted) return null;

    return (
        <Slot {...popup.props}>
            <span
                data-slot="tooltip-content"
                {...props}
                ref={ref}
                role="tooltip"
                id={id}
                className={cn(tooltipClassName({ variant, size }), className)}
            />
        </Slot>
    );
}
