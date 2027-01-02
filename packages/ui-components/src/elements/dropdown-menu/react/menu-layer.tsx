/**
 * The layer of a menu, with its keys. The DropdownMenu, its submenus and the
 * ContextMenu are drawn on it.
 */

import {
    createContext,
    useContext,
    useLayoutEffect,
    useState,
    type ComponentPropsWithRef,
    type KeyboardEvent,
    type ReactElement,
    type ReactNode,
} from "react";
import { cn, createTypeahead, focusByKey } from "linen-ui";
import {
    menuClassName,
    phoneSheetClassName,
    type MenuEffectType,
} from "../core/dropdown-menu-definition.js";
import { popoverClassName } from "../../popover/core/popover-definition.js";
import {
    focusedElement,
    Slot,
    useEffects,
    usePopup,
    type EffectsByNameType,
    type PopupInputType,
} from "linen-ui/react";
import { stagger } from "linen-ui/effects/stagger";

/** What a menu shares with its items. */
type MenuSharedType = {
    /** Whether the menu is open, and every menu around it. */
    readonly open: boolean;
    /** Closes the menu, and every menu around it. */
    readonly close: () => void;
    /** The effects of the menu, which the menus inside it have too. */
    readonly effects: readonly MenuEffectType[] | undefined;
    /** The id of the menu inside it that is open. One is open at a time. */
    readonly inside: string | undefined;
    /** Opens a menu inside it, or closes it when it is still the open one. */
    readonly setInside: (id: string, open: boolean) => void;
};

/**
 * The Props of a `MenuLayer`, and every other one of a `div` except `id`,
 * `role` and `popover`.
 */
export type MenuLayerPropsType = Omit<PopupInputType, "onShow"> &
    Omit<ComponentPropsWithRef<"div">, "id" | "role" | "popover"> & {
        /** The id of the layer. */
        readonly id?: string | undefined;
        /** The accessible name, when no element holds it. */
        readonly label?: string | undefined;
        /** The effects, or else those of the menu around it. */
        readonly effects?: readonly MenuEffectType[] | undefined;
        /** The id of the element that names the menu. */
        readonly "aria-labelledby"?: string | undefined;
        /** Closes the menu and every menu around it, after an item is chosen. */
        readonly onChoose: () => void;
        /** Hears the keys the menu does not use, or that a submenu needs. */
        readonly onOtherKeyDown?:
            ((event: KeyboardEvent<HTMLElement>) => void) | undefined;
        /**
         * Whether focus stays where it is when the menu opens, as for a submenu
         * under the pointer.
         *
         * @defaultValue `false`
         */
        readonly keepFocus?: boolean | undefined;
        /**
         * Whether the menu opens on its last item and not on its first, as when
         * the arrow up asks for it.
         *
         * @defaultValue `false`
         */
        readonly focusLast?: boolean | undefined;
    };

/** The effects of a menu. An app adds one of its own here. */
const menuEffects: EffectsByNameType<MenuEffectType> = { stagger };

const MenuContext = createContext<MenuSharedType | null>(null);

/**
 * Gives what the menu around a Part shares.
 *
 * @throws {Error} When `part` is not inside a menu.
 * @example
 * const { close } = useMenu("DropdownMenuItem");
 * @see {@link MenuLayer}
 */
export function useMenu(part: string): MenuSharedType {
    const menu = useContext(MenuContext);
    if (menu === null) throw new Error(`${part} must be inside a menu.`);

    return menu;
}

/** What the keys go to in a menu: an action, and what opens a menu inside it. */
const menuItem = "[data-slot=dropdown-menu-item], [data-slot=dropdown-menu-checkbox-item], [data-slot=dropdown-menu-radio-item], [data-slot=dropdown-menu-sub-trigger]";

/** The items of a menu that show, without those of the menus inside it. */
function menuItemsOf(menu: HTMLElement): HTMLElement[] {
    return [...menu.querySelectorAll<HTMLElement>(menuItem)].filter(
        (item) =>
            item.closest("[data-slot=menu-layer]") === menu &&
            item.checkVisibility({ visibilityProperty: true }),
    );
}

/**
 * Renders a menu beside its anchor while it is open.
 *
 * As it opens, focus goes to its first item. The up and down arrows, Home and End
 * go to the others, and typed letters to the item they name. A hidden item is
 * passed over. Enter and Space
 * choose an item, also one that is a link. The Tab key closes the menu and goes to
 * what comes after its trigger. The page does not scroll while a menu is open.
 * When the item that has focus goes away or is disabled, the menu itself takes the
 * focus, so the keys still work.
 *
 * @example
 * <MenuLayer
 *     open={open}
 *     anchor={button}
 *     label="Actions"
 *     onClose={close}
 *     onChoose={close}
 * >
 *     <DropdownMenuItem>Copy</DropdownMenuItem>
 * </MenuLayer>
 */
export function MenuLayer({
    id,
    label,
    "aria-labelledby": labelledBy,
    onChoose,
    onOtherKeyDown,
    keepFocus = false,
    focusLast = false,
    open,
    anchor,
    side,
    align,
    gap,
    onClose,
    opener,
    onKeyDown,
    className,
    children,
    ref,
    effects: ownEffects,
    ...props
}: MenuLayerPropsType): ReactElement | null {
    const around = useContext(MenuContext);
    const effects = ownEffects ?? around?.effects;
    const target = useEffects({ effects, byName: menuEffects, ref });
    const [indexOfTyping] = useState(createTypeahead);
    const popup = usePopup({
        open,
        anchor,
        side,
        align,
        gap,
        onClose,
        opener,
        // The menu around a menu inside it has locked the page, and still scrolls.
        locksScroll: onClose !== undefined,
        onShow(layer) {
            if (!keepFocus) focusMenu(layer, focusLast);
        },
    });
    const { layer } = popup;
    useLayoutEffect(
        () => (open && layer ? keepFocusIn(layer) : undefined),
        [layer, open],
    );
    if (!popup.mounted) return null;

    return (
        <Slot {...popup.props}>
            <div
                tabIndex={-1}
                aria-label={label}
                aria-labelledby={labelledBy}
                {...props}
                // One name for every menu, because the keys find a menu by it.
                data-slot="menu-layer"
                ref={target}
                role="menu"
                id={id}
                className={cn(
                    popoverClassName(),
                    menuClassName(),
                    phoneSheetClassName(),
                    className,
                )}
                onKeyDown={(event) => {
                    onKeyDown?.(event);
                    const menu = event.currentTarget;
                    const target = event.target as HTMLElement;
                    // The keys of a menu inside this one are its own.
                    if (target.closest("[data-slot=menu-layer]") !== menu)
                        return;

                    const items = menuItemsOf(menu);
                    if (focusByKey(event.nativeEvent, items) !== undefined) {
                        return;
                    }
                    if (event.key === "Tab") {
                        // Focus goes back to the trigger, and on from there.
                        onChoose();
                        return;
                    }
                    const typed = indexOfTyping({
                        event,
                        // No letter goes to a disabled item.
                        labels: items.map((item) =>
                            item.matches(":disabled, [aria-disabled=true]")
                                ? ""
                                : item.textContent,
                        ),
                        current: items.indexOf(target),
                    });
                    if (typed !== undefined) {
                        event.preventDefault();
                        items[typed]?.focus();
                        return;
                    }
                    // The browser presses a button by Space, and no link.
                    if (
                        event.key === " " &&
                        !event.defaultPrevented &&
                        items.includes(target) &&
                        !target.matches("button")
                    ) {
                        event.preventDefault();
                        target.click();
                        return;
                    }
                    onOtherKeyDown?.(event);
                }}
            >
                <MenuShare open={open} close={onChoose} effects={effects}>
                    {children}
                </MenuShare>
            </div>
        </Slot>
    );
}

/**
 * Gives the focus to a menu when the item that has it is taken away or disabled,
 * because the browser would give it to the page. Returns how to stop.
 */
function keepFocusIn(menu: HTMLElement): () => void {
    const observer = new MutationObserver((changes) => {
        // A menu inside this one looks after its own items.
        const isOwn = changes.some(
            ({ target }) =>
                (target as Element).closest("[data-slot=menu-layer]") === menu,
        );
        const focused = focusedElement();
        const isLost =
            focused === document.body || focused.matches(":disabled");
        if (isOwn && isLost) {
            menu.focus({ preventScroll: true });
        }
    });
    observer.observe(menu, {
        subtree: true,
        childList: true,
        attributeFilter: ["disabled"],
    });

    return () => {
        observer.disconnect();
    };
}

/** Shares a menu with its items. When it closes, the menu inside it does too. */
function MenuShare({
    children,
    ...shared
}: Pick<MenuSharedType, "open" | "close" | "effects"> & {
    readonly children: ReactNode;
}): ReactElement {
    const [inside, setInside] = useState<string>();
    // The layer is still there while it fades out, and can open again by then.
    if (!shared.open && inside !== undefined) setInside(undefined);

    return (
        <MenuContext
            value={{
                ...shared,
                inside,
                setInside(id, open) {
                    setInside((now) =>
                        open ? id : now === id ? undefined : now,
                    );
                },
            }}
        >
            {children}
        </MenuContext>
    );
}

/**
 * Moves focus to the first item of a menu that can be chosen, or to the last one
 * when `last` is set, or to the menu itself when there is none.
 *
 * @example
 * focusMenu(layer);
 */
export function focusMenu(menu: HTMLElement, last = false): void {
    const items = menuItemsOf(menu).filter(
        (item) => !item.matches(":disabled"),
    );
    (items.at(last ? -1 : 0) ?? menu).focus({ preventScroll: true });
}
