/**
 * The Parts of the styled Menubar: a row of buttons that each open a menu. The
 * items of the menus are those of a DropdownMenu.
 */

import {
    createContext,
    useContext,
    useId,
    useLayoutEffect,
    useState,
    type ComponentPropsWithRef,
    type KeyboardEvent,
    type ReactElement,
    type ReactNode,
} from "react";
import { cn, createTypeahead, focusByKey, isRtl } from "linen-ui";
import { Slot, usePointerFocus } from "linen-ui/react";
import {
    menubarClassName,
    menubarTriggerClassName,
} from "../core/menubar-definition.js";
import { MenuLayer } from "../../dropdown-menu/react/menu-layer.js";
import type { DropdownMenuContentPropsType } from "../../dropdown-menu/react/dropdown-menu.js";

/** The Props of a `Menubar`, and every other one of a `div`. */
export type MenubarPropsType = Omit<
    ComponentPropsWithRef<"div">,
    "role" | "aria-label"
> & {
    /** The accessible name of the row. */
    readonly label: string;
};

/** The Props of a `MenubarMenu`. */
export type MenubarMenuPropsType = {
    /** A `MenubarTrigger` and a `MenubarContent`. */
    readonly children?: ReactNode;
};

/**
 * The Props of a `MenubarTrigger`, and every other one of a `button`, except
 * those the menubar sets.
 */
export type MenubarTriggerPropsType = Omit<
    ComponentPropsWithRef<"button">,
    | "type"
    | "role"
    | "id"
    | "tabIndex"
    | "aria-haspopup"
    | "aria-expanded"
    | "aria-controls"
>;

/**
 * The Props of a `MenubarContent`: those of a `DropdownMenuContent`. Its
 * children are the items, such as `DropdownMenuItem`.
 */
export type MenubarContentPropsType = Omit<
    DropdownMenuContentPropsType,
    "gap"
> & {
    /**
     * The space between the button and the menu, in pixels. The default leaves 6
     * under the row.
     * @defaultValue `11`
     */
    readonly gap?: number | undefined;
};

/** The menu that is open. */
type OpenMenuType = {
    /** The id of its trigger. */
    readonly trigger: string;
    /** Whether focus goes to its last item as it opens. */
    readonly last: boolean;
};

/** What a Menubar shares with its Parts. */
type MenubarSharedType = {
    /** The menu that is open, or `null`. */
    readonly open: OpenMenuType | null;
    /** The id of the trigger that the Tab key reaches, if it is known. */
    readonly stop: string | undefined;
    /** Opens the menu of a trigger, which closes the one that is open. */
    readonly openMenu: (trigger: string, last?: boolean) => void;
    /** Closes the menu that is open. */
    readonly closeMenu: () => void;
    /** Keeps the trigger that had focus last. */
    readonly setStop: (trigger: string) => void;
};

const MenubarContext = createContext<MenubarSharedType | null>(null);

/** What a MenubarMenu shares with its Parts. */
type MenubarMenuSharedType = {
    /** The id of the trigger. */
    readonly id: string;
    /** The trigger, or `null` before it is drawn. */
    readonly trigger: HTMLElement | null;
    /** Keeps the trigger. */
    readonly setTrigger: (node: HTMLElement | null) => void;
};

const MenubarMenuContext = createContext<MenubarMenuSharedType | null>(null);

/** The buttons of a Menubar that can be used. */
function usableIn(bar: Element): HTMLElement[] {
    return [
        ...bar.querySelectorAll<HTMLElement>("[data-slot=menubar-trigger]:not(:disabled)"),
    ];
}

/** The buttons of a Menubar that show and can be used. */
function triggersOf(bar: Element): HTMLElement[] {
    return usableIn(bar).filter((trigger) =>
        trigger.checkVisibility({ visibilityProperty: true }),
    );
}

/**
 * Gives what the Menubar and the MenubarMenu around a Part share.
 *
 * @throws {Error} When `part` is not inside a `MenubarMenu`.
 */
function useMenubarMenu(
    part: string,
): MenubarSharedType & MenubarMenuSharedType {
    const bar = useContext(MenubarContext);
    const menu = useContext(MenubarMenuContext);
    if (bar === null || menu === null) {
        throw new Error(`${part} must be inside a MenubarMenu.`);
    }

    return { ...bar, ...menu };
}

/**
 * Looks at the row after each render and each change in it, which can come
 * without a render of the Menubar.
 */
function useRow(
    bar: HTMLElement | null,
    look: (bar: HTMLElement) => void,
): void {
    useLayoutEffect(() => {
        if (bar === null) return undefined;

        look(bar);
        const changes = new MutationObserver(() => {
            look(bar);
        });
        changes.observe(bar, {
            subtree: true,
            childList: true,
            attributeFilter: ["class", "disabled", "hidden", "style"],
        });

        return () => {
            changes.disconnect();
        };
    });
}

/**
 * Moves the stop of the Tab key to the first button when its own is gone,
 * hidden or disabled. While the whole row is hidden, any button that can be used
 * may be the stop.
 */
function useStopInRow(
    bar: HTMLElement | null,
    stop: string | undefined,
    setStop: (trigger: string | undefined) => void,
): void {
    useRow(bar, (row) => {
        const shown = triggersOf(row);
        const triggers = shown.length > 0 ? shown : usableIn(row);
        if (!triggers.some((trigger) => trigger.id === stop)) {
            setStop(triggers[0]?.id);
        }
    });
}

/**
 * Closes the menu that is open when its button is gone, because the Tab key
 * reaches no other button while a menu is open.
 */
function useOpenInRow(
    bar: HTMLElement | null,
    open: OpenMenuType | null,
    setOpen: (open: null) => void,
): void {
    useRow(bar, (row) => {
        if (open === null) return;

        if (row.querySelector(`[id="${open.trigger}"]`) === null) setOpen(null);
    });
}

/**
 * Renders a row of menus, as at the top of a desktop app.
 *
 * The Tab key reaches one button. The arrows to the sides, Home, End and typed
 * letters go to the others, past one that is hidden or disabled. The arrow down,
 * Enter and Space open the menu on its first item, and the arrow up on its last.
 * In an open menu the arrows to the sides go to the menus beside it, and the
 * pointer on another button switches to its menu. Your `onKeyDown` runs first, and its `preventDefault` stops ours.
 *
 * @example
 * <Menubar label="Main">
 *     <MenubarMenu>
 *         <MenubarTrigger>File</MenubarTrigger>
 *         <MenubarContent>
 *             <DropdownMenuItem onSelect={save}>Save</DropdownMenuItem>
 *         </MenubarContent>
 *     </MenubarMenu>
 * </Menubar>
 * @see DropdownMenu, one menu on a button.
 */
export function Menubar({
    label,
    className,
    onKeyDown,
    ref,
    ...props
}: MenubarPropsType): ReactElement {
    const [open, setOpen] = useState<OpenMenuType | null>(null);
    const [stop, setStop] = useState<string>();
    const [bar, setBar] = useState<HTMLElement | null>(null);
    const [indexOfTyping] = useState(createTypeahead);
    usePointerFocus();

    useStopInRow(bar, stop, setStop);
    useOpenInRow(bar, open, setOpen);

    /** Opens the menu of a trigger, which closes the one that is open. */
    const openMenu = (trigger: string, last = false): void => {
        setOpen({ trigger, last });
        setStop(trigger);
    };

    /** Moves between the buttons, or opens the menu of one. */
    const onTriggerKey = (event: KeyboardEvent<HTMLElement>): void => {
        const target = event.target as HTMLElement;
        const triggers = triggersOf(event.currentTarget);
        // The keys of the menus are their own.
        if (!triggers.includes(target)) return;
        // These are the browser's own, such as Alt with the arrow to go back.
        if (event.altKey || event.ctrlKey || event.metaKey) return;

        const { key } = event;
        // It presses the button, as Enter does, and is no letter of a word.
        if (key === " ") return;
        if (key === "ArrowDown" || key === "ArrowUp") {
            event.preventDefault();
            openMenu(target.id, key === "ArrowUp");
            return;
        }
        const next = focusByKey(event.nativeEvent, triggers, {
            orientation: "horizontal",
        });
        if (next !== undefined) return;
        const typed = indexOfTyping({
            event,
            labels: triggers.map((trigger) => trigger.textContent),
            current: triggers.indexOf(target),
        });
        if (typed !== undefined) {
            event.preventDefault();
            triggers[typed]?.focus();
        }
    };

    return (
        <MenubarContext
            value={{
                open,
                stop,
                openMenu,
                closeMenu() {
                    setOpen(null);
                },
                setStop,
            }}
        >
            <Slot ref={setBar}>
                <div
                    {...props}
                    // Last, because a menu finds its row by it.
                    data-slot="menubar"
                    ref={ref}
                    role="menubar"
                    aria-label={label}
                    className={cn(menubarClassName(), className)}
                    onKeyDown={(event) => {
                        onKeyDown?.(event);
                        if (!event.defaultPrevented) onTriggerKey(event);
                    }}
                />
            </Slot>
        </MenubarContext>
    );
}

/**
 * Holds one button of a Menubar and its menu. It draws no element of its own.
 *
 * @throws {Error} When it is not inside a `Menubar`.
 * @example
 * <MenubarMenu>
 *     <MenubarTrigger>Edit</MenubarTrigger>
 *     <MenubarContent>
 *         <DropdownMenuItem>Undo</DropdownMenuItem>
 *     </MenubarContent>
 * </MenubarMenu>
 * @see {@link Menubar}
 */
export function MenubarMenu({ children }: MenubarMenuPropsType): ReactElement {
    const id = useId();
    const [trigger, setTrigger] = useState<HTMLElement | null>(null);
    if (useContext(MenubarContext) === null) {
        throw new Error("MenubarMenu must be inside a Menubar.");
    }

    return (
        <MenubarMenuContext
            value={{ id: `${id}-trigger`, trigger, setTrigger }}
        >
            {children}
        </MenubarMenuContext>
    );
}

/**
 * Renders the button of the Menubar that opens and closes a menu. Your
 * `onClick` runs first, also for Enter and Space, and its `preventDefault` keeps
 * the menu as it is.
 *
 * @throws {Error} When it is not inside a `MenubarMenu`.
 * @example
 * <MenubarTrigger>File</MenubarTrigger>
 * @see {@link MenubarContent}
 */
export function MenubarTrigger({
    className,
    onClick,
    onFocus,
    onPointerEnter,
    ...props
}: MenubarTriggerPropsType): ReactElement {
    const { open, stop, openMenu, closeMenu, setStop, id, setTrigger } =
        useMenubarMenu("MenubarTrigger");
    const expanded = open?.trigger === id;
    // Before the row knows its first button, each one can be reached.
    const reached =
        open === null ? stop === undefined || stop === id : expanded;

    return (
        // Joins the ref of the caller with the one the menu is placed by.
        <Slot ref={setTrigger}>
            <button
                {...props}
                // Last, because the Menubar finds its buttons by it.
                data-slot="menubar-trigger"
                data-state={expanded ? "open" : "closed"}
                type="button"
                role="menuitem"
                id={id}
                tabIndex={reached ? 0 : -1}
                aria-haspopup="menu"
                aria-expanded={expanded}
                aria-controls={expanded ? `${id}-menu` : undefined}
                className={cn(menubarTriggerClassName(), className)}
                onClick={(event) => {
                    onClick?.(event);
                    if (event.defaultPrevented) return;

                    if (expanded) closeMenu();
                    else openMenu(id);
                }}
                onFocus={(event) => {
                    onFocus?.(event);
                    setStop(id);
                }}
                onPointerEnter={(event) => {
                    onPointerEnter?.(event);
                    // A finger does not hover, and a press switches for it.
                    if (open !== null && event.pointerType !== "touch") {
                        openMenu(id);
                    }
                }}
            />
        </Slot>
    );
}

/**
 * The space from a button to its menu, in pixels: the 6 of a DropdownMenu, after
 * the 5 of the padding and the border of the row.
 */
const menuGap = 11;

/**
 * Renders the menu below its button while it is open. Escape, the Tab key, a
 * press outside and choosing an item close it. Your `onKeyDown` runs first, and
 * its `preventDefault` keeps the arrows from going to another menu.
 *
 * @throws {Error} When it is not inside a `MenubarMenu`.
 * @example
 * <MenubarContent>
 *     <DropdownMenuItem>Undo</DropdownMenuItem>
 * </MenubarContent>
 * @see DropdownMenuItem, one action.
 */
export function MenubarContent({
    align = "start",
    gap = menuGap,
    "aria-label": label,
    "aria-labelledby": labelledBy,
    onKeyDown,
    ...props
}: MenubarContentPropsType): ReactElement {
    const { open, openMenu, closeMenu, id, trigger } =
        useMenubarMenu("MenubarContent");
    const expanded = open?.trigger === id;
    return (
        <MenuLayer
            {...props}
            align={align}
            gap={gap}
            id={`${id}-menu`}
            label={label}
            aria-labelledby={
                labelledBy ?? (label === undefined ? id : undefined)
            }
            open={expanded}
            anchor={trigger}
            focusLast={open?.last}
            onClose={closeMenu}
            onChoose={closeMenu}
            onKeyDown={(event) => {
                onKeyDown?.(event);
                // A submenu has used the key when its item opened it.
                if (event.defaultPrevented) return;
                if (event.altKey || event.ctrlKey || event.metaKey) return;

                const forward = isRtl(event.currentTarget)
                    ? "ArrowLeft"
                    : "ArrowRight";
                const back =
                    forward === "ArrowLeft" ? "ArrowRight" : "ArrowLeft";
                if (event.key !== forward && event.key !== back) return;

                event.preventDefault();
                const bar = event.currentTarget.closest("[data-slot=menubar]") as Element;
                const triggers = triggersOf(bar);
                const next =
                    triggers.findIndex((one) => one.id === id) +
                    (event.key === forward ? 1 : -1);
                openMenu((triggers.at(next % triggers.length) as Element).id);
            }}
        />
    );
}
