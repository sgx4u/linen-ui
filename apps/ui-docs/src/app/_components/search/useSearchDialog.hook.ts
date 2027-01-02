"use client";

import {
    type ChangeEvent,
    type KeyboardEvent as ReactKeyboardEvent,
    useDeferredValue,
    useEffect,
    useRef,
    useState,
} from "react";
import { useRouter } from "next/navigation";

import type { SearchEntryType, SearchIndexType } from "./search.type";

import { DIALOG_IDS } from "@/app/_constants/dialog.constant";
import { URL_STATES } from "@/app/_url/url-states.constant";
import { ELEMENTS_TITLE, sidebarData } from "@/app/docs/_data/sidebar.data";

import { replaceUrl } from "@/app/_url/replace-url.util";
import { useDialogStore } from "@/app/_store/dialog.store";
import { searchEntries, toSearchEntries } from "./search.util";

/** Kept while the page is open, so the index is fetched once. */
let cachedEntries: Array<SearchEntryType> | undefined;

/** Results under a title. Those of a search have none. */
type SearchGroupType = {
    title: string;
    /** The place of its first entry among those of all groups. */
    start: number;
    entries: Array<SearchEntryType>;
};

/** The pages to pick from before anything is typed, as in the sidebar. */
const ALL_PAGES: Array<SearchGroupType> = sidebarData.map((group, index) => ({
    title: group.title,
    start: sidebarData
        .slice(0, index)
        .reduce((count, { items }) => count + items.length, 0),
    entries: group.items.map(({ title, href }) => ({
        badge: group.title === ELEMENTS_TITLE ? "Component" : "Page",
        title,
        context: "",
        href,
        words: "",
    })),
}));

/** Loads what the search looks through. Throws when the server fails. */
async function fetchEntries(): Promise<Array<SearchEntryType>> {
    const response = await fetch("/search-index.json");
    if (!response.ok)
        throw new Error(`The server answered ${response.status}.`);

    return toSearchEntries((await response.json()) as SearchIndexType);
}

/** Gives the results of a text, or every page for an empty one. */
function findGroups(
    text: string,
    entries: Array<SearchEntryType>,
): Array<SearchGroupType> {
    if (text.trim() === "") return ALL_PAGES;

    return [{ title: "", start: 0, entries: searchEntries(text, entries) }];
}

/** Holds the state of the search: the query, its results and the marked row. */
export function useSearchDialog() {
    const router = useRouter();

    const isOpen = useDialogStore((state) =>
        state.isDialogOpen(DIALOG_IDS.SEARCH.OPEN),
    );

    const [markedIndex, setMarkedIndex] = useState(0);
    const [query, setQuery] = useState("");
    const [entries, setEntries] = useState(() => cachedEntries);
    const [hasFailed, setHasFailed] = useState(false);

    const markedRowRef = useRef<HTMLButtonElement | null>(null);
    const inputRef = useRef<HTMLInputElement | null>(null);

    // Typing stays quick while the results of a long index follow.
    const searched = useDeferredValue(query);
    const groups = findGroups(searched, entries ?? []);
    const rows = groups.flatMap((group) => group.entries);
    const marked = Math.min(markedIndex, Math.max(rows.length - 1, 0));

    // The index is loaded when the search first opens, not with every page.
    useEffect(() => {
        if (!isOpen || cachedEntries) return undefined;

        let isCancelled = false;

        fetchEntries()
            .then((loaded) => {
                // Kept when the search is closed by now, for the next time.
                cachedEntries = loaded;
                setEntries(loaded);
            })
            .catch((error: unknown) => {
                if (isCancelled) return;
                setHasFailed(true);
                console.error("The search index failed to load.", error);
            });

        return (): void => {
            isCancelled = true;
            setHasFailed(false);
        };
    }, [isOpen]);

    // The updates are in a timer, so they are not made during the effect.
    useEffect(() => {
        if (!isOpen) return undefined;

        const timerId = setTimeout(() => {
            setQuery("");
            setMarkedIndex(0);
            inputRef.current?.focus();
        }, 50);

        return (): void => clearTimeout(timerId);
    }, [isOpen]);

    // New results mark their first row, which a list scrolled by hand can hide.
    useEffect(() => {
        markedRowRef.current?.scrollIntoView({ block: "nearest" });
    }, [marked, searched]);

    /** Closes the search and opens a page. */
    const openPage = (href: string): void => {
        useDialogStore.getState().closeDialog();
        void replaceUrl(URL_STATES.SEARCH.close);
        router.push(href);
    };

    const handleInputKeyDown = (
        event: ReactKeyboardEvent<HTMLInputElement>,
    ): void => {
        // The keys that pick a word in an input method are not for the list.
        if (event.nativeEvent.isComposing) return;

        if (event.key === "Enter") {
            event.preventDefault();
            // The rows can still be those of the text before the last keys.
            const row =
                searched === query
                    ? rows[marked]
                    : findGroups(query, entries ?? [])[0]?.entries[0];
            if (row) openPage(row.href);
        } else if (rows.length === 0) {
            return;
        } else if (event.key === "ArrowDown") {
            event.preventDefault();
            setMarkedIndex(Math.min(marked + 1, rows.length - 1));
        } else if (event.key === "ArrowUp") {
            event.preventDefault();
            setMarkedIndex(Math.max(marked - 1, 0));
        }
    };

    const handleOpenChange = (nextOpen: boolean): void => {
        if (nextOpen) return;

        useDialogStore.getState().closeDialog();
        void replaceUrl(URL_STATES.SEARCH.close);
    };

    const handleQueryChange = (event: ChangeEvent<HTMLInputElement>): void => {
        setQuery(event.target.value);
        setMarkedIndex(0);
    };

    return {
        handleInputKeyDown,
        handleOpenChange,
        handleQueryChange,
        openPage,

        groups,
        hasFailed,
        inputRef,
        isLoading: entries === undefined && !hasFailed,
        isOpen,
        marked,
        markedRowRef,
        query,
        rowCount: rows.length,
    };
}
