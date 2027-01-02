/**
 * A whole Sidebar from lists of text, beside its content. A Sidebar Node in a Page
 * document renders through it.
 */

import type { ReactElement } from "react";
import { isDrawn } from "linen-ui/react";
import {
    sidebarPartClassName,
    sidebarProps,
} from "../core/sidebar-definition.js";
import {
    Sidebar,
    SidebarContent,
    SidebarGroup,
    SidebarHeader,
    SidebarInset,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarProvider,
    SidebarTrigger,
    type SidebarPropsType,
    type SidebarProviderPropsType,
} from "./sidebar.js";

/** The Props of a `SidebarModule`: those of its provider and of its `Sidebar`, and its links. */
export type SidebarModulePropsType = Omit<SidebarProviderPropsType, "title"> &
    Pick<
        SidebarPropsType,
        "label" | "side" | "variant" | "collapsible" | "closeLabel"
    > & {
        /** The words at the top of the Sidebar. */
        readonly title?: string | undefined;
        /** The words of the links. */
        readonly links: readonly string[];
        /** Where the links lead, in the order of the `links`. An empty one leads nowhere. */
        readonly hrefs?: readonly string[] | undefined;
        /** The link of the page that is open, by its words or by where it leads. */
        readonly current?: string | undefined;
        /**
         * The accessible name of the button that folds the Sidebar.
         * @defaultValue `"Toggle sidebar"`
         */
        readonly triggerLabel?: string | undefined;
    };

/**
 * Renders a Sidebar with a list of links, and the content of the page beside it: the
 * button that folds it, and the children. Folded to icons, a link shows its first
 * letter. With `collapsible="none"` the button shows on a narrow screen only, where
 * it opens the Sheet.
 *
 * @example
 * <SidebarModule
 *     title="Linen UI"
 *     links={["Home", "Reports"]}
 *     hrefs={["/", "/reports"]}
 *     current="Home"
 * >
 *     The page
 * </SidebarModule>
 * @see {@link SidebarProvider} Composes the Parts by hand, with groups and icons.
 */
export function SidebarModule({
    title,
    links,
    hrefs = [],
    current,
    label,
    side = sidebarProps.side.default,
    variant,
    collapsible,
    closeLabel,
    triggerLabel,
    children,
    ...props
}: SidebarModulePropsType): ReactElement {
    return (
        <SidebarProvider {...props}>
            <Sidebar
                label={label}
                side={side}
                variant={variant}
                collapsible={collapsible}
                closeLabel={closeLabel}
            >
                {isDrawn(title) && (
                    <SidebarHeader>
                        <span className={sidebarPartClassName("title")}>
                            {title}
                        </span>
                    </SidebarHeader>
                )}
                <SidebarContent>
                    <SidebarGroup>
                        <SidebarMenu>
                            {links.map((link, place) => (
                                <SidebarMenuItem key={place}>
                                    <SidebarMenuButton
                                        href={hrefs[place] || undefined}
                                        active={
                                            current !== undefined &&
                                            [link, hrefs[place]].includes(
                                                current,
                                            )
                                        }
                                        tooltip={
                                            collapsible === "icon"
                                                ? link
                                                : undefined
                                        }
                                    >
                                        {collapsible === "icon" ? (
                                            <span
                                                aria-hidden="true"
                                                className={sidebarPartClassName("letter")}
                                            >
                                                {[...link][0]}
                                            </span>
                                        ) : null}
                                        <span>{link}</span>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            ))}
                        </SidebarMenu>
                    </SidebarGroup>
                </SidebarContent>
            </Sidebar>
            <SidebarInset>
                <div className={sidebarPartClassName("page")}>
                    <SidebarTrigger aria-label={triggerLabel} />
                    {children}
                </div>
            </SidebarInset>
        </SidebarProvider>
    );
}
