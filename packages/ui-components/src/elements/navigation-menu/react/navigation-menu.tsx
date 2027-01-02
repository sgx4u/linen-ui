/**
 * The Parts of the styled NavigationMenu: the links of a website, and the
 * panels of more links that some of them open.
 */

import {
    Children,
    createContext,
    useContext,
    useEffect,
    useId,
    useLayoutEffect,
    useRef,
    useState,
    type ComponentPropsWithRef,
    type PointerEvent,
    type ReactElement,
    type ReactNode,
} from "react";
import { ChevronDown } from "lucide-react";
import type { LayerAlignType } from "linen-ui";
import { cn, focusByKey, focusFirst, focusStopByKey, isRtl } from "linen-ui";
import {
    holdsVisibleFocus,
    isDrawn,
    Slot,
    useHover,
    usePopup,
    useValue,
} from "linen-ui/react";
import {
    navigationMenuArrowClassName,
    navigationMenuClassName,
    navigationMenuGroupClassName,
    navigationMenuPartClassName,
    navigationMenuProps,
    navigationMenuWidthClassName,
    type NavigationMenuGroupColumnsType,
    type NavigationMenuOrientationType,
    type NavigationMenuPartType,
    type NavigationMenuWidthType,
} from "../core/navigation-menu-definition.js";
import { popoverClassName } from "../../popover/core/popover-definition.js";
import { Link, type LinkPropsType } from "../../link/react/link.js";

/** The Props of a `NavigationMenu`, and every other one of a `nav`. */
export type NavigationMenuPropsType = Omit<
    ComponentPropsWithRef<"nav">,
    "defaultValue"
> & {
    /**
     * The name of the navigation for a screen reader.
     * @defaultValue `"Main"`
     */
    readonly label?: string | undefined;
    /**
     * Whether the entries are in a row, with the panels under them, or in a
     * column, with the panels beside them.
     * @defaultValue `"horizontal"`
     */
    readonly orientation?: NavigationMenuOrientationType | undefined;
    /**
     * The `value` of the item whose panel is open, or an empty text for none.
     * Giving it controls the NavigationMenu.
     */
    readonly value?: string | undefined;
    /**
     * The `value` of the item whose panel starts open.
     * @defaultValue `""`
     */
    readonly defaultValue?: string | undefined;
    /**
     * Whether the page under the menu is dimmed while a panel is open.
     * @defaultValue `false`
     */
    readonly backdrop?: boolean | undefined;
    /** Runs with the `value` the user asks to open, or an empty text. */
    readonly onValueChange?: ((value: string) => void) | undefined;
};

/** The Props of a `NavigationMenuList`: those of a `ul`. */
export type NavigationMenuListPropsType = ComponentPropsWithRef<"ul">;

/** The Props of a `NavigationMenuItem`, and every other one of a `li`. */
export type NavigationMenuItemPropsType = Omit<
    ComponentPropsWithRef<"li">,
    "value"
> & {
    /**
     * What names this item in the `value` of the NavigationMenu. One is made up
     * when it is left out.
     */
    readonly value?: string | undefined;
};

/** The Props of a `NavigationMenuTrigger`: those of a `button`. */
export type NavigationMenuTriggerPropsType = Omit<
    ComponentPropsWithRef<"button">,
    "type"
>;

/** The Props of a `NavigationMenuContent`, and every other one of a `div`. */
export type NavigationMenuContentPropsType = Omit<
    ComponentPropsWithRef<"div">,
    "id" | "popover"
> & {
    /**
     * How wide the panel is: `auto` is as wide as what is in it, `menu` as wide
     * as the whole NavigationMenu, for a mega menu, and `screen` goes from one
     * edge of the window to the other. In a `vertical` menu it is always `auto`.
     * @defaultValue `"auto"`
     */
    readonly width?: NavigationMenuWidthType | undefined;
    /**
     * Which edges of an `auto` panel and its trigger line up: the starts, the
     * centers or the ends.
     * @defaultValue `"start"`
     */
    readonly align?: LayerAlignType | undefined;
};

/**
 * The Props of a `NavigationMenuLink`: those of a `Link`. `active` marks the
 * page that is open, and `asChild` keeps the link of your router.
 */
export type NavigationMenuLinkPropsType = LinkPropsType & {
    /**
     * The `value` of the `NavigationMenuPreview` that shows while the pointer or
     * the focus is on this link.
     */
    readonly preview?: string | undefined;
};

/** The Props of a `NavigationMenuColumns`: those of a `div`. */
export type NavigationMenuColumnsPropsType = ComponentPropsWithRef<"div">;

/** The Props of a `NavigationMenuGroup`, and every other one of a `div`. */
export type NavigationMenuGroupPropsType = Omit<
    ComponentPropsWithRef<"div">,
    "title"
> & {
    /** The words above the links, which name their list too. */
    readonly title?: ReactNode;
    /**
     * How many columns the links are in on a wide page. A phone has one.
     * @defaultValue `"1"`
     */
    readonly columns?: NavigationMenuGroupColumnsType | undefined;
    /** The links. Each child is one item of the list. */
    readonly children?: ReactNode;
};

/** The Props of a `NavigationMenuIcon`: those of a `span`. */
export type NavigationMenuIconPropsType = ComponentPropsWithRef<"span">;

/** The Props of a `NavigationMenuTitle`: those of a `span`. */
export type NavigationMenuTitlePropsType = ComponentPropsWithRef<"span">;

/** The Props of a `NavigationMenuDescription`: those of a `span`. */
export type NavigationMenuDescriptionPropsType = ComponentPropsWithRef<"span">;

/** The Props of a `NavigationMenuCard`: those of a `NavigationMenuLink`. */
export type NavigationMenuCardPropsType = NavigationMenuLinkPropsType;

/** The Props of a `NavigationMenuCardMedia`: those of a `span`. */
export type NavigationMenuCardMediaPropsType = ComponentPropsWithRef<"span">;

/** The Props of a `NavigationMenuFooter`: those of a `div`. */
export type NavigationMenuFooterPropsType = ComponentPropsWithRef<"div">;

/** The Props of a `NavigationMenuPreviews`, and every other one of a `div`. */
export type NavigationMenuPreviewsPropsType = Omit<
    ComponentPropsWithRef<"div">,
    "defaultValue"
> & {
    /** The `value` of the preview that shows before a link is pointed at. */
    readonly defaultValue: string;
};

/** The Props of a `NavigationMenuPreview`, and every other one of a `div`. */
export type NavigationMenuPreviewPropsType = ComponentPropsWithRef<"div"> & {
    /** What names this preview in the `preview` of a `NavigationMenuLink`. */
    readonly value: string;
};

/** The place and size of the panel that was open, and its trigger. */
type SurfaceType = {
    readonly left: number;
    readonly top: number;
    readonly width: number;
    readonly height: number;
    readonly trigger: Element;
};

/** What a NavigationMenu shares with its Parts. */
type NavigationMenuSharedType = {
    /** The `value` of the open item, or an empty text. */
    readonly value: string;
    /** Whether one panel has just taken the place of another. */
    readonly switching: boolean;
    /** How the entries are laid out. */
    readonly orientation: NavigationMenuOrientationType;
    /** Whether an open panel dims the page. */
    readonly backdrop: boolean;
    /** The `nav`, or `null` before it is drawn. */
    readonly nav: HTMLElement | null;
    /** Asks to open an item because the pointer is on it. */
    readonly enter: (item: string, event: PointerEvent) => void;
    /** Asks to close because the pointer left an item. */
    readonly leave: (event: PointerEvent) => void;
    /** Opens or closes an item for a press on its trigger. */
    readonly press: (item: string, byPointer: boolean) => void;
    /** Closes the open panel at once. */
    readonly close: () => void;
    /** Keeps what the next panel moves from. */
    readonly keep: (surface: SurfaceType | null) => void;
    /** Gives what was kept, once. */
    readonly take: () => SurfaceType | null;
};

/** What a NavigationMenuItem shares with its Parts. */
type NavigationMenuItemSharedType = {
    /** The `value` of the item. */
    readonly item: string;
    /** The id of its panel. */
    readonly contentId: string;
    /** Its trigger, or `null` before it is drawn. */
    readonly trigger: HTMLElement | null;
    /** Keeps the trigger. */
    readonly setTrigger: (node: HTMLElement | null) => void;
};

const NavigationMenuContext = createContext<NavigationMenuSharedType | null>(
    null,
);
const ItemContext = createContext<NavigationMenuItemSharedType | null>(null);

/** What a panel shares with the links and the previews in it. */
type NavigationMenuPanelSharedType = {
    /** The preview of the last link pointed at, or `undefined` before one is. */
    readonly preview: string | undefined;
    /** Shows another preview. */
    readonly setPreview: (value: string) => void;
};

/** What the panel around a Part shares, or `null` outside of one. */
const PanelContext = createContext<NavigationMenuPanelSharedType | null>(null);
/** The `value` of the preview that shows. */
const PreviewContext = createContext<string | null>(null);

/** How long the pointer rests on a trigger before its panel opens. */
const openDelay = 150;
/** How long the pointer is away before the panel closes. */
const closeDelay = 200;
/** How far the content of a panel slides in, in pixels. */
const slide = 48;

/**
 * Gives what the NavigationMenu around a Part shares.
 *
 * @throws {Error} When `part` is not inside a `NavigationMenu`.
 */
function useNavigationMenu(part: string): NavigationMenuSharedType {
    const menu = useContext(NavigationMenuContext);
    if (menu === null) {
        throw new Error(`${part} must be inside a NavigationMenu.`);
    }

    return menu;
}

/**
 * Gives what the NavigationMenuItem around a Part shares.
 *
 * @throws {Error} When `part` is not inside a `NavigationMenuItem`.
 */
function useItem(part: string): NavigationMenuItemSharedType {
    const item = useContext(ItemContext);
    if (item === null) {
        throw new Error(`${part} must be inside a NavigationMenuItem.`);
    }

    return item;
}

/**
 * Renders the main navigation of a website in a `nav`.
 *
 * A panel opens when the pointer rests on its trigger or the trigger is
 * pressed. It closes when the pointer leaves, on Escape, on a press outside and
 * when focus leaves the navigation. One panel moves and resizes into the next.
 *
 * @example
 * <NavigationMenu>
 *     <NavigationMenuList>
 *         <NavigationMenuItem>
 *             <NavigationMenuTrigger>Products</NavigationMenuTrigger>
 *             <NavigationMenuContent>
 *                 <NavigationMenuLink href="/editor">Editor</NavigationMenuLink>
 *             </NavigationMenuContent>
 *         </NavigationMenuItem>
 *         <NavigationMenuItem>
 *             <NavigationMenuLink href="/docs">Docs</NavigationMenuLink>
 *         </NavigationMenuItem>
 *     </NavigationMenuList>
 * </NavigationMenu>
 * @see {@link NavigationMenuList}
 */
export function NavigationMenu({
    label = navigationMenuProps.label.default,
    orientation = navigationMenuProps.orientation.default,
    value: valueProp,
    defaultValue = "",
    backdrop = navigationMenuProps.backdrop.default,
    onValueChange,
    onBlur,
    ref,
    ...props
}: NavigationMenuPropsType): ReactElement {
    const [value, setValue] = useValue({
        value: valueProp,
        defaultValue,
        onChange: onValueChange,
    });
    const [trail, setTrail] = useState({ value, switching: false });
    if (trail.value !== value) {
        setTrail({ value, switching: trail.value !== "" && value !== "" });
    }

    const [nav, setNav] = useState<HTMLElement | null>(null);
    const pending = useRef("");
    const hovered = useRef("");
    const surface = useRef<SurfaceType | null>(null);
    const hover = useHover({
        onOpenChange(open) {
            setValue(open ? pending.current : "");
        },
        openDelay: value === "" ? openDelay : 0,
        closeDelay,
    });
    const close = (): void => {
        hover.ask(false);
    };

    useEffect(() => {
        if (value === "" || nav === null) return undefined;

        const listening = new AbortController();
        nav.ownerDocument.addEventListener(
            "pointerdown",
            (event) => {
                if (!nav.contains(event.target as Node)) setValue("");
            },
            { signal: listening.signal },
        );

        return () => {
            listening.abort();
        };
    }, [nav, value, setValue]);

    return (
        <NavigationMenuContext
            value={{
                value,
                switching: trail.switching,
                orientation,
                backdrop,
                nav,
                enter(item, event) {
                    if (event.pointerType === "touch") return;

                    if (value !== item) hovered.current = item;
                    pending.current = item;
                    hover.handlers.onPointerEnter(event);
                },
                leave(event) {
                    // Keyboard focus in the item keeps what is open.
                    const box = event.currentTarget.closest("li") as Element;
                    if (value === "" || !holdsVisibleFocus(box)) {
                        hover.handlers.onPointerLeave(event);
                    }
                },
                press(item, byPointer) {
                    // A press on what hovering has just opened keeps it open.
                    const stays = byPointer && hovered.current === item;
                    hovered.current = "";
                    pending.current = item;
                    hover.ask(value !== item || stays);
                },
                close,
                keep(next) {
                    surface.current = next;
                },
                take() {
                    const kept = surface.current;
                    surface.current = null;

                    return kept;
                },
            }}
        >
            <Slot ref={setNav}>
                <nav
                    data-slot="navigation-menu"
                    aria-label={label}
                    {...props}
                    ref={ref}
                    data-orientation={orientation}
                    onBlur={(event) => {
                        onBlur?.(event);
                        const next = event.relatedTarget;
                        if (
                            value !== "" &&
                            next !== null &&
                            !event.currentTarget.contains(next)
                        ) {
                            close();
                        }
                    }}
                />
            </Slot>
        </NavigationMenuContext>
    );
}

/**
 * Renders the `ul` of the entries. The arrow keys, Home and End move between its
 * triggers and links, by the direction of the page, and pass over a hidden one.
 *
 * @throws {Error} When it is not inside a `NavigationMenu`.
 * @example
 * <NavigationMenuList>
 *     <NavigationMenuItem>
 *         <NavigationMenuLink href="/docs">Docs</NavigationMenuLink>
 *     </NavigationMenuItem>
 * </NavigationMenuList>
 * @see {@link NavigationMenuItem}
 */
export function NavigationMenuList({
    className,
    onKeyDown,
    ...props
}: NavigationMenuListPropsType): ReactElement {
    const { orientation } = useNavigationMenu("NavigationMenuList");

    return (
        <ul
            {...props}
            data-slot="navigation-menu-list"
            className={cn(navigationMenuClassName(orientation), className)}
            onKeyDown={(event) => {
                onKeyDown?.(event);
                if (event.defaultPrevented) return;

                const list = event.currentTarget;
                // The triggers and links of the row that show, not those of the
                // panels. One that is hidden on a narrow page takes no focus.
                const entries = [
                    ...list.querySelectorAll<HTMLElement>("a, button"),
                ].filter(
                    (entry) =>
                        entry.closest("[data-slot=navigation-menu-content], [data-slot=navigation-menu-list]") ===
                            list &&
                        entry.checkVisibility({ visibilityProperty: true }),
                );
                if (entries.includes(event.target as HTMLElement)) {
                    focusByKey(event.nativeEvent, entries, { orientation });
                }
            }}
        />
    );
}

/**
 * Renders the `li` of one entry: a link, or a trigger and its panel.
 *
 * @throws {Error} When it is not inside a `NavigationMenu`.
 * @example
 * <NavigationMenuItem value="products">
 *     <NavigationMenuTrigger>Products</NavigationMenuTrigger>
 *     <NavigationMenuContent>
 *         <NavigationMenuLink href="/editor">Editor</NavigationMenuLink>
 *     </NavigationMenuContent>
 * </NavigationMenuItem>
 * @see {@link NavigationMenuList}
 */
export function NavigationMenuItem({
    value,
    ...props
}: NavigationMenuItemPropsType): ReactElement {
    useNavigationMenu("NavigationMenuItem");
    const id = useId();
    const [trigger, setTrigger] = useState<HTMLElement | null>(null);

    return (
        <ItemContext
            value={{
                item: value ?? id,
                contentId: `${id}-content`,
                trigger,
                setTrigger,
            }}
        >
            <li data-slot="navigation-menu-item" {...props} />
        </ItemContext>
    );
}

/**
 * Renders the button that opens and closes the panel of its item, with an arrow
 * that turns. The arrow key towards the open panel moves focus into it: down in
 * a row, and towards the end of the line in a column. Your own event handlers
 * run first, and `preventDefault` in `onClick` or `onKeyDown` stops ours.
 *
 * @throws {Error} When it is not inside a `NavigationMenuItem`.
 * @example
 * <NavigationMenuTrigger>Products</NavigationMenuTrigger>
 * @see {@link NavigationMenuContent}
 */
export function NavigationMenuTrigger({
    className,
    children,
    onClick,
    onKeyDown,
    onPointerEnter,
    onPointerLeave,
    ref,
    ...props
}: NavigationMenuTriggerPropsType): ReactElement {
    const menu = useNavigationMenu("NavigationMenuTrigger");
    const { item, contentId, setTrigger } = useItem("NavigationMenuTrigger");
    const open = menu.value === item;

    return (
        // Joins the ref of the caller with the one the panel is placed by.
        <Slot ref={setTrigger}>
            <button
                data-slot="navigation-menu-trigger"
                {...props}
                ref={ref}
                type="button"
                aria-expanded={open}
                aria-controls={contentId}
                className={cn(
                    navigationMenuPartClassName("trigger"),
                    className,
                )}
                onClick={(event) => {
                    onClick?.(event);
                    if (!event.defaultPrevented) {
                        menu.press(item, event.detail !== 0);
                    }
                }}
                onKeyDown={(event) => {
                    onKeyDown?.(event);
                    if (event.defaultPrevented || !open) return;

                    const into =
                        menu.orientation === "horizontal"
                            ? "ArrowDown"
                            : isRtl(event.currentTarget)
                              ? "ArrowLeft"
                              : "ArrowRight";
                    if (event.altKey || event.ctrlKey || event.metaKey) return;
                    if (event.key !== into) return;

                    event.preventDefault();
                    focusFirst(
                        event.currentTarget.ownerDocument.getElementById(
                            contentId,
                        ) as HTMLElement,
                    );
                }}
                onPointerEnter={(event) => {
                    onPointerEnter?.(event);
                    if (props.disabled !== true) menu.enter(item, event);
                }}
                onPointerLeave={(event) => {
                    onPointerLeave?.(event);
                    menu.leave(event);
                }}
            >
                {children}
                <ChevronDown
                    className={navigationMenuArrowClassName(menu.orientation)}
                    aria-hidden="true"
                />
            </button>
        </Slot>
    );
}

/**
 * Moves a panel from the place and size of the one before it, and slides its
 * content in from the side it comes from. It takes the duration and the easing
 * of the panel, so nothing moves when the duration is zero.
 */
function glide(
    panel: HTMLElement,
    from: SurfaceType,
    trigger: Element,
    orientation: NavigationMenuOrientationType,
): void {
    const style = getComputedStyle(panel);
    const timing = {
        duration: parseFloat(style.transitionDuration) * 1000,
        easing: style.transitionTimingFunction,
    };
    if (timing.duration === 0) return;

    /** The keyframe of the panel at one place and size. */
    const frame = (at: Omit<SurfaceType, "trigger">): Keyframe => ({
        left: `${String(at.left)}px`,
        top: `${String(at.top)}px`,
        width: `${String(at.width)}px`,
        height: `${String(at.height)}px`,
        overflow: "hidden",
    });
    const content = panel.firstElementChild as HTMLElement;
    const width = `${String(content.offsetWidth)}px`;
    const forward =
        from.trigger.compareDocumentPosition(trigger) &
        Node.DOCUMENT_POSITION_FOLLOWING;
    const offset = forward ? slide : -slide;
    const across = isRtl(panel) ? -offset : offset;

    panel.animate(
        [
            frame(from),
            frame({
                left: panel.offsetLeft,
                top: panel.offsetTop,
                width: panel.offsetWidth,
                height: panel.offsetHeight,
            }),
        ],
        timing,
    );
    content.animate(
        [
            {
                width,
                opacity: 0,
                translate:
                    orientation === "horizontal"
                        ? `${String(across)}px 0`
                        : `0 ${String(offset)}px`,
            },
            { width, opacity: 1, translate: "0 0" },
        ],
        timing,
    );
}

/**
 * Renders the panel of an item, under its trigger or beside it, inside the
 * window. It is in the page while it is closed too, hidden, so a search engine
 * finds its links. A press on a link in it closes it.
 *
 * With `width` it is a mega menu: as wide as the whole menu or the window. Lay it
 * out with `NavigationMenuColumns`, and put your logo and buttons beside the
 * list, inside the `NavigationMenu`, so the panel lines up with them.
 *
 * @throws {Error} When it is not inside a `NavigationMenuItem`.
 * @example
 * <NavigationMenuContent>
 *     <NavigationMenuLink href="/editor">Editor</NavigationMenuLink>
 * </NavigationMenuContent>
 *
 * <NavigationMenuContent width="menu">
 *     <NavigationMenuColumns>
 *         <NavigationMenuGroup title="Forms">
 *             <NavigationMenuLink href="/input">Input</NavigationMenuLink>
 *         </NavigationMenuGroup>
 *     </NavigationMenuColumns>
 * </NavigationMenuContent>
 * @see {@link NavigationMenuTrigger}
 */
export function NavigationMenuContent({
    width: widthProp = "auto",
    align = "start",
    className,
    children,
    onClick,
    onKeyDown,
    onPointerEnter,
    onPointerLeave,
    ref,
    ...props
}: NavigationMenuContentPropsType): ReactElement {
    const menu = useNavigationMenu("NavigationMenuContent");
    const { item, contentId, trigger } = useItem("NavigationMenuContent");
    const open = menu.value === item;
    const [panel, setPanel] = useState<HTMLElement | null>(null);
    const [preview, setPreview] = useState<string>();
    const across = menu.orientation === "horizontal";
    const width = across ? widthProp : "auto";

    // Before `usePopup`, so the panel is measured before it is hidden.
    useLayoutEffect(() => {
        if (!open || panel === null || trigger === null) return undefined;

        return () => {
            menu.keep(
                panel.hasAttribute("data-switching")
                    ? {
                          left: panel.offsetLeft,
                          top: panel.offsetTop,
                          width: panel.offsetWidth,
                          height: panel.offsetHeight,
                          trigger,
                      }
                    : null,
            );
        };
        // `menu` is new on each render, and only its `keep` is used.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, panel, trigger]);

    const popup = usePopup({
        open,
        anchor: width === "auto" ? trigger : menu.nav,
        opener: trigger,
        bar: across ? menu.nav : null,
        side: across ? "bottom" : "end",
        align: width === "auto" ? align : "start",
        gap: width === "screen" ? 0 : 8,
        onClose: menu.close,
        closeOnClickOutside: false,
    });

    // After `usePopup`, so the panel is shown and in its place.
    useLayoutEffect(() => {
        if (!open || panel === null || trigger === null) return;

        const from = menu.take();
        if (from !== null) glide(panel, from, trigger, menu.orientation);
        // Only a panel that opens moves.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, panel, trigger]);

    const { backdrop, nav } = menu;
    useLayoutEffect(() => {
        if (!open || !backdrop || panel === null || nav === null) {
            return undefined;
        }

        const listening = new AbortController();
        const { signal } = listening;
        const page = nav.ownerDocument;
        /** Keeps the dim on the side of the menu the panel is on. */
        const place = (): void => {
            if (!across) return;

            const { top, bottom } = nav.getBoundingClientRect();
            const above = panel.dataset["side"] === "top";
            const { innerHeight } = page.defaultView as Window;
            panel.style.setProperty(
                "--dim-top",
                `${String(above ? 0 : bottom)}px`,
            );
            panel.style.setProperty(
                "--dim-bottom",
                `${String(above ? innerHeight - top : 0)}px`,
            );
        };
        place();
        page.addEventListener("scroll", place, { capture: true, signal });
        page.defaultView?.addEventListener("resize", place, { signal });

        return () => {
            listening.abort();
        };
    }, [across, backdrop, nav, open, panel]);

    return (
        <PanelContext value={{ preview, setPreview }}>
            <Slot {...popup.props}>
                <Slot ref={setPanel}>
                    <div
                        {...props}
                        data-slot="navigation-menu-content"
                        ref={ref}
                        id={contentId}
                        data-switching={menu.switching || undefined}
                        className={cn(
                            popoverClassName(),
                            navigationMenuPartClassName("content"),
                            navigationMenuWidthClassName(width),
                            backdrop && navigationMenuPartClassName("backdrop"),
                            className,
                        )}
                        onClick={(event) => {
                            onClick?.(event);
                            const target = event.target as Element;
                            if (target.closest("a") !== null) menu.close();
                        }}
                        onKeyDown={(event) => {
                            onKeyDown?.(event);
                            focusStopByKey(
                                event.nativeEvent,
                                event.currentTarget,
                            );
                        }}
                        onPointerEnter={(event) => {
                            onPointerEnter?.(event);
                            menu.enter(item, event);
                        }}
                        onPointerLeave={(event) => {
                            onPointerLeave?.(event);
                            menu.leave(event);
                        }}
                    >
                        <div>{children}</div>
                    </div>
                </Slot>
            </Slot>
        </PanelContext>
    );
}

/**
 * Renders a link of the row or of a panel. `active` marks the page that is open
 * with `aria-current`. With `asChild` the link of your router is kept. In a panel
 * it takes a `NavigationMenuIcon`, `NavigationMenuTitle` and
 * `NavigationMenuDescription`.
 *
 * @throws {Error} When it is not inside a `NavigationMenu`.
 * @example
 * <NavigationMenuLink href="/docs" active>Docs</NavigationMenuLink>
 *
 * <NavigationMenuLink asChild>
 *     <NextLink href="/docs">Docs</NextLink>
 * </NavigationMenuLink>
 * @see {@link NavigationMenuContent}
 */
export function NavigationMenuLink(
    props: NavigationMenuLinkPropsType,
): ReactElement {
    useNavigationMenu("NavigationMenuLink");
    const inPanel = useContext(PanelContext) !== null;

    return (
        <PanelLink
            data-slot="navigation-menu-link"
            piece={inPanel ? "panelLink" : "link"}
            {...props}
        />
    );
}

/** A link with the classes of a piece, which shows its preview. */
function PanelLink({
    piece,
    preview,
    className,
    onPointerEnter,
    onFocus,
    ...props
}: NavigationMenuLinkPropsType & {
    /** The piece whose classes it has. */
    readonly piece: NavigationMenuPartType;
}): ReactElement {
    const panel = useContext(PanelContext);
    /** Shows the preview of this link, if it has one. */
    const show = (): void => {
        if (preview !== undefined) panel?.setPreview(preview);
    };

    return (
        <Link
            variant="plain"
            {...(props as LinkPropsType)}
            className={cn(navigationMenuPartClassName(piece), className)}
            onPointerEnter={(event) => {
                onPointerEnter?.(event);
                show();
            }}
            onFocus={(event) => {
                onFocus?.(event);
                show();
            }}
        />
    );
}

/**
 * Renders the columns of a panel: its groups and cards side by side, all as wide,
 * and under each other on a phone. Classes such as
 * `tablet:grid-cols-[1fr_1fr_16rem]` give them other widths.
 *
 * @example
 * <NavigationMenuColumns>
 *     <NavigationMenuGroup title="Forms">
 *         <NavigationMenuLink href="/input">Input</NavigationMenuLink>
 *     </NavigationMenuGroup>
 *     <NavigationMenuCard href="/new">
 *         <NavigationMenuTitle>What is new</NavigationMenuTitle>
 *     </NavigationMenuCard>
 * </NavigationMenuColumns>
 * @see {@link NavigationMenuContent}
 */
export function NavigationMenuColumns({
    className,
    ...props
}: NavigationMenuColumnsPropsType): ReactElement {
    return (
        <div
            data-slot="navigation-menu-columns"
            {...props}
            className={cn(navigationMenuPartClassName("columns"), className)}
        />
    );
}

/**
 * Renders a list of links in a panel, with a title that names it. Each child is
 * one item of the list.
 *
 * @example
 * <NavigationMenuGroup title="Forms" columns="2">
 *     <NavigationMenuLink href="/input">Input</NavigationMenuLink>
 *     <NavigationMenuLink href="/select">Select</NavigationMenuLink>
 * </NavigationMenuGroup>
 * @see {@link NavigationMenuColumns}
 */
export function NavigationMenuGroup({
    title,
    columns = "1",
    className,
    children,
    ...props
}: NavigationMenuGroupPropsType): ReactElement {
    const id = useId();
    const titled = isDrawn(title);

    return (
        <div
            data-slot="navigation-menu-group"
            {...props}
            className={cn(navigationMenuPartClassName("group"), className)}
        >
            {titled && (
                <p
                    id={id}
                    className={navigationMenuPartClassName("groupTitle")}
                >
                    {title}
                </p>
            )}
            <ul
                data-slot="navigation-menu-group-list"
                aria-labelledby={titled ? id : undefined}
                className={navigationMenuGroupClassName(columns)}
            >
                {Children.map(children, (child) =>
                    // A link behind a condition that is not met is no item.
                    child === null ||
                    child === undefined ||
                    typeof child === "boolean" ? null : (
                        <li data-slot="navigation-menu-group-item">{child}</li>
                    ),
                )}
            </ul>
        </div>
    );
}

/**
 * Renders the box of an icon at the start of a link in a panel. A screen reader
 * skips it.
 *
 * @example
 * <NavigationMenuLink href="/input">
 *     <NavigationMenuIcon><TextCursorInput /></NavigationMenuIcon>
 *     <NavigationMenuTitle>Input</NavigationMenuTitle>
 *     <NavigationMenuDescription>A line of text.</NavigationMenuDescription>
 * </NavigationMenuLink>
 * @see {@link NavigationMenuLink}
 */
export function NavigationMenuIcon({
    className,
    ...props
}: NavigationMenuIconPropsType): ReactElement {
    return (
        <span
            aria-hidden="true"
            {...props}
            data-slot="navigation-menu-icon"
            className={cn(navigationMenuPartClassName("icon"), className)}
        />
    );
}

/**
 * Renders the main words of a link or a card in a panel, and a Badge after them.
 *
 * @example
 * <NavigationMenuTitle>Drawer <Badge>New</Badge></NavigationMenuTitle>
 * @see {@link NavigationMenuDescription}
 */
export function NavigationMenuTitle({
    className,
    ...props
}: NavigationMenuTitlePropsType): ReactElement {
    return (
        <span
            {...props}
            data-slot="navigation-menu-title"
            className={cn(navigationMenuPartClassName("title"), className)}
        />
    );
}

/**
 * Renders the quieter line under the title of a link or a card in a panel.
 *
 * @example
 * <NavigationMenuDescription>A line of text.</NavigationMenuDescription>
 * @see {@link NavigationMenuTitle}
 */
export function NavigationMenuDescription({
    className,
    ...props
}: NavigationMenuDescriptionPropsType): ReactElement {
    return (
        <span
            {...props}
            // Last, because a class looks for it.
            data-slot="navigation-menu-description"
            className={cn(
                navigationMenuPartClassName("description"),
                className,
            )}
        />
    );
}

/**
 * Renders a link that stands out in a panel, as a card with a picture. With
 * `asChild` the link of your router is kept.
 *
 * @throws {Error} When it is not inside a `NavigationMenu`.
 * @example
 * <NavigationMenuCard href="/releases">
 *     <NavigationMenuCardMedia><Background /></NavigationMenuCardMedia>
 *     <NavigationMenuTitle>What is new</NavigationMenuTitle>
 *     <NavigationMenuDescription>See the release.</NavigationMenuDescription>
 * </NavigationMenuCard>
 * @see {@link NavigationMenuCardMedia}
 */
export function NavigationMenuCard(
    props: NavigationMenuCardPropsType,
): ReactElement {
    useNavigationMenu("NavigationMenuCard");

    return (
        <PanelLink data-slot="navigation-menu-card" piece="card" {...props} />
    );
}

/**
 * Renders the picture of a card, up to its edges. It is decoration, so a screen
 * reader skips it, and it takes the height the card has left.
 *
 * @example
 * <NavigationMenuCardMedia><Background /></NavigationMenuCardMedia>
 * @see {@link NavigationMenuCard}
 */
export function NavigationMenuCardMedia({
    className,
    ...props
}: NavigationMenuCardMediaPropsType): ReactElement {
    return (
        <span
            data-slot="navigation-menu-card-media"
            aria-hidden="true"
            {...props}
            className={cn(navigationMenuPartClassName("cardMedia"), className)}
        />
    );
}

/**
 * Renders the strip along the bottom of a panel, for the links that fit no group.
 * It is the last thing in the panel.
 *
 * @example
 * <NavigationMenuFooter>
 *     <NavigationMenuLink href="/components">See them all</NavigationMenuLink>
 * </NavigationMenuFooter>
 * @see {@link NavigationMenuContent}
 */
export function NavigationMenuFooter({
    className,
    ...props
}: NavigationMenuFooterPropsType): ReactElement {
    return (
        <div
            data-slot="navigation-menu-footer"
            {...props}
            className={cn(navigationMenuPartClassName("footer"), className)}
        />
    );
}

/**
 * Renders the place where a panel shows more about the link that is pointed at.
 * It is as large as its largest preview, so the panel keeps its size. A phone has
 * no pointer, so it is left out there.
 *
 * @throws {Error} When it is not inside a `NavigationMenuContent`.
 * @example
 * <NavigationMenuLink href="/chat" preview="chat">Chat</NavigationMenuLink>
 *
 * <NavigationMenuPreviews defaultValue="chat">
 *     <NavigationMenuPreview value="chat">Hello</NavigationMenuPreview>
 * </NavigationMenuPreviews>
 * @see {@link NavigationMenuPreview}
 */
export function NavigationMenuPreviews({
    defaultValue,
    className,
    ...props
}: NavigationMenuPreviewsPropsType): ReactElement {
    const panel = useContext(PanelContext);
    if (panel === null) {
        throw new Error("NavigationMenuPreviews must be inside a NavigationMenuContent.");
    }

    return (
        <PreviewContext value={panel.preview ?? defaultValue}>
            <div
                data-slot="navigation-menu-previews"
                {...props}
                className={cn(
                    navigationMenuPartClassName("previews"),
                    className,
                )}
            />
        </PreviewContext>
    );
}

/**
 * Renders one preview, which fades in for the links whose `preview` is its
 * `value`.
 *
 * @throws {Error} When it is not inside a `NavigationMenuPreviews`.
 * @example
 * <NavigationMenuPreview value="chat">Hello</NavigationMenuPreview>
 * @see {@link NavigationMenuPreviews}
 */
export function NavigationMenuPreview({
    value,
    className,
    ...props
}: NavigationMenuPreviewPropsType): ReactElement {
    const shown = useContext(PreviewContext);
    if (shown === null) {
        throw new Error("NavigationMenuPreview must be inside a NavigationMenuPreviews.");
    }

    return (
        <div
            data-slot="navigation-menu-preview"
            {...props}
            data-state={shown === value ? "open" : "closed"}
            className={cn(navigationMenuPartClassName("preview"), className)}
        />
    );
}
