/** The longest wait for a quiet moment, in milliseconds. */
const LONGEST_WAIT = 1500;

/** Waits for a moment in which the browser has nothing else to do. */
export function waitForRest(): Promise<void> {
    return new Promise((resolve) => {
        // Safari has no such call.
        if (typeof requestIdleCallback === "undefined")
            setTimeout(resolve, 200);
        else requestIdleCallback(() => resolve(), { timeout: LONGEST_WAIT });
    });
}

/** Waits until the page and what it shows first have loaded. */
export async function waitForPage(): Promise<void> {
    if (document.readyState !== "complete")
        await new Promise((resolve) =>
            addEventListener("load", resolve, { once: true }),
        );
    await waitForRest();
}
