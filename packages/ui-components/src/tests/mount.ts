/** Draws a tree on the page of a browser test, and takes it away after the test. */

import { act, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { afterEach } from "vitest";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

/** What takes away each tree of the current test. */
const cleanups: (() => void)[] = [];

afterEach(() => {
    act(() => {
        for (const cleanup of cleanups.splice(0)) cleanup();
    });
});

/** Draws a tree, and gives its element and a way to draw another in its place. */
export function mount(node: ReactNode): {
    readonly host: HTMLElement;
    readonly redraw: (next: ReactNode) => void;
} {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    cleanups.push(() => {
        root.unmount();
        host.remove();
    });
    const redraw = (next: ReactNode): void => {
        act(() => {
            root.render(next);
        });
    };
    redraw(node);

    return { host, redraw };
}
