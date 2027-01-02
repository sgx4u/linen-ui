/**
 * The Parts of the styled Sidebar: a column at a side of a page, the menu in it
 * and the content beside it. On a narrow screen the column is a Sheet.
 */

import {
    createContext,
    useContext,
    useId,
    useLayoutEffect,
    useRef,
    useState,
    useSyncExternalStore,
    type ComponentPropsWithRef,
    type HTMLAttributes,
    type MouseEvent,
    type ReactElement,
    type Ref,
} from "react";
import { cn } from "linen-ui";
import {
    isAnchorChild,
    isDrawn,
    safeUrl,
    Slot,
    useOverflow,
    useValue,
} from "linen-ui/react";
import { PanelLeft } from "lucide-react";
import {
    sidebarClassName,
    sidebarPanelClassName,
    sidebarPartClassName,
    sidebarProps,
    type SidebarCollapsibleType,
    type SidebarSideType,
    type SidebarVariantType,
} from "../core/sidebar-definition.js";
import { Button } from "../../../elements/button/react/button.js";
import type { ButtonPropsType } from "../../../elements/button/react/button.js";
import { nameFor } from "../../../elements/button/react/name-for.js";
import type { ButtonSizeType } from "../../../elements/button/core/button-definition.js";
import type {
    GhostButtonType,
    SmallIconButtonType,
} from "../../../elements/button/react/button-defaults.js";
import { DialogClose } from "../../../elements/dialog/react/dialog-parts.js";
import { bindShortcut } from "../../../elements/keyboard-shortcut/core/shortcut.js";
import { Sheet, SheetContent } from "../../../elements/sheet/react/sheet.js";
import { Skeleton } from "../../../elements/skeleton/react/skeleton.js";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "../../../elements/tooltip/react/tooltip.js";

/** The Props of a `SidebarProvider`, and every other one of a `div`. */
export type SidebarProviderPropsType = ComponentPropsWithRef<"div"> & {
    /**
     * Whether the Sidebar is unfolded on a wide screen. Giving it controls it.
     */
    readonly open?: boolean | undefined;
    /**
     * Whether it starts unfolded on a wide screen.
     * @defaultValue `true`
     */
    readonly defaultOpen?: boolean | undefined;
    /**
     * Runs when the user asks to fold or unfold it on a wide screen. The Sheet
     * of a narrow screen does not run it.
     */
    readonly onOpenChange?: ((open: boolean) => void) | undefined;
    /**
     * The keys that fold and unfold it from anywhere on the page. A field where
     * text can be formatted keeps them, and so does a wide page whose Sidebar has
     * the `collapsible` `none`. An empty text turns them off.
     * @defaultValue `"mod+b"`
     */
    readonly shortcut?: string | undefined;
    /**
     * The width of the window, in pixels, under which the Sidebar is a Sheet.
     * With `0` it never is.
     * @defaultValue `768`
     */
    readonly breakpoint?: number | undefined;
    /**
     * How wide the Sidebar is, as a CSS length.
     * @defaultValue `"16rem"`
     */
    readonly width?: string | undefined;
    /**
     * How wide it is when it is folded to icons, as a CSS length.
     * @defaultValue `"3rem"`
     */
    readonly collapsedWidth?: string | undefined;
};

/** What `useSidebar` gives. */
export type SidebarStateType = {
    /** Whether the Sidebar shows: unfolded, or its Sheet on a narrow screen. */
    readonly open: boolean;
    /** Asks to show or hide it. */
    readonly setOpen: (open: boolean) => void;
    /** Whether the screen is narrow, so the Sidebar is a Sheet. */
    readonly isMobile: boolean;
    /** Asks for the other of shown and hidden. */
    readonly toggle: () => void;
};

/** The Props of a `Sidebar`, and every other one of an `aside` except `id`. */
export type SidebarPropsType = Omit<
    ComponentPropsWithRef<"aside">,
    "id" | "aria-label"
> & {
    /**
     * The accessible name.
     * @defaultValue `"Sidebar"`
     */
    readonly label?: string | undefined;
    /**
     * The side it is at. `start` is the left, and the right in a page that reads
     * right to left. `end` is the other one.
     * @defaultValue `"start"`
     */
    readonly side?: SidebarSideType | undefined;
    /**
     * The look: a column with a line, a `floating` card, or `inset`, where the
     * content beside it is the card.
     * @defaultValue `"sidebar"`
     */
    readonly variant?: SidebarVariantType | undefined;
    /**
     * How it folds: out of sight, to its `icon`s, or `none`.
     * @defaultValue `"offcanvas"`
     */
    readonly collapsible?: SidebarCollapsibleType | undefined;
    /**
     * The name of the button that closes the Sheet of a narrow screen.
     * @defaultValue `"Close"`
     */
    readonly closeLabel?: string | undefined;
};

/** The Props of `SidebarHeader`, `SidebarContent` and `SidebarFooter`. */
export type SidebarSectionPropsType = ComponentPropsWithRef<"div">;

/** The Props of a `SidebarGroup`, and every other one of a `div`. */
export type SidebarGroupPropsType = ComponentPropsWithRef<"div"> & {
    /** The words over the group, which name it. */
    readonly label?: string | undefined;
};

/** The Props of a `SidebarGroupLabel`: those of a `div`, except `id`. */
export type SidebarGroupLabelPropsType = Omit<
    ComponentPropsWithRef<"div">,
    "id"
>;

/**
 * The Props of `SidebarGroupAction` and `SidebarMenuAction`: those of a Button,
 * with a name.
 */
export type SidebarActionPropsType = Omit<ButtonPropsType, "variant" | "size"> &
    GhostButtonType & {
        /**
         * The size, one of those of a Button.
         * @defaultValue `"icon-xs"`
         */
        readonly size?: ButtonSizeType;
        /** The accessible name, as it shows an icon alone. */
        readonly "aria-label": string;
    };

/** The Props of a `SidebarMenu` and a `SidebarMenuSub`: those of a `ul`. */
export type SidebarMenuPropsType = ComponentPropsWithRef<"ul">;

/** The Props of a `SidebarMenuItem` and a `SidebarMenuSubItem`: of an `li`. */
export type SidebarMenuItemPropsType = ComponentPropsWithRef<"li">;

/** The Props of a `SidebarMenuSubButton`, and every other one of an element. */
export type SidebarMenuSubButtonPropsType = HTMLAttributes<HTMLElement> & {
    /** Receives the element that is drawn. */
    readonly ref?: Ref<HTMLElement> | undefined;
    /**
     * Where it goes, which makes it a link. A URL that can run script is left
     * out.
     */
    readonly href?: string | undefined;
    /** Where a link opens, such as `_blank`. */
    readonly target?: string | undefined;
    /** How a link relates to its destination. */
    readonly rel?: string | undefined;
    /**
     * Whether it is the current one. A link then has `aria-current="page"`.
     * @defaultValue `false`
     */
    readonly active?: boolean | undefined;
    /** Whether a button cannot be pressed. */
    readonly disabled?: boolean | undefined;
    /**
     * Puts the look on the single child element, such as the link of a router,
     * in place of drawing one.
     * @defaultValue `false`
     */
    readonly asChild?: boolean | undefined;
};

/** The Props of a `SidebarMenuButton`. */
export type SidebarMenuButtonPropsType = SidebarMenuSubButtonPropsType & {
    /** The words that show beside it while the Sidebar is folded to icons. */
    readonly tooltip?: string | undefined;
};

/** The Props of a `SidebarMenuBadge`: those of a `span`. */
export type SidebarMenuBadgePropsType = ComponentPropsWithRef<"span">;

/** The Props of a `SidebarMenuSkeleton`: those of a `div`. */
export type SidebarMenuSkeletonPropsType = ComponentPropsWithRef<"div">;

/** The Props of a `SidebarRail`: those of a `button`. */
export type SidebarRailPropsType = ComponentPropsWithRef<"button">;

/** The Props of a `SidebarTrigger`: those of a Button. */
export type SidebarTriggerPropsType = Omit<
    ButtonPropsType,
    "variant" | "size"
> &
    GhostButtonType &
    SmallIconButtonType;

/** The Props of a `SidebarInset`: those of a `main`. */
export type SidebarInsetPropsType = ComponentPropsWithRef<"main">;

/** What a provider shares with the Parts inside it. */
type ProviderSharedType = SidebarStateType & {
    /** The id of the Sidebar. */
    readonly id: string;
    /** Which classes its Parts have. A provider inside another has the other ones. */
    readonly level: "Even" | "Odd";
};

/** What a Sidebar shares with the Parts inside it. */
type SidebarSharedType = {
    /** Whether it shows its icons alone. */
    readonly iconOnly: boolean;
    /** The side it is at. */
    readonly side: SidebarSideType;
};

/** What a group shares with its label. */
type GroupSharedType = {
    /** The id of the label. */
    readonly labelId: string;
    /** Tells the group whether a label is drawn. */
    readonly setNamed: (named: boolean) => void;
};

const ProviderContext = createContext<ProviderSharedType | null>(null);
const SidebarContext = createContext<SidebarSharedType>({
    iconOnly: false,
    side: "start",
});
const GroupContext = createContext<GroupSharedType | null>(null);

/**
 * Gives what the provider around a Part shares.
 *
 * @throws {Error} When `part` is not inside a `SidebarProvider`.
 */
function useProvider(part: string): ProviderSharedType {
    const provider = useContext(ProviderContext);
    if (provider === null) {
        throw new Error(`${part} must be inside a SidebarProvider.`);
    }

    return provider;
}

/** Whether the window is narrower than `width` pixels. A server says no. */
function useNarrowerThan(width: number): boolean {
    const query = `(width < ${String(width)}px)`;

    return useSyncExternalStore(
        (onChange) => {
            const list = matchMedia(query);
            list.addEventListener("change", onChange);

            return () => {
                list.removeEventListener("change", onChange);
            };
        },
        () => matchMedia(query).matches,
        () => false,
    );
}

/**
 * Holds the state of a Sidebar, and lays it and the content beside it in a row.
 * It is as high as the box around it. To fill a page, give it `min-h-svh`: the
 * Sidebar then stays in view as the page scrolls.
 *
 * @throws {Error} When `shortcut` is not empty, and not modifiers and one key.
 * @example
 * <SidebarProvider className="min-h-svh">
 *     <Sidebar>
 *         <SidebarContent>
 *             <SidebarGroup label="Pages">
 *                 <SidebarMenu>
 *                     <SidebarMenuItem>
 *                         <SidebarMenuButton href="/inbox">Inbox</SidebarMenuButton>
 *                     </SidebarMenuItem>
 *                 </SidebarMenu>
 *             </SidebarGroup>
 *         </SidebarContent>
 *     </Sidebar>
 *     <SidebarInset>
 *         <SidebarTrigger />
 *     </SidebarInset>
 * </SidebarProvider>
 * @see {@link useSidebar}
 */
export function SidebarProvider({
    open: openProp,
    defaultOpen = sidebarProps.defaultOpen.default,
    onOpenChange,
    shortcut = sidebarProps.shortcut.default,
    breakpoint = sidebarProps.breakpoint.default,
    width = sidebarProps.width.default,
    collapsedWidth = sidebarProps.collapsedWidth.default,
    className,
    style,
    ...props
}: SidebarProviderPropsType): ReactElement {
    const id = useId();
    const level =
        useContext(ProviderContext)?.level === "Even" ? "Odd" : "Even";
    const [unfolded, setUnfolded] = useValue({
        value: openProp,
        defaultValue: defaultOpen,
        onChange: onOpenChange,
    });
    const isMobile = useNarrowerThan(breakpoint);
    const [sheet, setSheet] = useState(false);
    // A screen that grows leaves no Sheet to open again when it shrinks.
    if (!isMobile && sheet) setSheet(false);
    const open = isMobile ? sheet : unfolded;
    const setOpen = isMobile ? setSheet : setUnfolded;

    /** Asks for the other of shown and hidden. */
    function toggle(): void {
        setOpen(!open);
    }

    const latest = useRef(toggle);
    useLayoutEffect(() => {
        latest.current = toggle;
    });
    useLayoutEffect(() => {
        if (shortcut === "") return;

        return bindShortcut({
            keys: shortcut,
            // A plain text field has no use for a key with Control or Command.
            allowInFields: /\b(?:mod|ctrl|meta)\+/i.test(shortcut),
            // A Sidebar that never folds leaves the keys to the page.
            isEnabled: () =>
                (document.activeElement as HTMLElement | null)
                    ?.isContentEditable !== true &&
                document.getElementById(id)?.dataset["collapsible"] !== "none",
            onShortcut() {
                latest.current();
            },
        });
    }, [id, shortcut]);

    return (
        <ProviderContext value={{ open, setOpen, isMobile, toggle, id, level }}>
            <div
                data-slot="sidebar-provider"
                {...props}
                style={{
                    ["--sidebar-width" as string]: width,
                    ["--sidebar-collapsed-width" as string]: collapsedWidth,
                    ...style,
                }}
                className={cn(
                    sidebarPartClassName("provider"),
                    sidebarPartClassName(`provider${level}`),
                    className,
                )}
            />
        </ProviderContext>
    );
}

/**
 * Gives the state of the Sidebar around it, to show or hide it from your own
 * controls.
 *
 * @throws {Error} When it is not inside a `SidebarProvider`.
 * @example
 * const { toggle } = useSidebar();
 * @see {@link SidebarProvider}
 */
export function useSidebar(): SidebarStateType {
    const { open, setOpen, isMobile, toggle } = useProvider("useSidebar");

    return { open, setOpen, isMobile, toggle };
}

/**
 * Renders the column of a Sidebar, in an `aside`. Folded out of sight, nothing
 * in it takes focus. On a narrow screen it is a Sheet, which a press on a link
 * in it closes. `className` and the other Props go on the column or the Sheet.
 *
 * @throws {Error} When it is not inside a `SidebarProvider`.
 * @example
 * <Sidebar label="Main" collapsible="icon">
 *     <SidebarContent />
 * </Sidebar>
 * @see {@link SidebarProvider}
 */
export function Sidebar({
    label = sidebarProps.label.default,
    side = sidebarProps.side.default,
    variant = sidebarProps.variant.default,
    collapsible = sidebarProps.collapsible.default,
    closeLabel = sidebarProps.closeLabel.default,
    className,
    children,
    onClick,
    ...props
}: SidebarPropsType): ReactElement {
    const { open, setOpen, isMobile, id, level } = useProvider("Sidebar");

    if (isMobile) {
        return (
            <SidebarContext value={{ iconOnly: false, side }}>
                <Sheet open={open} onOpenChange={setOpen}>
                    <SheetContent
                        data-slot="sidebar"
                        {...(props as ComponentPropsWithRef<"dialog">)}
                        id={id}
                        side={side}
                        padding="none"
                        aria-label={label}
                        className={cn(sidebarPartClassName("sheet"), className)}
                        onClick={(event: MouseEvent<HTMLDialogElement>) => {
                            onClick?.(event);
                            const target = event.target as Element;
                            // A router's link prevents the press it follows.
                            if (target.closest("a[href]")) setOpen(false);
                        }}
                    >
                        <div className={sidebarPartClassName("sheetPanel")}>
                            {children}
                        </div>
                        <DialogClose
                            variant="outline"
                            aria-label={closeLabel}
                            className={sidebarPartClassName("close")}
                        />
                    </SheetContent>
                </Sheet>
            </SidebarContext>
        );
    }

    const collapsed = open || collapsible === "none" ? undefined : collapsible;

    return (
        <SidebarContext value={{ iconOnly: collapsed === "icon", side }}>
            <aside
                data-slot="sidebar"
                {...props}
                id={id}
                onClick={onClick}
                aria-label={label}
                data-level={level.toLowerCase()}
                data-side={side}
                data-variant={variant}
                data-collapsible={collapsible}
                data-collapsed={collapsed}
                className={cn(sidebarClassName({ side, variant }), className)}
            >
                <div className={sidebarPartClassName("clip")}>
                    <div
                        data-slot="sidebar-panel"
                        className={sidebarPanelClassName({ side, variant })}
                    >
                        {children}
                    </div>
                </div>
            </aside>
        </SidebarContext>
    );
}

/**
 * Renders what stays at the top of a Sidebar, such as the name of the app.
 *
 * @example
 * <SidebarHeader>Linen UI</SidebarHeader>
 * @see {@link Sidebar}
 */
export function SidebarHeader({
    className,
    ...props
}: SidebarSectionPropsType): ReactElement {
    return (
        <div
            data-slot="sidebar-header"
            {...props}
            className={cn(sidebarPartClassName("header"), className)}
        />
    );
}

/**
 * Renders the middle of a Sidebar, which scrolls.
 *
 * @example
 * <SidebarContent>
 *     <SidebarGroup label="Pages" />
 * </SidebarContent>
 * @see {@link Sidebar}
 */
export function SidebarContent({
    className,
    ...props
}: SidebarSectionPropsType): ReactElement {
    const { ref: box, overflows } = useOverflow();

    return (
        <Slot ref={box}>
            <div
                data-slot="sidebar-content"
                tabIndex={overflows ? 0 : undefined}
                {...props}
                className={cn(sidebarPartClassName("content"), className)}
            />
        </Slot>
    );
}

/**
 * Renders what stays at the bottom of a Sidebar, such as the user.
 *
 * @example
 * <SidebarFooter>Version 1.0.0</SidebarFooter>
 * @see {@link Sidebar}
 */
export function SidebarFooter({
    className,
    ...props
}: SidebarSectionPropsType): ReactElement {
    return (
        <div
            data-slot="sidebar-footer"
            {...props}
            className={cn(sidebarPartClassName("footer"), className)}
        />
    );
}

/**
 * Renders a named part of the menu.
 *
 * @example
 * <SidebarGroup label="Projects">
 *     <SidebarMenu />
 * </SidebarGroup>
 * @see {@link SidebarGroupLabel}, for a label of your own.
 */
export function SidebarGroup({
    label,
    className,
    children,
    ...props
}: SidebarGroupPropsType): ReactElement {
    const labelId = useId();
    const [named, setNamed] = useState(false);

    return (
        <GroupContext value={{ labelId, setNamed }}>
            <div
                data-slot="sidebar-group"
                role="group"
                aria-labelledby={isDrawn(label) || named ? labelId : undefined}
                {...props}
                className={cn(sidebarPartClassName("group"), className)}
            >
                {isDrawn(label) && (
                    <SidebarGroupLabel>{label}</SidebarGroupLabel>
                )}
                {children}
            </div>
        </GroupContext>
    );
}

/**
 * Renders the words that name a group, for content that `label` cannot hold.
 *
 * @throws {Error} When it is not inside a `SidebarGroup`.
 * @example
 * <SidebarGroupLabel>Projects</SidebarGroupLabel>
 * @see {@link SidebarGroup}
 */
export function SidebarGroupLabel({
    className,
    ...props
}: SidebarGroupLabelPropsType): ReactElement {
    const group = useContext(GroupContext);
    if (group === null) {
        throw new Error("SidebarGroupLabel must be inside a SidebarGroup.");
    }
    const { labelId, setNamed } = group;
    useLayoutEffect(() => {
        setNamed(true);

        return () => {
            setNamed(false);
        };
    }, [setNamed]);

    return (
        <div
            data-slot="sidebar-group-label"
            {...props}
            id={labelId}
            className={cn(sidebarPartClassName("groupLabel"), className)}
        />
    );
}

/**
 * Renders a small button at the end of the label of a group.
 *
 * @example
 * <SidebarGroupAction aria-label="Add project">
 *     <Plus aria-hidden="true" />
 * </SidebarGroupAction>
 * @see {@link SidebarGroup}
 */
export function SidebarGroupAction({
    className,
    ...props
}: SidebarActionPropsType): ReactElement {
    return (
        <Button
            data-slot="sidebar-group-action"
            variant="ghost"
            size="icon-xs"
            {...props}
            className={cn(sidebarPartClassName("groupAction"), className)}
        />
    );
}

/**
 * Renders the list of a menu.
 *
 * @example
 * <SidebarMenu>
 *     <SidebarMenuItem />
 * </SidebarMenu>
 * @see {@link SidebarMenuItem}
 */
export function SidebarMenu({
    className,
    ...props
}: SidebarMenuPropsType): ReactElement {
    return (
        <ul
            data-slot="sidebar-menu"
            {...props}
            className={cn(sidebarPartClassName("menu"), className)}
        />
    );
}

/**
 * Renders one row of a menu: its button, and its action or badge.
 *
 * @example
 * <SidebarMenuItem>
 *     <SidebarMenuButton>Inbox</SidebarMenuButton>
 *     <SidebarMenuBadge>4</SidebarMenuBadge>
 * </SidebarMenuItem>
 * @see {@link SidebarMenu}
 */
export function SidebarMenuItem({
    className,
    ...props
}: SidebarMenuItemPropsType): ReactElement {
    return (
        <li
            data-slot="sidebar-menu-item"
            {...props}
            className={cn(sidebarPartClassName("menuItem"), className)}
        />
    );
}

/** Draws the link, button or child of a row of a menu. */
function itemControl({
    href,
    active = false,
    asChild = false,
    disabled,
    children,
    ...props
}: SidebarMenuSubButtonPropsType): ReactElement {
    const url = safeUrl(href, "href");
    const isLink = url !== undefined || (asChild && isAnchorChild(children));
    const shared = {
        ...props,
        "data-active": active || undefined,
        "aria-current":
            active && isLink ? ("page" as const) : props["aria-current"],
    };

    if (asChild) {
        return (
            <Slot {...shared} href={url} disabled={disabled}>
                {children}
            </Slot>
        );
    }
    if (href !== undefined) {
        return (
            <a {...(shared as ComponentPropsWithRef<"a">)} href={url}>
                {children}
            </a>
        );
    }

    return (
        <button
            {...(shared as ComponentPropsWithRef<"button">)}
            type="button"
            disabled={disabled}
        >
            {children}
        </button>
    );
}

/**
 * Renders the control of a row: a link with `href`, else a button. Put the words
 * in a `span` after the icon, so they are cut short, and leave the icon alone
 * while the Sidebar is folded to icons.
 *
 * @example
 * <SidebarMenuButton href="/inbox" tooltip="Inbox" active>
 *     <Inbox aria-hidden="true" />
 *     <span>Inbox</span>
 * </SidebarMenuButton>
 * @see {@link SidebarMenuItem}
 */
export function SidebarMenuButton({
    tooltip,
    className,
    ...props
}: SidebarMenuButtonPropsType): ReactElement {
    const { iconOnly, side } = useContext(SidebarContext);
    const control = itemControl({
        ...{ "data-slot": "sidebar-menu-button" },
        ...props,
        className: cn(sidebarPartClassName("menuButton"), className),
    });
    if (tooltip === undefined) return control;

    // Drawn also while unfolded, so folding does not replace a focused button.
    return (
        <Tooltip>
            {/* Without a name of its own, so the control keeps its own. */}
            <TooltipTrigger {...{ "data-slot": undefined }}>
                {control}
            </TooltipTrigger>
            {iconOnly && (
                <TooltipContent side={side === "start" ? "end" : "start"}>
                    {tooltip}
                </TooltipContent>
            )}
        </Tooltip>
    );
}

/**
 * Renders a small button at the end of a row.
 *
 * @example
 * <SidebarMenuAction aria-label="More">
 *     <Ellipsis aria-hidden="true" />
 * </SidebarMenuAction>
 * @see {@link SidebarMenuItem}
 */
export function SidebarMenuAction({
    className,
    ...props
}: SidebarActionPropsType): ReactElement {
    return (
        <Button
            variant="ghost"
            size="icon-xs"
            {...props}
            // The row looks for it, to leave room.
            data-slot="sidebar-menu-action"
            className={cn(sidebarPartClassName("menuAction"), className)}
        />
    );
}

/**
 * Renders a short note at the end of a row, such as a count.
 *
 * @example
 * <SidebarMenuBadge>12</SidebarMenuBadge>
 * @see {@link SidebarMenuItem}
 */
export function SidebarMenuBadge({
    className,
    ...props
}: SidebarMenuBadgePropsType): ReactElement {
    return (
        <span
            {...props}
            // The row looks for it, to leave room.
            data-slot="sidebar-menu-badge"
            className={cn(sidebarPartClassName("menuBadge"), className)}
        />
    );
}

/**
 * Renders the list of rows under a row. It is left out while the Sidebar is
 * folded to icons.
 *
 * @example
 * <SidebarMenuSub>
 *     <SidebarMenuSubItem />
 * </SidebarMenuSub>
 * @see Collapsible, to open and close it.
 */
export function SidebarMenuSub({
    className,
    ...props
}: SidebarMenuPropsType): ReactElement {
    return (
        <ul
            data-slot="sidebar-menu-sub"
            {...props}
            className={cn(sidebarPartClassName("menuSub"), className)}
        />
    );
}

/**
 * Renders one row of a `SidebarMenuSub`.
 *
 * @example
 * <SidebarMenuSubItem>
 *     <SidebarMenuSubButton href="/drafts">Drafts</SidebarMenuSubButton>
 * </SidebarMenuSubItem>
 * @see {@link SidebarMenuSub}
 */
export function SidebarMenuSubItem({
    className,
    ...props
}: SidebarMenuItemPropsType): ReactElement {
    return (
        <li
            data-slot="sidebar-menu-sub-item"
            {...props}
            className={cn(sidebarPartClassName("menuSubItem"), className)}
        />
    );
}

/**
 * Renders the control of a row under a row: a link with `href`, else a button.
 *
 * @example
 * <SidebarMenuSubButton href="/drafts">Drafts</SidebarMenuSubButton>
 * @see {@link SidebarMenuSubItem}
 */
export function SidebarMenuSubButton({
    className,
    ...props
}: SidebarMenuSubButtonPropsType): ReactElement {
    return itemControl({
        ...{ "data-slot": "sidebar-menu-sub-button" },
        ...props,
        className: cn(sidebarPartClassName("menuSubButton"), className),
    });
}

/**
 * Renders the place of a row that is loading. It is hidden from a screen reader,
 * so set `aria-busy` on what holds it.
 *
 * @example
 * <SidebarMenuItem>
 *     <SidebarMenuSkeleton />
 * </SidebarMenuItem>
 * @see {@link SidebarMenuItem}
 */
export function SidebarMenuSkeleton({
    className,
    ...props
}: SidebarMenuSkeletonPropsType): ReactElement {
    return (
        <div
            data-slot="sidebar-menu-skeleton"
            {...props}
            className={cn(sidebarPartClassName("menuSkeleton"), className)}
        >
            <Skeleton
                shape="square"
                className={sidebarPartClassName("skeletonIcon")}
            />
            <Skeleton className={sidebarPartClassName("skeletonText")} />
        </div>
    );
}

/**
 * Renders a thin strip at the edge of a Sidebar, which a click folds or unfolds.
 * It is for the pointer alone, as a `SidebarTrigger` does the same for keys and
 * screen readers. A narrow screen has none, and neither has a Sidebar whose
 * `collapsible` is `none`.
 *
 * @throws {Error} When it is not inside a `SidebarProvider`.
 * @example
 * <Sidebar>
 *     <SidebarContent />
 *     <SidebarRail />
 * </Sidebar>
 * @see {@link SidebarTrigger}
 */
export function SidebarRail({
    onClick,
    className,
    ...props
}: SidebarRailPropsType): ReactElement | null {
    const { isMobile, toggle } = useProvider("SidebarRail");
    if (isMobile) return null;

    return (
        <button
            data-slot="sidebar-rail"
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            {...props}
            className={cn(sidebarPartClassName("rail"), className)}
            onClick={(event) => {
                onClick?.(event);
                if (!event.defaultPrevented) toggle();
            }}
        />
    );
}

/**
 * Renders the Button that shows and hides the Sidebar. Its words name it, and an
 * icon alone is named Toggle sidebar. It does not show on a wide screen where the
 * `collapsible` of the Sidebar is `none`.
 *
 * @throws {Error} When it is not inside a `SidebarProvider`.
 * @example
 * <SidebarTrigger aria-label="Menu" />
 * @see {@link useSidebar}, for a control of your own.
 */
export function SidebarTrigger({
    label,
    children,
    className,
    ...props
}: SidebarTriggerPropsType): ReactElement {
    const { open, isMobile, toggle, id, level } = useProvider("SidebarTrigger");
    const words = isDrawn(children) ? children : label;

    return (
        <Button
            variant="ghost"
            size="icon-sm"
            {...props}
            data-slot="sidebar-trigger"
            aria-label={
                props["aria-label"] ?? nameFor(words, "Toggle sidebar", label)
            }
            className={cn(sidebarPartClassName(`trigger${level}`), className)}
            aria-haspopup={isMobile ? "dialog" : undefined}
            aria-expanded={open}
            aria-controls={id}
            onClick={(event) => {
                toggle();

                return props.onClick?.(event);
            }}
        >
            {isDrawn(words) ? (
                words
            ) : (
                <PanelLeft
                    className={sidebarPartClassName("icon")}
                    aria-hidden="true"
                />
            )}
        </Button>
    );
}

/**
 * Renders the content of the page beside the Sidebar, in a `main`.
 *
 * @example
 * <SidebarInset>
 *     <SidebarTrigger />
 *     Your content
 * </SidebarInset>
 * @see {@link SidebarProvider}
 */
export function SidebarInset({
    className,
    ...props
}: SidebarInsetPropsType): ReactElement {
    const level = useContext(ProviderContext)?.level;
    const { ref: box, overflows } = useOverflow();

    return (
        <Slot ref={box}>
            <main
                data-slot="sidebar-inset"
                tabIndex={overflows ? 0 : undefined}
                {...props}
                className={cn(
                    sidebarPartClassName("inset"),
                    level && sidebarPartClassName(`inset${level}`),
                    className,
                )}
            />
        </Slot>
    );
}
