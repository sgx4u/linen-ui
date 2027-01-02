"use client";

import { useLayoutEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";

import { DIALOG_IDS } from "@/app/_constants/dialog.constant";
import { useDialogStore } from "@/app/_store/dialog.store";

/** Opens the dialog the address names, once the page is there. */
export function DialogUrlSync(): null {
    const searchParams = useSearchParams();
    const hasAppliedUrlRef = useRef(false);

    useLayoutEffect(() => {
        if (hasAppliedUrlRef.current) return;
        hasAppliedUrlRef.current = true;

        if (searchParams.get("action") !== DIALOG_IDS.SEARCH.OPEN) return;
        useDialogStore.getState().openDialog(DIALOG_IDS.SEARCH.OPEN);
    }, [searchParams]);

    return null;
}
