/** What a control that keeps its own value does when its form is reset. */

import { useLayoutEffect, useRef, useState, type RefCallback } from "react";

/**
 * Runs a function when the form around a control is reset, as by a button of the
 * type `reset`. The browser puts back only its own fields, so a control that
 * keeps its value itself has to do the same. A reset the app prevents is none.
 *
 * @returns The `ref` for a field, or for a box that has one in it.
 * @example
 * const resets = useFormReset(() => setValue(defaultValue));
 *
 * return <input ref={resets} type="hidden" name="amount" value={value} />;
 */
export function useFormReset(onReset: () => void): RefCallback<HTMLElement> {
    const latest = useRef(onReset);
    useLayoutEffect(() => {
        latest.current = onReset;
    });
    // The same function each time, so React does not attach it again.
    const [ref] = useState(() => (node: HTMLElement) => {
        // A field can name a form elsewhere on the page, and a button beside it
        // names none.
        const form =
            [
                node as HTMLInputElement,
                ...node.querySelectorAll<HTMLInputElement>("input, select, textarea, button"),
            ].find((field) => field.form)?.form ?? node.closest("form");
        const run = (event: Event): void => {
            // React runs `onReset` of the app after this listener.
            setTimeout(() => {
                if (!event.defaultPrevented) latest.current();
            });
        };
        form?.addEventListener("reset", run);

        return () => {
            form?.removeEventListener("reset", run);
        };
    });

    return ref;
}
