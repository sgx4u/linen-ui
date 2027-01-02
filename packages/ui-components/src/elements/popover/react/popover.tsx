/**
 * The Parts of the styled Popover: a button and the small layer it opens.
 */

import {
    createContext,
    useContext,
    useId,
    useState,
    type ComponentPropsWithRef,
    type ReactElement,
    type ReactNode,
} from "react";
import { cn, focusFirst, focusStopByKey } from "linen-ui";
import type { LayerPositionType } from "linen-ui";
import {
    popoverClassName,
    popoverPartClassName,
    popoverProps,
    type PopoverBorderType,
    type PopoverShadowType,
} from "../core/popover-definition.js";
import { X } from "lucide-react";
import { isDrawn, Slot, usePopup, useValue } from "linen-ui/react";
import { Button, type ButtonPropsType } from "../../button/react/button.js";
import type { GhostButtonType } from "../../button/react/button-defaults.js";
import { nameFor } from "../../button/react/name-for.js";

/** The Props of a `Popover`. */
export type PopoverPropsType = {
    /** Whether the layer is shown. Giving it controls the Popover. */
    readonly open?: boolean | undefined;
    /**
     * Whether the layer starts shown.
     * @defaultValue `false`
     */
    readonly defaultOpen?: boolean | undefined;
    /** Runs with the state the user asks for. */
    readonly onOpenChange?: ((open: boolean) => void) | undefined;
    /** A `PopoverTrigger` and a `PopoverContent`. */
    readonly children?: ReactNode;
};

/** The Props of `PopoverTrigger`: those of a Button. */
export type PopoverTriggerPropsType = ButtonPropsType;

/**
 * The Props of `PopoverContent`, and every other one of a `div` except `id`,
 * `role` and `popover`.
 */
export type PopoverContentPropsType = LayerPositionType &
    Omit<ComponentPropsWithRef<"div">, "id" | "role" | "popover"> & {
        /**
         * The shadow under it: `none`, `sm`, `md` or `lg`.
         * @defaultValue `"lg"`
         */
        readonly shadow?: PopoverShadowType | undefined;
        /**
         * The border around it: `none`, `single` or `double`.
         * @defaultValue `"single"`
         */
        readonly border?: PopoverBorderType | undefined;
        /**
         * The element it opens beside, such as the field its trigger is in.
         * @defaultValue the trigger
         */
        readonly anchor?: Element | null | undefined;
    };

/** The Props of `PopoverTitle`: those of an `h2`, except `id`. */
export type PopoverTitlePropsType = Omit<ComponentPropsWithRef<"h2">, "id">;

/** The Props of `PopoverDescription`: those of a `p`. */
export type PopoverDescriptionPropsType = ComponentPropsWithRef<"p">;

/** The Props of `PopoverClose`: those of a Button. */
export type PopoverClosePropsType = Omit<ButtonPropsType, "variant"> &
    GhostButtonType;

/** What a Popover shares with its Parts. */
type PopoverSharedType = {
    /** Whether the layer is shown. */
    readonly open: boolean;
    /** Asks to show or hide the layer. */
    readonly setOpen: (open: boolean) => void;
    /** The button, or `null` before it is drawn. */
    readonly trigger: HTMLElement | null;
    /** Keeps the button. */
    readonly setTrigger: (node: HTMLElement | null) => void;
    /** The id of the layer; that of its title ends in `-title`. */
    readonly id: string;
};

const PopoverContext = createContext<PopoverSharedType | null>(null);

/**
 * Gives what the Popover around a Part shares.
 *
 * @throws {Error} When `part` is not inside a `Popover`.
 */
function usePopover(part: string): PopoverSharedType {
    const popover = useContext(PopoverContext);
    if (popover === null) throw new Error(`${part} must be inside a Popover.`);

    return popover;
}

/**
 * Holds a button and the small layer it opens. It draws no element of its own.
 *
 * The page, and a box around the button that scrolls, stay still while the layer
 * is shown. Escape, a press outside and focus that leaves the layer close it.
 *
 * @example
 * <Popover>
 *     <PopoverTrigger variant="outline">Filters</PopoverTrigger>
 *     <PopoverContent>
 *         <PopoverTitle>Filters</PopoverTitle>
 *         <PopoverDescription>What the list shows.</PopoverDescription>
 *         <Checkbox label="In stock" />
 *         <PopoverClose size="sm">Done</PopoverClose>
 *     </PopoverContent>
 * </Popover>
 * @see PopoverModule, the whole of it from a few Props.
 * @see DialogModule, a layer that blocks the page.
 */
export function Popover({
    open: openProp,
    defaultOpen = popoverProps.defaultOpen.default,
    onOpenChange,
    children,
}: PopoverPropsType): ReactElement {
    const [open, setOpen] = useValue({
        value: openProp,
        defaultValue: defaultOpen,
        onChange: onOpenChange,
    });
    const [trigger, setTrigger] = useState<HTMLElement | null>(null);
    const id = useId();

    return (
        <PopoverContext value={{ open, setOpen, trigger, setTrigger, id }}>
            {children}
        </PopoverContext>
    );
}

/**
 * Renders the Button that shows and hides the layer. Its own `onClick` runs
 * after that.
 *
 * @throws {Error} When it is not inside a `Popover`.
 * @example
 * <PopoverTrigger variant="outline">Filters</PopoverTrigger>
 * @see {@link PopoverContent}
 */
export function PopoverTrigger(props: PopoverTriggerPropsType): ReactElement {
    const { open, setOpen, setTrigger, id } = usePopover("PopoverTrigger");

    return (
        // Joins the ref of the caller with the one the layer is placed by.
        <Slot ref={setTrigger}>
            <Button
                data-slot="popover-trigger"
                {...props}
                aria-haspopup="dialog"
                aria-expanded={open}
                aria-controls={open ? id : undefined}
                onClick={(event) => {
                    setOpen(!open);

                    return props.onClick?.(event);
                }}
            />
        </Slot>
    );
}

/**
 * Renders the layer beside the trigger while the Popover is open, and moves
 * focus to the first control in it. The up and down arrows, Home and End go
 * between its buttons, links and other controls; in a field they keep their use.
 *
 * What it holds is gone while it is closed, so a value typed or chosen inside is
 * kept only when the app holds it. A Dialog keeps its content.
 *
 * It is at least `10rem` wide, so short words have space after them; a class such
 * as `min-w-0` changes that.
 *
 * It is a `dialog` named by the `PopoverTitle` inside it, or by `aria-label`, so
 * it needs one of the two.
 *
 * @throws {Error} When it is not inside a `Popover`.
 * @example
 * <PopoverContent side="right" align="start" aria-label="Filters">
 *     <Checkbox label="In stock" />
 * </PopoverContent>
 * @see {@link Popover}
 */
export function PopoverContent({
    "aria-label": label,
    "aria-labelledby": labelledBy,
    shadow = popoverProps.shadow.default,
    border = popoverProps.border.default,
    anchor,
    side,
    align,
    gap,
    className,
    onKeyDown,
    ref,
    ...props
}: PopoverContentPropsType): ReactElement | null {
    const { open, setOpen, trigger, id } = usePopover("PopoverContent");
    const popup = usePopup({
        side,
        align,
        gap,
        open,
        anchor: anchor ?? trigger,
        opener: trigger,
        onClose() {
            setOpen(false);
        },
        locksScroll: true,
        onShow: focusFirst,
    });
    if (!popup.mounted) return null;

    return (
        <Slot {...popup.props}>
            <div
                data-slot="popover-content"
                tabIndex={-1}
                {...props}
                ref={ref}
                role="dialog"
                id={id}
                aria-label={label}
                aria-labelledby={
                    labelledBy ??
                    (label === undefined ? `${id}-title` : undefined)
                }
                className={cn(popoverClassName({ shadow, border }), className)}
                onKeyDown={(event) => {
                    onKeyDown?.(event);
                    focusStopByKey(event.nativeEvent, event.currentTarget);
                }}
            />
        </Slot>
    );
}

/**
 * Renders the `h2` heading that names the layer.
 *
 * @throws {Error} When it is not inside a `Popover`.
 * @example
 * <PopoverTitle>Filters</PopoverTitle>
 * @see {@link PopoverContent}
 */
export function PopoverTitle({
    className,
    ...props
}: PopoverTitlePropsType): ReactElement {
    const { id } = usePopover("PopoverTitle");

    return (
        <h2
            data-slot="popover-title"
            {...props}
            id={`${id}-title`}
            className={cn(popoverPartClassName("title"), className)}
        />
    );
}

/**
 * Renders a line about the layer, under its title.
 *
 * @example
 * <PopoverDescription>The size of the picture.</PopoverDescription>
 * @see {@link PopoverContent}
 */
export function PopoverDescription({
    className,
    ...props
}: PopoverDescriptionPropsType): ReactElement {
    return (
        <p
            data-slot="popover-description"
            {...props}
            className={cn(popoverPartClassName("description"), className)}
        />
    );
}

/**
 * Renders a Button that closes the layer. With nothing to show, as with children
 * that draw nothing, it shows an X. Words of its own name it, and an icon alone is
 * named Close. Its own `onClick` runs after that.
 *
 * @throws {Error} When it is not inside a `Popover`.
 * @example
 * <PopoverClose size="sm">Done</PopoverClose>
 * @see {@link Popover}
 */
export function PopoverClose(props: PopoverClosePropsType): ReactElement {
    const { setOpen } = usePopover("PopoverClose");
    const words = isDrawn(props.children) ? props.children : props.label;
    const isCross = !isDrawn(words);

    return (
        <Button
            data-slot="popover-close"
            variant="ghost"
            {...props}
            aria-label={
                props["aria-label"] ?? nameFor(words, "Close", props.label)
            }
            onClick={(event) => {
                setOpen(false);

                return props.onClick?.(event);
            }}
        >
            {isCross ? <X className="size-4" aria-hidden="true" /> : words}
        </Button>
    );
}
