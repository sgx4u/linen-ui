/**
 * The module of the NavigationMenu: its Parts, arranged from an array of entries. A
 * NavigationMenu and a NavigationMenuItem Node in a Page document render through it.
 */

import type { ReactElement, ReactNode } from "react";
import { isDrawn } from "linen-ui/react";
import type {
    NavigationMenuGroupColumnsType,
    NavigationMenuWidthType,
} from "../../../elements/navigation-menu/core/navigation-menu-definition.js";
import {
    NavigationMenu,
    NavigationMenuColumns,
    NavigationMenuContent,
    NavigationMenuDescription,
    NavigationMenuFooter,
    NavigationMenuGroup,
    NavigationMenuIcon,
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuList,
    NavigationMenuTitle,
    NavigationMenuTrigger,
    type NavigationMenuContentPropsType,
    type NavigationMenuItemPropsType,
    type NavigationMenuPropsType,
} from "../../../elements/navigation-menu/react/navigation-menu.js";

/** The Props of a `NavigationMenuItemModule`: those of a `NavigationMenuItem`, and its words. */
export type NavigationMenuItemModulePropsType = NavigationMenuItemPropsType & {
    /** The words of the link or the button. */
    readonly label: string;
    /** The page it leads to. An entry with a page opens nothing. */
    readonly href?: string | undefined;
    /**
     * Whether its page is the one that is open.
     * @defaultValue `false`
     */
    readonly active?: boolean | undefined;
    /**
     * How wide the panel is: as what is in it, as the whole menu, or as the
     * window.
     * @defaultValue `"auto"`
     */
    readonly width?: NavigationMenuWidthType | undefined;
    /** More Props for the panel. */
    readonly contentProps?: NavigationMenuContentPropsType | undefined;
};

/** One link of a `NavigationMenuModuleGroupType`. */
export type NavigationMenuModuleLinkType = {
    /** The words of the link. */
    readonly label: string;
    /** The page it leads to. */
    readonly href: string;
    /** A quieter line under the words. */
    readonly description?: string | undefined;
    /** An icon at the start, in a box. */
    readonly icon?: ReactNode;
    /**
     * Whether its page is the one that is open.
     * @defaultValue `false`
     */
    readonly active?: boolean | undefined;
};

/** One group of links in a panel of a `NavigationMenuModule`. */
export type NavigationMenuModuleGroupType = {
    /** The words above the links. */
    readonly title: string;
    /**
     * How many columns the links are in on a wide page.
     * @defaultValue `"1"`
     */
    readonly columns?: NavigationMenuGroupColumnsType | undefined;
    /** The links, in order. */
    readonly links: readonly NavigationMenuModuleLinkType[];
};

/** One entry of a `NavigationMenuModule`. */
export type NavigationMenuModuleItemType = Omit<
    NavigationMenuItemModulePropsType,
    "children" | "content"
> & {
    /** The groups of links in the panel, side by side. */
    readonly groups?: readonly NavigationMenuModuleGroupType[] | undefined;
    /** What the panel holds, such as a `NavigationMenuCard`, after the groups. */
    readonly content?: ReactNode;
    /** What the strip along the bottom of the panel holds. */
    readonly footer?: ReactNode;
};

/** The Props of a `NavigationMenuModule`: those of a `NavigationMenu`, and its entries. */
export type NavigationMenuModulePropsType = NavigationMenuPropsType & {
    /** The entries, in order, before the children. */
    readonly items?: readonly NavigationMenuModuleItemType[] | undefined;
};

/**
 * Renders a whole NavigationMenu from an array. An entry with an `href` is a link,
 * and one with `groups` or `content` a button that opens them.
 *
 * @example
 * <NavigationMenuModule
 *     items={[
 *         {
 *             label: "Products",
 *             groups: [
 *                 {
 *                     title: "Build",
 *                     links: [{ label: "Editor", href: "/editor" }],
 *                 },
 *             ],
 *         },
 *         { label: "Prices", href: "/prices" },
 *     ]}
 * />
 * @see {@link NavigationMenu} Composes the Parts by hand.
 */
export function NavigationMenuModule({
    items = [],
    children,
    ...props
}: NavigationMenuModulePropsType): ReactElement {
    return (
        <NavigationMenu {...props}>
            <NavigationMenuList>
                {items.map(({ groups, content, footer, ...item }, place) => (
                    // Two can have one name, here and in the groups and links.
                    <NavigationMenuItemModule key={place} {...item}>
                        {groups === undefined ? (
                            content
                        ) : (
                            <NavigationMenuColumns>
                                {groups.map((group, index) => (
                                    <LinkGroup key={index} {...group} />
                                ))}
                                {content}
                            </NavigationMenuColumns>
                        )}
                        {isDrawn(footer) && (
                            <NavigationMenuFooter>
                                {footer}
                            </NavigationMenuFooter>
                        )}
                    </NavigationMenuItemModule>
                ))}
                {children}
            </NavigationMenuList>
        </NavigationMenu>
    );
}

/** One group of links from its data. */
function LinkGroup({
    links,
    ...group
}: NavigationMenuModuleGroupType): ReactElement {
    return (
        <NavigationMenuGroup {...group}>
            {links.map(
                ({ label, href, description, icon, active = false }, place) => (
                    <NavigationMenuLink key={place} href={href} active={active}>
                        {isDrawn(icon) && (
                            <NavigationMenuIcon>{icon}</NavigationMenuIcon>
                        )}
                        <NavigationMenuTitle>{label}</NavigationMenuTitle>
                        {isDrawn(description) && (
                            <NavigationMenuDescription>
                                {description}
                            </NavigationMenuDescription>
                        )}
                    </NavigationMenuLink>
                ),
            )}
        </NavigationMenuGroup>
    );
}

/**
 * Renders one entry of a NavigationMenu: a link, or a button and its panel.
 *
 * @throws {Error} When it is not inside a `NavigationMenu`.
 * @example
 * <NavigationMenuItemModule label="Prices" href="/prices" />
 * @see {@link NavigationMenuModule} Renders a whole NavigationMenu of them.
 */
export function NavigationMenuItemModule({
    label,
    href,
    active = false,
    width = "auto",
    contentProps,
    children,
    ...root
}: NavigationMenuItemModulePropsType): ReactElement {
    return (
        <NavigationMenuItem {...root}>
            {href !== undefined ? (
                <NavigationMenuLink href={href} active={active}>
                    {label}
                </NavigationMenuLink>
            ) : (
                <>
                    <NavigationMenuTrigger>{label}</NavigationMenuTrigger>
                    <NavigationMenuContent width={width} {...contentProps}>
                        {children}
                    </NavigationMenuContent>
                </>
            )}
        </NavigationMenuItem>
    );
}
