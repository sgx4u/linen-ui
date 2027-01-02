"use client";

import { type JSX, useEffect, useState } from "react";

import { DIALOG_IDS } from "@/app/_constants/dialog.constant";
import { URL_STATES } from "@/app/_url/url-states.constant";

import { replaceUrl } from "@/app/_url/replace-url.util";
import { useDialogStore } from "@/app/_store/dialog.store";
import { loadSearch } from "./load-search.util";

import { toasts } from "@/components/ui/toast";
import { SearchPlaceholder } from "./SearchPlaceholder";

/** Opens the search, or closes it when it is open. */
function toggleSearch(): void {
    const store = useDialogStore.getState();
    if (store.isDialogOpen(DIALOG_IDS.SEARCH.OPEN)) {
        closeSearch();
    } else {
        store.openDialog(DIALOG_IDS.SEARCH.OPEN);
        void replaceUrl(URL_STATES.SEARCH.open);
    }
}

/** Closes the search. */
function closeSearch(): void {
    useDialogStore.getState().closeDialog();
    void replaceUrl(URL_STATES.SEARCH.close);
}

/**
 * Renders the search of the documentation. It listens for its keys on every page,
 * and loads the dialog when it is opened for the first time.
 */
export function Search(): JSX.Element | null {
    const isOpen = useDialogStore((state) =>
        state.isDialogOpen(DIALOG_IDS.SEARCH.OPEN),
    );
    const [Loaded, setLoaded] = useState<() => JSX.Element>();

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent): void => {
            // The button that opens the search takes the same keys.
            if (
                event.defaultPrevented ||
                !(event.metaKey || event.ctrlKey) ||
                event.key.toLowerCase() !== "k"
            )
                return;

            event.preventDefault();
            toggleSearch();
        };

        document.addEventListener("keydown", handleKeyDown);
        return (): void =>
            document.removeEventListener("keydown", handleKeyDown);
    }, []);

    useEffect(() => {
        if (!isOpen || Loaded !== undefined) return;

        loadSearch()
            .then(({ SearchDialog }) => setLoaded(() => SearchDialog))
            .catch((error: unknown) => {
                console.error("The search failed to load.", error);
                closeSearch();
                toasts.add({
                    title: "The search could not be loaded",
                    description: "Check your connection and open it again.",
                    status: "danger",
                });
            });
    }, [isOpen, Loaded]);

    if (Loaded !== undefined) return <Loaded />;

    return isOpen ? <SearchPlaceholder onClose={closeSearch} /> : null;
}
