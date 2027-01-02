/**
 * What a menu holds beside its items: the words above a group, the line
 * between groups, and a menu inside the menu.
 */

import {
    createContext,
    useContext,
    useId,
    useRef,
    useState,
    type ComponentPropsWithRef,
    type KeyboardEvent,
    type PointerEvent,
    type ReactElement,
    type ReactNode,
} from "react";
import { ChevronRight } from "lucide-react";
import { cn, isRtl } from "linen-ui";
import {
    menuBridgeClassName,
    menuLabelClassName,
    menuSeparatorClassName,
} from "../core/dropdown-menu-definition.js";
import {
    menuItemClassName,
    menuShortcutClassName,
} from "../core/dropdown-menu-item-definition.js";
import { Slot, useHover } from "linen-ui/react";
import { focusMenu, MenuLayer, useMenu } from "./menu-layer.js";

/** The Props of a `DropdownMenuGroup`: those of a `div`. */
export type DropdownMenuGroupPropsType = Omit<
    ComponentPropsWithRef<"div">,
    "role"
>;

/** The Props of a `DropdownMenuLabel`: those of a `div`. */
export type DropdownMenuLabelPropsType = ComponentPropsWithRef<"div">;

/** The Props of a `DropdownMenuSeparator`: those of a `div`, except `role`. */
export type DropdownMenuSeparatorPropsType = Omit<
    ComponentPropsWithRef<"div">,
    "role"
>;

/** The Props of a `DropdownMenuShortcut`: those of a `span`. */
export type DropdownMenuShortcutPropsType = ComponentPropsWithRef<"span">;

/**
 * The Props of a `DropdownMenuSub`, and every other one of the `button` that
 * opens the menu, except those the menu sets.
 */
export type DropdownMenuSubPropsType = Omit<
    ComponentPropsWithRef<"button">,
    | "type"
    | "role"
    | "id"
    | "tabIndex"
    | "disabled"
    | "aria-haspopup"
    | "aria-expanded"
    | "aria-controls"
> & {
    /** What the item that opens the menu shows. */
    readonly label: ReactNode;
    /**
     * Whether the menu cannot be opened.
     * @defaultValue `false`
     */
    readonly disabled?: boolean | undefined;
    /** The items of the menu inside. */
    readonly children?: ReactNode;
};

/**
 * From an item to the menu it opens: the padding and the border of the menu
 * around the item, and 4 pixels between the two menus.
 */
const subGap = 9;

/** The id of the label of the group around, which names it. */
const GroupLabelContext = createContext<string | undefined>(undefined);

/**
 * Holds items that belong together. Its `DropdownMenuLabel` names the group for a
 * screen reader. For a group with none, give an `aria-label`.
 *
 * @example
 * <DropdownMenuGroup>
 *     <DropdownMenuLabel>Account</DropdownMenuLabel>
 *     <DropdownMenuItem>Profile</DropdownMenuItem>
 * </DropdownMenuGroup>
 */
export function DropdownMenuGroup(
    props: DropdownMenuGroupPropsType,
): ReactElement {
    const id = useId();

    return (
        <GroupLabelContext value={id}>
            <div
                data-slot="dropdown-menu-group"
                aria-labelledby={
                    props["aria-label"] === undefined ? id : undefined
                }
                {...props}
                role="group"
            />
        </GroupLabelContext>
    );
}

/**
 * Renders the words above a group of items. Inside a `DropdownMenuGroup` they name
 * it.
 *
 * @example
 * <DropdownMenuLabel>Account</DropdownMenuLabel>
 * @see {@link DropdownMenuGroup}
 */
export function DropdownMenuLabel({
    className,
    ...props
}: DropdownMenuLabelPropsType): ReactElement {
    const id = useContext(GroupLabelContext);

    return (
        <div
            {...props}
            // Last, because a class looks for it.
            data-slot="dropdown-menu-label"
            id={id ?? props.id}
            className={cn(menuLabelClassName(), className)}
        />
    );
}

/**
 * Renders the line between two groups of items.
 *
 * @example
 * <DropdownMenuSeparator />
 */
export function DropdownMenuSeparator({
    className,
    ...props
}: DropdownMenuSeparatorPropsType): ReactElement {
    return (
        <div
            data-slot="dropdown-menu-separator"
            {...props}
            role="separator"
            className={cn(menuSeparatorClassName(), className)}
        />
    );
}

/**
 * Renders what stands at the end of an item, such as the keys of its action.
 * It is part of the name of the item.
 *
 * @example
 * <DropdownMenuItem>
 *     Copy
 *     <DropdownMenuShortcut>Ctrl C</DropdownMenuShortcut>
 * </DropdownMenuItem>
 * @see DropdownMenuItem, whose `hint` draws one.
 */
export function DropdownMenuShortcut({
    className,
    ...props
}: DropdownMenuShortcutPropsType): ReactElement {
    return (
        <span
            {...props}
            // Last, because a class looks for it.
            data-slot="dropdown-menu-shortcut"
            className={cn(menuShortcutClassName(), className)}
        />
    );
}

/**
 * Renders an item that opens a menu beside it.
 *
 * The pointer opens it after a short wait, and can then go to it at an angle, over
 * the other items. A press, Enter and the arrow to the right open it too, and the
 * one that was open beside it closes. While focus is in it, the arrow to the left
 * and Escape close it alone. Your `onClick` runs first, and its `preventDefault`
 * keeps the menu inside as it is. The other Props go to the item that opens it.
 *
 * @throws {Error} When it is not inside a menu.
 * @example
 * <DropdownMenuSub label="Share">
 *     <DropdownMenuItem>Copy the link</DropdownMenuItem>
 * </DropdownMenuSub>
 * @see {@link DropdownMenuItem}
 */
export function DropdownMenuSub({
    label,
    disabled = false,
    className,
    onClick,
    onPointerMove,
    onKeyDown,
    ref,
    children,
    ...props
}: DropdownMenuSubPropsType): ReactElement {
    const menu = useMenu("DropdownMenuSub");
    const id = useId();
    const [item, setItem] = useState<HTMLElement | null>(null);
    // The keys and a press move focus into the menu, and the pointer does not.
    const [byPointer, setByPointer] = useState(false);
    const bridge = useRef<HTMLDivElement>(null);
    const open = menu.inside === id && menu.open;
    const { handlers, ask } = useHover({
        onOpenChange(next) {
            if (next && disabled) return;
            if (next && !open) setByPointer(true);
            menu.setInside(id, next);
        },
        openDelay: 100,
        closeDelay: 200,
    });

    /** Opens the menu and moves focus into it. */
    const enter = (): void => {
        setByPointer(false);
        const layer = document.getElementById(id);
        if (open && layer !== null) focusMenu(layer);
        else menu.setInside(id, true);
    };
    /** Closes this menu, and keeps the key from the menus around it. */
    const leave = (event: KeyboardEvent<HTMLElement>): void => {
        const back = isRtl(event.currentTarget) ? "ArrowRight" : "ArrowLeft";
        const isBack =
            event.key === back &&
            !(event.altKey || event.ctrlKey || event.metaKey);
        if (!isBack && event.key !== "Escape") return;

        event.preventDefault();
        event.stopPropagation();
        item?.focus();
        ask(false);
    };

    return (
        <div data-slot="dropdown-menu-sub" role="none" {...handlers}>
            <Slot ref={setItem}>
                <button
                    {...props}
                    // Last, because the menu finds its items by it.
                    data-slot="dropdown-menu-sub-trigger"
                    ref={ref}
                    type="button"
                    role="menuitem"
                    id={`${id}-item`}
                    tabIndex={-1}
                    disabled={disabled}
                    aria-haspopup="menu"
                    aria-expanded={open}
                    aria-controls={open ? id : undefined}
                    className={cn(
                        menuItemClassName({ tone: "plain", size: "md" }),
                        className,
                    )}
                    onClick={(event) => {
                        onClick?.(event);
                        if (!event.defaultPrevented) enter();
                    }}
                    onPointerMove={(event) => {
                        onPointerMove?.(event);
                        const layer = document.getElementById(id);
                        if (bridge.current === null || layer === null) return;

                        layBridge(bridge.current, layer, event);
                    }}
                    onKeyDown={(event) => {
                        onKeyDown?.(event);
                        if (event.altKey || event.ctrlKey || event.metaKey)
                            return;

                        const forward = isRtl(event.currentTarget)
                            ? "ArrowLeft"
                            : "ArrowRight";
                        if (event.key === forward) {
                            event.preventDefault();
                            enter();
                        }
                    }}
                >
                    {label}
                    <ChevronRight
                        className="ms-auto size-4 rtl:-scale-x-100"
                        aria-hidden="true"
                    />
                </button>
            </Slot>
            {open && (
                <div
                    ref={bridge}
                    data-slot="dropdown-menu-bridge"
                    aria-hidden="true"
                    className={menuBridgeClassName()}
                    style={{ clipPath: "polygon(0 0)" }}
                    onPointerEnter={(event) => {
                        takeAwayLater(event.currentTarget);
                    }}
                    // It is over a part of the item, which a press is for.
                    onClick={(event) => {
                        event.stopPropagation();
                        (item as HTMLElement).click();
                    }}
                />
            )}
            <MenuLayer
                id={id}
                aria-labelledby={`${id}-item`}
                open={open}
                anchor={item}
                side="end"
                align="start"
                gap={subGap}
                keepFocus={byPointer}
                onChoose={menu.close}
                onOtherKeyDown={leave}
            >
                {/* A label in here does not name the group around the item. */}
                <GroupLabelContext value={undefined}>
                    {children}
                </GroupLabelContext>
            </MenuLayer>
        </div>
    );
}

/**
 * Lays an unseen triangle from the pointer to the near corners of a menu. It
 * belongs to the item that opened the menu, so a pointer that goes over it to the
 * menu has not left the item, and reaches none of the others.
 */
function layBridge(
    bridge: HTMLElement,
    menu: HTMLElement,
    { clientX, clientY }: PointerEvent,
): void {
    const { left, right, top, bottom } = menu.getBoundingClientRect();
    const near = left > clientX ? left : right;
    bridge.style.clipPath = `polygon(${[
        [clientX, clientY],
        [near, top],
        [near, bottom],
    ]
        .map(([x, y]) => `${String(x)}px ${String(y)}px`)
        .join(", ")})`;
}

/**
 * Takes the triangle away a moment after the pointer came on it. A pointer on its
 * way is in the menu by then, and one that stays means the item under it.
 */
function takeAwayLater(bridge: HTMLElement): void {
    setTimeout(() => {
        bridge.style.clipPath = "polygon(0 0)";
    }, 300);
}
