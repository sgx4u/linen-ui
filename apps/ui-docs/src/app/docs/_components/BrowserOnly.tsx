"use client";

import type { ReactNode } from "react";

import { useIsBrowser } from "../_utils/useIsBrowser.hook";

/**
 * Renders its children in the browser only. For a demo that reads the time as it
 * is drawn, which a page built once cannot hold.
 */
export function BrowserOnly({ children }: { children: ReactNode }): ReactNode {
    return useIsBrowser() ? children : null;
}
