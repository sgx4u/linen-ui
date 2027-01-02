/**
 * The Sidebar's Definition. A collapsed Sidebar is told by `data-collapsed` on
 * it, so what is in it needs no code to follow.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** A value of the Sidebar's `side` Prop. */
export type SidebarSideType = keyof typeof sideClasses;
/** A value of the Sidebar's `variant` Prop. */
export type SidebarVariantType = keyof typeof variantClasses;
/** A value of the Sidebar's `collapsible` Prop. */
export type SidebarCollapsibleType =
    (typeof sidebarProps.collapsible.values)[number];
/** A piece of a Sidebar. */
export type SidebarPartType = keyof typeof partClasses;

const sideClasses = { start: "", end: "order-last" } as const;

// A floating one has its margin beside the icons, so it is wider for them.
const variantClasses = {
    sidebar: "",
    floating: "data-[collapsed=icon]:w-[calc(var(--sidebar-collapsed-width)+1rem+2px)]",
    inset: "",
} as const;

const sidebarClasses = {
    base: "group/sidebar sticky top-0 z-10 flex max-h-svh min-h-0 w-(--sidebar-width) shrink-0 flex-col transition-[width] duration-slow ease-appear data-[collapsed=icon]:w-(--sidebar-collapsed-width) data-[collapsed=offcanvas]:w-0 motion-reduce:transition-none",
    variants: { side: sideClasses, variant: variantClasses },
};

const panelClasses = {
    base: "flex w-(--sidebar-width) shrink-0 flex-col text-foreground transition-[width,visibility] duration-slow ease-appear group-data-[collapsed=icon]/sidebar:w-(--sidebar-collapsed-width) group-data-[collapsed=offcanvas]/sidebar:invisible motion-reduce:transition-none",
    variants: {
        side: { start: "", end: "" },
        variant: {
            sidebar: "bg-background",
            floating: "m-2 w-[calc(var(--sidebar-width)-1rem)] rounded-xl border bg-background shadow-sm group-data-[collapsed=icon]/sidebar:w-[calc(var(--sidebar-collapsed-width)+2px)]",
            inset: "",
        },
    },
    conditionals: [
        { when: { variant: "sidebar", side: "start" }, apply: "border-e" },
        { when: { variant: "sidebar", side: "end" }, apply: "border-s" },
    ],
} as const;

const partClasses = {
    provider: "flex h-full min-h-0 w-full min-w-0",
    clip: "flex min-h-0 flex-1 justify-end overflow-hidden group-data-[side=end]/sidebar:justify-start",
    sheet: "w-(--sidebar-width) max-w-[85vw] bg-background",
    sheetPanel: "flex h-full min-h-0 flex-col",
    close: "sr-only focus-visible:not-sr-only focus-visible:absolute focus-visible:inset-e-2 focus-visible:bottom-2",
    header: "flex flex-col gap-2 p-2",
    content: "flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto overscroll-contain focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary",
    footer: "flex flex-col gap-2 p-2",
    group: "relative flex flex-col p-2",
    groupLabel: "flex h-6 shrink-0 items-center overflow-hidden px-2 text-xs font-medium whitespace-nowrap text-muted-foreground group-data-[collapsed=icon]/sidebar:sr-only",
    groupAction: "absolute inset-e-3 top-2 size-6 group-data-[collapsed=icon]/sidebar:hidden",
    menu: "flex min-w-0 flex-col gap-0.5",
    menuItem: "group/menu-item relative",
    menuButton: "flex h-8 w-full min-w-0 cursor-pointer items-center gap-2 overflow-hidden rounded-md px-2 text-start text-sm whitespace-nowrap text-foreground group-has-data-[slot=sidebar-menu-action]/menu-item:pe-8 group-has-data-[slot=sidebar-menu-badge]/menu-item:pe-8 group-has-data-[slot=sidebar-menu-action]/menu-item:group-has-data-[slot=sidebar-menu-badge]/menu-item:pe-14 group-data-[collapsed=icon]/sidebar:w-8 group-data-[collapsed=icon]/sidebar:pe-2! hover:bg-muted-accent group-data-[variant=inset]/sidebar:hover:bg-muted-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:pointer-events-none disabled:opacity-50 data-active:bg-muted-light data-active:font-medium group-data-[variant=inset]/sidebar:data-active:bg-muted [&>span]:truncate [&>svg]:size-4 [&>svg]:shrink-0",
    menuAction: "absolute inset-e-1 top-1 size-6 group-data-[collapsed=icon]/sidebar:hidden",
    menuBadge: "pointer-events-none absolute inset-e-2 top-2 text-xs/4 text-muted-foreground tabular-nums group-has-data-[slot=sidebar-menu-action]/menu-item:inset-e-8 group-data-[collapsed=icon]/sidebar:hidden",
    menuSub: "ms-4 mt-0.5 flex min-w-0 flex-col gap-0.5 border-s ps-2 group-data-[collapsed=icon]/sidebar:hidden",
    title: "truncate px-2 py-1 text-sm font-semibold group-data-[collapsed=icon]/sidebar:sr-only",
    letter: "w-4 shrink-0 text-center font-medium",
    page: "flex min-w-0 flex-col gap-4 p-4 *:data-[slot=sidebar-trigger]:self-start",
    menuSubItem: "relative",
    menuSubButton: "flex h-8 w-full min-w-0 cursor-pointer items-center gap-2 overflow-hidden rounded-md px-2 text-start text-sm whitespace-nowrap text-muted-foreground hover:bg-muted-accent hover:text-foreground group-data-[variant=inset]/sidebar:hover:bg-muted-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:pointer-events-none disabled:opacity-50 data-active:bg-muted-light data-active:text-foreground group-data-[variant=inset]/sidebar:data-active:bg-muted [&>span]:truncate [&>svg]:size-4 [&>svg]:shrink-0",
    menuSkeleton: "flex h-8 items-center gap-2 overflow-hidden px-2",
    skeletonIcon: "size-4 shrink-0",
    skeletonText: "h-3.5 max-w-32 flex-1 group-data-[collapsed=icon]/sidebar:hidden",
    rail: "absolute inset-y-0 w-2 cursor-pointer group-data-[collapsed=offcanvas]/sidebar:visible group-data-[collapsible=none]/sidebar:hidden group-data-[side=end]/sidebar:inset-s-0 group-data-[collapsed=offcanvas]/sidebar:group-data-[side=end]/sidebar:-inset-s-2 group-data-[side=start]/sidebar:inset-e-0 group-data-[collapsed=offcanvas]/sidebar:group-data-[side=start]/sidebar:-inset-e-2 after:absolute after:inset-y-0 after:inset-s-[calc(50%-1px)] after:w-0.5 hover:after:bg-muted-foreground forced-colors:hover:after:bg-[CanvasText]",
    icon: "size-4 rtl:-scale-x-100",
    inset: "flex min-h-0 min-w-0 flex-1 flex-col overflow-auto bg-background focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary",
    // What follows the Sidebar of its own provider. A provider inside another has
    // the other level, so the Sidebar of one does not change the Parts of the other.
    providerEven: "group/sidebar-even has-[[data-level=even][data-variant=inset]]:bg-background-light",
    triggerEven: "group-has-[[data-level=even][data-collapsible=none]]/sidebar-even:hidden",
    insetEven: "group-has-[[data-level=even][data-variant=inset]]/sidebar-even:m-2 group-has-[[data-level=even][data-variant=inset]]/sidebar-even:rounded-xl group-has-[[data-level=even][data-variant=inset]]/sidebar-even:border group-has-[[data-level=even][data-variant=inset]]/sidebar-even:shadow-sm",
    providerOdd: "group/sidebar-odd has-[[data-level=odd][data-variant=inset]]:bg-background-light",
    triggerOdd: "group-has-[[data-level=odd][data-collapsible=none]]/sidebar-odd:hidden",
    insetOdd: "group-has-[[data-level=odd][data-variant=inset]]/sidebar-odd:m-2 group-has-[[data-level=odd][data-variant=inset]]/sidebar-odd:rounded-xl group-has-[[data-level=odd][data-variant=inset]]/sidebar-odd:border group-has-[[data-level=odd][data-variant=inset]]/sidebar-odd:shadow-sm",
} as const;

/** The Props of the Sidebar: the source of their values and defaults. */
export const sidebarProps = {
    label: { type: "text", default: "Sidebar" },
    title: { type: "text" },
    links: { type: "text-list", required: true },
    hrefs: { type: "text-list", format: "url" },
    current: { type: "text" },
    defaultOpen: { type: "boolean", default: true },
    shortcut: { type: "text", format: "shortcut", default: "mod+b" },
    breakpoint: { type: "number", default: 768, min: 0 },
    width: { type: "text", default: "16rem" },
    collapsedWidth: { type: "text", default: "3rem" },
    side: {
        type: "enum",
        values: Object.keys(sideClasses) as SidebarSideType[],
        default: "start",
    },
    variant: {
        type: "enum",
        values: Object.keys(variantClasses) as SidebarVariantType[],
        default: "sidebar",
    },
    collapsible: {
        type: "enum",
        values: ["offcanvas", "icon", "none"],
        default: "offcanvas",
    },
    closeLabel: { type: "text", default: "Close" },
} as const;

/**
 * The Sidebar: a column of links at a side of a page, which folds away and is a
 * Sheet on a narrow screen.
 */
export const sidebarDefinition: ComponentDefinitionType<typeof sidebarProps> =
    /* @__PURE__ */ defineComponent({
        name: "Sidebar",
        description: "A column of links that folds away.",
        pattern: "static",
        parts: {
            root: { element: "div" },
            sidebar: {
                element: "aside",
                role: "complementary",
                nameRequired: true,
            },
            header: { element: "div" },
            content: { element: "div" },
            footer: { element: "div" },
            group: { element: "div", role: "group" },
            groupLabel: { element: "div" },
            groupAction: { element: "button", nameRequired: true },
            menu: { element: "ul" },
            menuItem: { element: "li" },
            menuButton: { element: "button", nameRequired: true },
            menuAction: { element: "button", nameRequired: true },
            menuBadge: { element: "span" },
            menuSub: { element: "ul" },
            menuSubItem: { element: "li" },
            menuSubButton: { element: "button", nameRequired: true },
            menuSkeleton: { element: "div" },
            rail: { element: "button" },
            trigger: { element: "button", nameRequired: true },
            inset: { element: "main" },
        },
        children: "any",
        props: sidebarProps,
        nameProp: "label",
        classes: sidebarClasses,
    });

/**
 * Gives the classes of the column of a Sidebar. It is narrow under
 * `data-collapsed`, which is `offcanvas` or `icon`.
 *
 * @example
 * sidebarClassName({ side: "start", variant: "sidebar" });
 * @see {@link sidebarPanelClassName} Gives those of the box in it.
 */
export function sidebarClassName(input: {
    /** The side it is at. */
    readonly side: SidebarSideType;
    /** The variant to draw. */
    readonly variant: SidebarVariantType;
}): string {
    return classNameOf(sidebarClasses, input);
}

/**
 * Gives the classes of the box in a Sidebar, which keeps its width while the
 * column folds, so the words in it do not wrap.
 *
 * @example
 * sidebarPanelClassName({ side: "end", variant: "floating" });
 * @see {@link sidebarClassName} Gives those of the column around it.
 */
export function sidebarPanelClassName(input: {
    /** The side it is at. */
    readonly side: SidebarSideType;
    /** The variant to draw. */
    readonly variant: SidebarVariantType;
}): string {
    return classNameOf(panelClasses, input);
}

/**
 * Gives the classes of one piece of a Sidebar.
 *
 * @example
 * sidebarPartClassName("menuButton");
 * @see {@link sidebarClassName} Gives those of the column.
 */
export function sidebarPartClassName(part: SidebarPartType): string {
    return partClasses[part];
}
