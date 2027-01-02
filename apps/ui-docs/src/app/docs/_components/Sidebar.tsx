"use client";

import {
    type ComponentPropsWithRef,
    Fragment,
    type JSX,
    useEffect,
    useRef,
    useState,
} from "react";
import { usePathname } from "next/navigation";
import { MenuIcon } from "lucide-react";

import { cn } from "linen-ui";

import type { NavLinksType } from "@/app/_components/navigation/nav-links.type";

import { navLinks } from "@/app/_components/navigation/nav-links.data";
import {
    elementGroups,
    ELEMENTS_TITLE,
    sidebarData,
} from "../_data/sidebar.data";

import { useComponentsViewStore } from "@/app/_store/components-view.store";
import { useDialogStore } from "@/app/_store/dialog.store";
import { useIsBrowser } from "../_utils/useIsBrowser.hook";

import { SearchTrigger } from "@/app/_components/search/SearchTrigger";
import { SiteLink } from "@/app/_components/site/SiteLink";
import { SiteText } from "@/app/_components/site/SiteText";
import { Button } from "@/components/ui/button";
import { ClickAwayListener } from "@/components/ui/click-away-listener";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Switch } from "@/components/ui/switch";

/** The links of the bar at the top that the groups under them do not have. */
const siteLinks: NavLinksType = {
    ...navLinks,
    items: navLinks.items.filter(({ match }) => !match.startsWith("/docs/")),
};

/** Scrolls a list so that the link to the open page is in the middle, if it is out of view. */
function showOpenPage(list: HTMLElement | null): void {
    const link = list?.querySelector('nav [aria-current="page"]');
    if (!list || !link) return;

    const box = list.getBoundingClientRect();
    const place = link.getBoundingClientRect();
    if (place.top >= box.top && place.bottom <= box.bottom) return;

    list.scrollTop +=
        place.top - box.top - (list.clientHeight - place.height) / 2;
}

/**
 * Renders the box of the links. It hands its element to the ClickAwayListener
 * around it only while it is open, so a closed one is no layer over a dialog.
 */
function SidebarPanel({
    isOpen,
    ref,
    ...props
}: ComponentPropsWithRef<"aside"> & {
    /** Whether the box is over the page. */
    isOpen: boolean;
}): JSX.Element {
    return <aside {...props} ref={isOpen ? ref : undefined} />;
}

/** Renders the links to every page. On a narrow page a button opens them. */
export function Sidebar(): JSX.Element {
    const pathname = usePathname();
    const [isOpen, setIsOpen] = useState(false);
    const [lastPathname, setLastPathname] = useState(pathname);
    if (pathname !== lastPathname) {
        setLastPathname(pathname);
        setIsOpen(false);
    }
    const menuButton = useRef<HTMLButtonElement>(null);
    const isGrouped = useComponentsViewStore((state) => state.isSidebarGrouped);
    const setIsGrouped = useComponentsViewStore(
        (state) => state.setIsSidebarGrouped,
    );
    const isReady = useIsBrowser();
    const list = useRef<HTMLDivElement>(null);

    /** Closes the menu. Focus in it goes back to its button. */
    const closeMenu = (): void => {
        if (list.current?.contains(document.activeElement)) {
            menuButton.current?.focus();
        }
        setIsOpen(false);
    };

    // It runs before the dialog is drawn, so the dialog gives focus back to the
    // button of the menu and not to a link that is out of sight.
    useEffect(() => {
        if (!isOpen) return undefined;

        return useDialogStore.subscribe(({ dialogId }) => {
            if (dialogId !== undefined) closeMenu();
        });
    }, [isOpen]);

    useEffect(() => {
        showOpenPage(list.current);
    }, [pathname, isGrouped, isReady, isOpen]);

    const renderLinks = (items: NavLinksType["items"]): Array<JSX.Element> =>
        items.map((item) => (
            <SiteLink
                key={item.title}
                href={item.href}
                onClick={() => setIsOpen(false)}
                active={pathname.endsWith(item.match)}
                activeSide="left"
                className="text-sm"
            >
                {item.title}
            </SiteLink>
        ));

    return (
        <>
            <Button
                ref={menuButton}
                onClick={() => setIsOpen(!isOpen)}
                variant="ghost"
                size="icon-sm"
                aria-label="Menu"
                aria-expanded={isOpen}
                className="fixed top-4 left-2 laptop:hidden"
            >
                <MenuIcon
                    className="size-4 text-muted-foreground"
                    aria-hidden="true"
                />
            </Button>

            <ClickAwayListener opener={menuButton} onClickAway={closeMenu}>
                <SidebarPanel
                    isOpen={isOpen}
                    className={cn(
                        "fixed top-0 bottom-0 z-overlay h-dvh w-72 bg-background shadow-xl transition-all duration-300 laptop:visible laptop:static laptop:z-auto laptop:h-full laptop:min-h-0 laptop:w-full laptop:shadow-none",
                        isOpen ? "left-0" : "invisible -left-full",
                    )}
                >
                    <ScrollArea
                        ref={list}
                        label="Documentation navigation"
                        orientation="vertical"
                        hints
                        className="h-full scrollbar-none p-6"
                    >
                        <SearchTrigger className="mbe-4 w-full justify-between rounded-full tablet:hidden" />

                        {[siteLinks, ...sidebarData].map((group, index) => (
                            <Fragment key={group.title}>
                                <div
                                    className={cn(
                                        "mbs-6 flex items-center justify-between gap-2",
                                        index === 0 && "mbs-0 laptop:hidden",
                                        index === 1 && "laptop:mbs-0",
                                    )}
                                >
                                    <SiteText
                                        as="tag"
                                        className="text-muted-foreground"
                                    >
                                        {group.title}
                                    </SiteText>
                                    {group.title === ELEMENTS_TITLE && (
                                        <label className="flex cursor-pointer items-center gap-1.5 text-xs text-muted-foreground transition-colors select-none hover:text-foreground">
                                            By category
                                            <Switch
                                                name="sidebar-by-category"
                                                size="xs"
                                                checked={isReady && isGrouped}
                                                onCheckedChange={setIsGrouped}
                                            />
                                        </label>
                                    )}
                                </div>

                                <nav
                                    aria-label={group.title}
                                    className={cn(
                                        "ms-3 mbs-3 flex flex-col gap-3.5 ps-1",
                                        index === 0 && "laptop:hidden",
                                        // The server does not know the choice,
                                        // so its list stays out of sight when
                                        // the reader wants the groups.
                                        !isReady &&
                                            group.title === ELEMENTS_TITLE &&
                                            "in-data-[sidebar-view=grouped]:invisible",
                                    )}
                                >
                                    {isReady &&
                                    isGrouped &&
                                    group.title === ELEMENTS_TITLE
                                        ? elementGroups.map(
                                              ({ title, items }, place) => (
                                                  <div
                                                      key={title}
                                                      role="group"
                                                      aria-label={title}
                                                      className={cn(
                                                          "flex flex-col gap-3.5",
                                                          // With the gap it is 24px.
                                                          place > 0 &&
                                                              "mbs-2.5",
                                                      )}
                                                  >
                                                      <p
                                                          aria-hidden="true"
                                                          className="-ms-4 text-sm font-semibold"
                                                      >
                                                          {title}
                                                      </p>
                                                      {renderLinks(items)}
                                                  </div>
                                              ),
                                          )
                                        : renderLinks(group.items)}
                                </nav>
                            </Fragment>
                        ))}
                    </ScrollArea>
                </SidebarPanel>
            </ClickAwayListener>
        </>
    );
}
