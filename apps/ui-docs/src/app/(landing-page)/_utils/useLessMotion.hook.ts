import { useSyncExternalStore } from "react";

const LESS_MOTION = "(prefers-reduced-motion: reduce)";

/** Calls back when the reader changes the setting. */
function subscribe(onChange: () => void): () => void {
    const query = matchMedia(LESS_MOTION);
    query.addEventListener("change", onChange);

    return () => query.removeEventListener("change", onChange);
}

/** Tells whether the reader asked for less motion. It is false on the server. */
export function useLessMotion(): boolean {
    return useSyncExternalStore(
        subscribe,
        () => matchMedia(LESS_MOTION).matches,
        () => false,
    );
}
