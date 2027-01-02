/**
 * The Parts of the styled ActionDial: a round button, the list it opens and the
 * actions in it.
 */

import {
    createContext,
    useContext,
    useId,
    useState,
    type ComponentPropsWithRef,
    type CSSProperties,
    type KeyboardEvent,
    type PointerEvent,
    type ReactElement,
    type ReactNode,
} from "react";
import { Plus } from "lucide-react";
import { cn, focusByKey, isRtl } from "linen-ui";
import {
    actionDialClassName,
    actionDialItemClassName,
    actionDialPlusClassName,
    actionDialTriggerClassName,
    actionDialProps,
    type ActionDialDirectionType,
} from "../core/action-dial-definition.js";
import { type FloatingActionButtonPositionType } from "../../floating-action-button/core/floating-action-button-definition.js";
import {
    holdsVisibleFocus,
    isDrawn,
    Slot,
    useHover,
    usePopup,
    useValue,
} from "linen-ui/react";
import { Button, type ButtonPropsType } from "../../button/react/button.js";
import type { OutlineButtonType } from "../../button/react/button-defaults.js";
import {
    FloatingActionButton,
    type FloatingActionButtonPropsType,
} from "../../floating-action-button/react/floating-action-button.js";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "../../tooltip/react/tooltip.js";

/** The Props of an `ActionDial`. */
export type ActionDialPropsType = {
    /** Whether the actions are shown. Giving it controls the ActionDial. */
    readonly open?: boolean | undefined;
    /**
     * Whether the actions start shown.
     * @defaultValue `false`
     */
    readonly defaultOpen?: boolean | undefined;
    /** Runs with the state the user asks for, by a hover too. */
    readonly onOpenChange?: ((open: boolean) => void) | undefined;
    /**
     * Where the actions go from the button.
     * @defaultValue `"up"`
     */
    readonly direction?: ActionDialDirectionType | undefined;
    /**
     * The space between the button and the edges of the window, in pixels.
     * @defaultValue `24`
     */
    readonly offset?: number | undefined;
    /**
     * Whether Escape hides the actions.
     * @defaultValue `true`
     */
    readonly closeOnEscape?: boolean | undefined;
    /**
     * Whether a press outside, or focus that leaves the actions, hides them.
     * @defaultValue `true`
     */
    readonly closeOnClickOutside?: boolean | undefined;
    /**
     * Whether the actions show while the pointer is on the button or on them. A
     * press on the button then keeps them shown. A finger does not hover, so a
     * touch opens it by a press.
     * @defaultValue `true`
     */
    readonly openOnHover?: boolean | undefined;
    /** An `ActionDialTrigger` and an `ActionDialContent`. */
    readonly children?: ReactNode;
};

/**
 * The Props of an `ActionDialTrigger`: those of a FloatingActionButton. Its
 * children are the icon, a plus that turns when there are none.
 */
export type ActionDialTriggerPropsType = Omit<
    FloatingActionButtonPropsType,
    "label" | "aria-label" | "position"
> & {
    /**
     * The edge of the window it stays at.
     * @defaultValue `"bottom-end"`
     */
    readonly position?: FloatingActionButtonPositionType | undefined;
    /** The accessible name of the button. */
    readonly "aria-label": string;
};

/**
 * The Props of an `ActionDialContent`, and every other one of a `ul` except
 * `id` and `popover`. Its children are the actions.
 */
export type ActionDialContentPropsType = Omit<
    ComponentPropsWithRef<"ul">,
    "id" | "popover" | "aria-label"
> & {
    /** The accessible name of the list. */
    readonly "aria-label": string;
};

/** The Props of an `ActionDialItem`: those of a Button. */
export type ActionDialItemPropsType = Omit<
    ButtonPropsType,
    "variant" | "label" | "aria-label"
> &
    OutlineButtonType & {
        /** The accessible name of the action, which a Tooltip shows. */
        readonly label: string;
        /**
         * Whether a press on it hides the actions.
         * @defaultValue `true`
         */
        readonly closeOnSelect?: boolean | undefined;
    };

/** What an ActionDial shares with its Parts. */
type ActionDialSharedType = Required<
    Pick<
        ActionDialPropsType,
        "offset" | "closeOnEscape" | "closeOnClickOutside"
    >
> & {
    /** Whether the actions are shown. */
    readonly open: boolean;
    /** Hides the actions. */
    readonly close: () => void;
    /** Shows the actions, hides them, or keeps those a hover has shown. */
    readonly press: () => void;
    /** What the button and the list do as the pointer comes and goes. */
    readonly hover: {
        /** Shows the actions. */
        readonly onPointerEnter: (event: PointerEvent) => void;
        /** Hides the actions after a moment. */
        readonly onPointerLeave: (event: PointerEvent) => void;
    };
    /** Moves focus between the actions by the arrow keys. */
    readonly onKeyDown: (event: KeyboardEvent) => void;
    /** Where the actions go from the button. */
    readonly direction: ActionDialDirectionType;
    /** The button, or `null` before it is drawn. */
    readonly button: HTMLElement | null;
    /** Keeps the button. */
    readonly setButton: (node: HTMLElement | null) => void;
    /** The id of the list. */
    readonly id: string;
};

const ActionDialContext = createContext<ActionDialSharedType | null>(null);

/** The side of the button each direction is. */
const sides = {
    up: "top",
    down: "bottom",
    left: "left",
    right: "right",
} as const;

/**
 * Gives what the ActionDial around a Part shares.
 *
 * @throws {Error} When `part` is not inside an `ActionDial`.
 */
function useActionDial(part: string): ActionDialSharedType {
    const dial = useContext(ActionDialContext);
    if (dial === null) {
        throw new Error(`${part} must be inside an ActionDial.`);
    }

    return dial;
}

/**
 * Moves focus to another action of the list with this `id` when the event is an
 * arrow along the list, Home or End.
 */
function focusAction(
    event: Pick<
        globalThis.KeyboardEvent,
        "key" | "altKey" | "ctrlKey" | "metaKey" | "preventDefault"
    >,
    id: string,
    direction: ActionDialDirectionType,
): void {
    // A link with no address takes no focus.
    const items = [
        ...document.querySelectorAll<HTMLElement>(
            `#${CSS.escape(id)} [data-slot=action-dial-item]:not(a:not([href], [tabindex]))`,
        ),
    ];
    // The first action is beside the button, so a line that goes against the way
    // of reading shows the last one first.
    const against = items.some(isRtl) ? "right" : "left";
    if (direction === "up" || direction === against) items.reverse();

    focusByKey(event, items, {
        orientation:
            direction === "up" || direction === "down"
                ? "vertical"
                : "horizontal",
    });
}

/**
 * Holds a round button and the actions it opens. It draws no element of its own.
 * The page, and a box around it that scrolls, stay still while the actions are
 * shown, by a hover too. The arrows along the list, Home and End go between the
 * actions, also from the button.
 *
 * @example
 * <ActionDial direction="up">
 *     <ActionDialTrigger aria-label="Create" />
 *     <ActionDialContent aria-label="Create">
 *         <ActionDialItem label="New page" onClick={addPage}>
 *             <File className="size-5" />
 *         </ActionDialItem>
 *     </ActionDialContent>
 * </ActionDial>
 * @see ActionDialModule, the whole of it from a few Props.
 */
export function ActionDial({
    open: openProp,
    defaultOpen = actionDialProps.defaultOpen.default,
    onOpenChange,
    direction = actionDialProps.direction.default,
    offset = actionDialProps.offset.default,
    closeOnEscape = actionDialProps.closeOnEscape.default,
    closeOnClickOutside = actionDialProps.closeOnClickOutside.default,
    openOnHover = actionDialProps.openOnHover.default,
    children,
}: ActionDialPropsType): ReactElement {
    const id = useId();
    const [open, setOpen] = useValue({
        value: openProp,
        defaultValue: defaultOpen,
        onChange: onOpenChange,
    });
    const [button, setButton] = useState<HTMLElement | null>(null);
    /** Whether a hover has shown the actions, and no press since. */
    const [byHover, setByHover] = useState(false);
    const { handlers, ask } = useHover({
        onOpenChange(next) {
            if (!next) setByHover(false);
            setOpen(next);
        },
        openDelay: 0,
        // Time to cross the gap between the button and the actions.
        closeDelay: 300,
    });

    return (
        <ActionDialContext
            value={{
                open,
                close() {
                    ask(false);
                },
                press() {
                    ask(!open || byHover);
                    setByHover(false);
                },
                hover: {
                    onPointerEnter(event) {
                        if (!openOnHover || event.pointerType === "touch") {
                            return;
                        }
                        if (!open) setByHover(true);
                        handlers.onPointerEnter(event);
                    },
                    onPointerLeave(event) {
                        // Keyboard focus on the button or on an action keeps it
                        // open, as a press does.
                        const parts = [button, document.getElementById(id)];
                        if (
                            byHover &&
                            !parts.some(
                                (part) =>
                                    part !== null && holdsVisibleFocus(part),
                            )
                        ) {
                            handlers.onPointerLeave(event);
                        }
                    },
                },
                onKeyDown(event) {
                    if (open && !event.defaultPrevented) {
                        focusAction(event.nativeEvent, id, direction);
                    }
                },
                direction,
                offset,
                closeOnEscape,
                closeOnClickOutside,
                button,
                setButton,
                id,
            }}
        >
            {children}
        </ActionDialContext>
    );
}

/**
 * Renders the round button at an edge of the window that shows and hides the
 * actions. Its own `onClick` runs after that. A press on it keeps the actions a
 * hover has shown.
 *
 * @throws {Error} When it is not inside an `ActionDial`.
 * @example
 * <ActionDialTrigger aria-label="Share" position="bottom-start">
 *     <Share2 className="size-6" />
 * </ActionDialTrigger>
 * @see {@link ActionDialContent}
 */
export function ActionDialTrigger({
    position = actionDialProps.position.default,
    rootProps,
    children,
    onClick,
    onKeyDown,
    ...props
}: ActionDialTriggerPropsType): ReactElement {
    const dial = useActionDial("ActionDialTrigger");
    const { open, press, hover, offset, setButton, id } = dial;

    return (
        // Joins the ref of the caller with the one the list is placed by.
        <Slot ref={setButton}>
            <FloatingActionButton
                data-slot="action-dial-trigger"
                {...props}
                position={position}
                rootProps={{
                    ...rootProps,
                    className: cn(
                        actionDialTriggerClassName(position),
                        rootProps?.className,
                    ),
                    style: {
                        "--action-dial-offset": `${String(offset)}px`,
                        ...rootProps?.style,
                    } as CSSProperties,
                    onPointerEnter(event) {
                        rootProps?.onPointerEnter?.(event);
                        if (props.disabled !== true) {
                            hover.onPointerEnter(event);
                        }
                    },
                    onPointerLeave(event) {
                        rootProps?.onPointerLeave?.(event);
                        hover.onPointerLeave(event);
                    },
                }}
                aria-expanded={open}
                aria-controls={open ? id : undefined}
                onKeyDown={(event) => {
                    onKeyDown?.(event);
                    dial.onKeyDown(event);
                }}
                onClick={(event) => {
                    press();

                    return onClick?.(event);
                }}
            >
                {isDrawn(children) ? (
                    children
                ) : (
                    <Plus
                        className={actionDialPlusClassName(open)}
                        aria-hidden="true"
                    />
                )}
            </FloatingActionButton>
        </Slot>
    );
}

/**
 * Renders the list of actions beside the button while it is open. Escape and a
 * press outside close it, unless the ActionDial says otherwise.
 *
 * @throws {Error} When it is not inside an `ActionDial`.
 * @example
 * <ActionDialContent aria-label="Create">
 *     <ActionDialItem label="New page">P</ActionDialItem>
 * </ActionDialContent>
 * @see {@link ActionDialItem}
 */
export function ActionDialContent({
    className,
    ref,
    onPointerEnter,
    onPointerLeave,
    onKeyDown,
    ...props
}: ActionDialContentPropsType): ReactElement | null {
    const dial = useActionDial("ActionDialContent");
    const {
        open,
        close,
        hover,
        direction,
        closeOnEscape,
        closeOnClickOutside,
        button,
        id,
    } = dial;
    const popup = usePopup({
        open,
        anchor: button,
        side: sides[direction],
        gap: 12,
        closeOnEscape,
        closeOnClickOutside,
        locksScroll: true,
        onClose: close,
    });
    if (!popup.mounted) return null;

    return (
        <Slot {...popup.props}>
            <ul
                data-slot="action-dial-content"
                {...props}
                ref={ref}
                id={id}
                className={cn(actionDialClassName(direction), className)}
                onKeyDown={(event) => {
                    onKeyDown?.(event);
                    dial.onKeyDown(event);
                }}
                onPointerEnter={(event) => {
                    onPointerEnter?.(event);
                    hover.onPointerEnter(event);
                }}
                onPointerLeave={(event) => {
                    onPointerLeave?.(event);
                    hover.onPointerLeave(event);
                }}
            />
        </Slot>
    );
}

/**
 * Renders one action, a round Button with a Tooltip in an `li`. Pressing it
 * closes the dial, unless `closeOnSelect` is `false`, and then its own `onClick`
 * runs.
 *
 * @throws {Error} When it is not inside an `ActionDial`.
 * @example
 * <ActionDialItem label="New page" onClick={addPage}>
 *     <File className="size-5" />
 * </ActionDialItem>
 * @see {@link ActionDialContent}
 */
export function ActionDialItem({
    label,
    variant = "outline",
    closeOnSelect = true,
    onClick,
    className,
    ...props
}: ActionDialItemPropsType): ReactElement {
    const { close, direction } = useActionDial("ActionDialItem");

    return (
        <li data-slot="action-dial-item-wrapper">
            <Tooltip>
                <TooltipTrigger data-slot="action-dial-item">
                    <Button
                        {...props}
                        variant={variant}
                        aria-label={label}
                        className={cn(
                            actionDialItemClassName(variant),
                            className,
                        )}
                        onClick={(event) => {
                            if (closeOnSelect) close();

                            return onClick?.(event);
                        }}
                    />
                </TooltipTrigger>
                <TooltipContent
                    side={
                        direction === "up" || direction === "down"
                            ? "left"
                            : "top"
                    }
                >
                    {label}
                </TooltipContent>
            </Tooltip>
        </li>
    );
}
