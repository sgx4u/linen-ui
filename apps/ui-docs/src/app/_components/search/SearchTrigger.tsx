"use client";

import type { JSX } from "react";
import { SearchIcon } from "lucide-react";

import { DIALOG_IDS } from "@/app/_constants/dialog.constant";
import { URL_STATES } from "@/app/_url/url-states.constant";

import { replaceUrl } from "@/app/_url/replace-url.util";
import { useDialogStore } from "@/app/_store/dialog.store";
import { loadSearch } from "./load-search.util";

import { Button } from "@/components/ui/button";
import { KeyboardShortcut } from "@/components/ui/keyboard-shortcut";
import { SiteText } from "@/app/_components/site/SiteText";

type SearchTriggerPropsType = {
    className?: string;
};

/** Renders the button that opens the search. */
export function SearchTrigger({
    className,
}: SearchTriggerPropsType): JSX.Element {
    return (
        <Button
            // It is there by the time of the press, most of the time.
            onPointerEnter={() => void loadSearch().catch(() => undefined)}
            onClick={() => {
                useDialogStore.getState().openDialog(DIALOG_IDS.SEARCH.OPEN);
                void replaceUrl(URL_STATES.SEARCH.open);
            }}
            variant="muted-light"
            size="sm"
            className={className}
        >
            <div className="flex items-center gap-1.5">
                <SearchIcon
                    aria-hidden="true"
                    className="size-4 text-muted-foreground"
                />
                <SiteText
                    as="body-small"
                    className="text-sm text-muted-foreground"
                >
                    Search...
                </SiteText>
            </div>

            <KeyboardShortcut
                keys="mod+k"
                className="font-normal text-muted-foreground"
            />
        </Button>
    );
}
