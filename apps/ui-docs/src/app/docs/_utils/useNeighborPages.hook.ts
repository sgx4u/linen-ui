import { usePathname } from "next/navigation";

import type { NavLinksType } from "@/app/_components/navigation/nav-links.type";

import { URLS } from "@/constants/url.constant";
import {
    elementGroups,
    ELEMENTS_TITLE,
    sidebarData,
} from "../_data/sidebar.data";

import { useComponentsViewStore } from "@/app/_store/components-view.store";
import { useIsBrowser } from "./useIsBrowser.hook";

type PageLinkType = NavLinksType["items"][number];

/** Finds the pages before and after the open one, in the order of the sidebar. */
export function useNeighborPages(): {
    previous: PageLinkType | undefined;
    next: PageLinkType | undefined;
    /**
     * Hides the links when the reader wants the groups, until the browser knows
     * it: the server does not know the choice.
     */
    className: string | undefined;
} {
    const pathname = usePathname();
    const isGrouped = useComponentsViewStore((state) => state.isSidebarGrouped);
    const isReady = useIsBrowser();

    const groups =
        isReady && isGrouped
            ? [
                  ...sidebarData.filter(
                      ({ title }) => title !== ELEMENTS_TITLE,
                  ),
                  ...elementGroups,
              ]
            : sidebarData;
    const links = groups.flatMap((group) => group.items);
    const index = links.findIndex(
        ({ href }) => href === `${URLS.BASE}${pathname}`,
    );

    return {
        previous: links[index - 1],
        next: links[index + 1],
        className: isReady
            ? undefined
            : "in-data-[sidebar-view=grouped]:invisible",
    };
}
