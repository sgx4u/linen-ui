import { useSyncExternalStore } from "react";

/** Nothing changes after the first render in the browser. */
function subscribe(): () => void {
    return () => undefined;
}

/**
 * Tells whether React runs in the browser yet. It is false on the server and in
 * the first render, so that render can match the page the server built.
 */
export function useIsBrowser(): boolean {
    return useSyncExternalStore(
        subscribe,
        () => true,
        () => false,
    );
}
