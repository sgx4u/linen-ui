import { create } from "zustand";
import { persist } from "zustand/middleware";

import { APP } from "@/constants/app.constant";

type ComponentsViewStoreType = {
    /** Whether the Components page is in groups. */
    isGrouped: boolean;
    setIsGrouped: (isGrouped: boolean) => void;
    /** Whether the Components page has names only, with no cards. */
    isListView: boolean;
    setIsListView: (isListView: boolean) => void;
    /** Whether the elements in the sidebar are in groups. */
    isSidebarGrouped: boolean;
    setIsSidebarGrouped: (isSidebarGrouped: boolean) => void;
};

/** How the elements are listed. The browser remembers it. */
export const useComponentsViewStore = create<ComponentsViewStoreType>()(
    persist(
        (set) => ({
            isGrouped: true,
            setIsGrouped: (isGrouped: boolean): void => {
                set({ isGrouped });
            },
            isListView: false,
            setIsListView: (isListView: boolean): void => {
                set({ isListView });
            },
            isSidebarGrouped: false,
            setIsSidebarGrouped: (isSidebarGrouped: boolean): void => {
                set({ isSidebarGrouped });
            },
        }),
        { name: APP.COMPONENTS_VIEW_STORAGE_KEY },
    ),
);
