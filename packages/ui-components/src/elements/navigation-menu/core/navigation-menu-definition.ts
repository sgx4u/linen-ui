/**
 * The NavigationMenu's Definition: the main navigation of a website, a row or
 * column of links of which some open a panel of more links.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** A value of the NavigationMenu's `orientation` Prop. */
export type NavigationMenuOrientationType = keyof typeof listClasses;
/** A value of the `width` of a panel of a NavigationMenu. */
export type NavigationMenuWidthType = keyof typeof widthClasses;
/** A value of the `columns` of a NavigationMenuGroup. */
export type NavigationMenuGroupColumnsType = keyof typeof groupClasses;
/** A piece of a NavigationMenu that has classes of its own. */
export type NavigationMenuPartType = keyof typeof partClasses;

const listClasses = {
    horizontal: "flex-row flex-wrap items-center",
    vertical: "flex-col items-stretch",
} as const;

const partClasses = {
    trigger: "inline-flex w-full cursor-pointer items-center justify-between gap-1 rounded-md px-3 py-2 text-sm font-medium text-foreground transition-colors duration-fast hover:bg-muted-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary aria-expanded:bg-muted-accent motion-reduce:transition-none",
    link: "flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-foreground no-underline hover:bg-muted-accent hover:no-underline aria-[current=page]:bg-muted-light aria-[current=page]:no-underline",
    panelLink: "grid min-h-8 content-center gap-x-2 rounded-[calc(var(--radius-xl)-5px)] px-2 py-1 text-sm text-foreground no-underline hover:bg-muted-accent hover:no-underline has-data-[slot=navigation-menu-icon]:grid-cols-[auto_1fr] has-data-[slot=navigation-menu-icon]:items-center aria-[current=page]:bg-muted-light aria-[current=page]:no-underline",
    content: "rounded-xl p-1 ease-slide data-switching:transition-none motion-reduce:duration-0",
    // Stops at the menu, so the menu itself stays bright.
    backdrop: "backdrop:top-(--dim-top,0px) backdrop:bottom-(--dim-bottom,0px) backdrop:h-auto backdrop:bg-transparent backdrop:transition-[background-color,display,overlay] backdrop:transition-discrete backdrop:duration-normal open:backdrop:bg-overlay data-switching:backdrop:transition-none motion-reduce:backdrop:transition-none starting:open:backdrop:bg-transparent",
    columns: "grid gap-4 p-1 tablet:auto-cols-fr tablet:grid-flow-col",
    group: "min-w-0",
    groupTitle: "px-2 py-1 text-xs font-medium text-muted-foreground",
    icon: "flex size-9 shrink-0 items-center justify-center rounded-[calc(var(--radius-md)/2)] border bg-background text-foreground in-[:has(>[data-slot=navigation-menu-description])]:row-span-2 [&_svg]:size-4",
    title: "flex items-center gap-1.5 font-medium",
    description: "text-xs text-pretty text-muted-foreground",
    card: "flex min-w-0 flex-col overflow-hidden rounded-md border bg-background pb-3 text-sm text-foreground no-underline transition-colors duration-fast hover:bg-muted-accent hover:no-underline aria-[current=page]:bg-muted-light aria-[current=page]:no-underline *:data-[slot=navigation-menu-description]:px-3 *:data-[slot=navigation-menu-icon]:mx-3 *:data-[slot=navigation-menu-icon]:mbs-3 *:data-[slot=navigation-menu-title]:px-3 *:data-[slot=navigation-menu-title]:pbs-3 motion-reduce:transition-none",
    cardMedia: "relative min-h-28 flex-1 overflow-hidden",
    footer: "-mx-1 mbs-1 -mbe-1 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t bg-muted-accent p-2 text-sm",
    previews: "hidden min-w-0 overflow-hidden rounded-md bg-muted-accent tablet:grid",
    preview: "col-start-1 row-start-1 min-w-0 transition-[opacity,visibility] duration-normal data-[state=closed]:invisible data-[state=closed]:opacity-0 motion-reduce:transition-none",
} as const;

// A wide panel slides down a little, because it does not belong to one button.
const widthClasses = {
    auto: "",
    menu: "w-(--anchor-width) transition-[opacity,translate,display,overlay] not-open:-translate-y-2 not-open:scale-100 starting:open:-translate-y-2 starting:open:scale-100",
    screen: "left-0! w-full max-w-none rounded-none border-x-0 transition-[opacity,translate,display,overlay] not-open:-translate-y-2 not-open:scale-100 starting:open:-translate-y-2 starting:open:scale-100",
} as const;

const groupClasses = {
    "1": "grid-cols-1",
    "2": "grid-cols-1 gap-x-1 mobile:grid-cols-2",
    "3": "grid-cols-1 gap-x-1 mobile:grid-cols-2 laptop:grid-cols-3",
} as const;

const arrowClasses = {
    horizontal: "size-3.5 shrink-0 transition-[rotate] duration-normal in-aria-expanded:rotate-180 motion-reduce:transition-none",
    vertical: "size-3.5 shrink-0 -rotate-90 transition-[rotate] duration-normal in-aria-expanded:rotate-90 motion-reduce:transition-none rtl:rotate-90 rtl:in-aria-expanded:-rotate-90",
} as const;

const navigationMenuClasses = {
    base: "m-0 flex list-none gap-1 p-0",
    variants: { orientation: listClasses },
};

/** The Props of the NavigationMenu: the source of their values and defaults. */
export const navigationMenuProps = {
    label: { type: "text", default: "Main" },
    orientation: {
        type: "enum",
        values: Object.keys(listClasses) as NavigationMenuOrientationType[],
        default: "horizontal",
    },
    backdrop: { type: "boolean", default: false },
} as const;

/** The widths a panel can have. */
export const navigationMenuWidths: NavigationMenuWidthType[] = Object.keys(
    widthClasses,
) as NavigationMenuWidthType[];

/**
 * The NavigationMenu: the links of a website, some of which open a panel of
 * more links. There is no Prop for the panel that is open, because no
 * NavigationMenuItem Node can say its `value`.
 */
export const navigationMenuDefinition: ComponentDefinitionType<
    typeof navigationMenuProps
> = /* @__PURE__ */ defineComponent({
    name: "NavigationMenu",
    description: "The main navigation of a website.",
    pattern: "static",
    parts: {
        root: { element: "nav", nameRequired: true },
        list: { element: "ul" },
        item: { element: "li" },
        trigger: { element: "button", nameRequired: true },
        content: { element: "div" },
        link: { element: "a", nameRequired: true },
    },
    children: ["NavigationMenuItem"],
    props: navigationMenuProps,
    nameProp: "label",
    classes: navigationMenuClasses,
});

/**
 * Gives the classes of the list of a NavigationMenu, as a row or a column.
 *
 * @example
 * navigationMenuClassName("horizontal");
 * @see {@link navigationMenuPartClassName} Gives those of what is in it.
 */
export function navigationMenuClassName(
    orientation: NavigationMenuOrientationType,
): string {
    return classNameOf(navigationMenuClasses, { orientation });
}

/**
 * Gives the classes of one piece, such as the `trigger`, the `link` in the row,
 * the `panelLink` in a panel, or the `content`, which also needs those of a
 * Popover's layer and of its width.
 *
 * @example
 * navigationMenuPartClassName("trigger");
 * @see {@link navigationMenuClassName} Gives those of the list around them.
 */
export function navigationMenuPartClassName(
    part: NavigationMenuPartType,
): string {
    return partClasses[part];
}

/**
 * Gives the classes of the arrow of a trigger, which turns as the panel opens.
 *
 * @example
 * navigationMenuArrowClassName("vertical");
 * @see {@link navigationMenuPartClassName} Gives those of the trigger.
 */
export function navigationMenuArrowClassName(
    orientation: NavigationMenuOrientationType,
): string {
    return arrowClasses[orientation];
}

/**
 * Gives the classes of a panel for one width: that of what is in it, of the whole
 * menu, or of the window.
 *
 * @example
 * navigationMenuWidthClassName("menu");
 * @see {@link navigationMenuPartClassName} Gives the others of the panel.
 */
export function navigationMenuWidthClassName(
    width: NavigationMenuWidthType,
): string {
    return widthClasses[width];
}

/**
 * Gives the classes of the list of links in a NavigationMenuGroup.
 *
 * @example
 * navigationMenuGroupClassName("2");
 * @see {@link navigationMenuPartClassName} Gives those of its title.
 */
export function navigationMenuGroupClassName(
    columns: NavigationMenuGroupColumnsType,
): string {
    return `m-0 grid list-none content-start p-0 ${groupClasses[columns]}`;
}
