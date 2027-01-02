/** Copying a text, and the moment a button says that it did. */

import { useEffect, useState } from "react";

/** How long the button says that it copied, in milliseconds. */
const copiedMs = 2000;

/**
 * Copies a text to the clipboard, and tells for two seconds that it did. A copy in
 * that time starts the moment again.
 *
 * @returns Whether a text was just copied, and the function that copies one. It
 * rejects when the browser does not allow it.
 * @example
 * const [isCopied, copy] = useCopy();
 * <button onClick={() => copy("Hello")}>{isCopied ? "Copied" : "Copy"}</button>
 */
export function useCopy(): readonly [
    isCopied: boolean,
    copy: (text: string) => Promise<void>,
] {
    // The number of copies, so one more starts the moment again.
    const [copies, setCopies] = useState(0);

    useEffect(() => {
        if (copies === 0) return undefined;

        const timer = setTimeout(() => {
            setCopies(0);
        }, copiedMs);

        return () => {
            clearTimeout(timer);
        };
    }, [copies]);

    return [
        copies > 0,
        async (text) => {
            await navigator.clipboard.writeText(text);
            setCopies((count) => count + 1);
        },
    ];
}
