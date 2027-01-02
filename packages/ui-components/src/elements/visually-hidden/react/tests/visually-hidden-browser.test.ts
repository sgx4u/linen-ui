import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { expect, test } from "vitest";
import { visuallyHiddenClassName } from "../../core/visually-hidden-definition.js";
import { createCompiler } from "../../../../tests/tailwind.js";
import { VisuallyHidden } from "../visually-hidden.js";

test("the words take no room but stay readable, and show while a link in them has focus", async () => {
    const compiler = await createCompiler();
    const style = document.createElement("style");
    style.textContent = compiler.build(visuallyHiddenClassName().split(" "));
    document.head.append(style);

    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    flushSync(() => {
        root.render(
            createElement(
                VisuallyHidden,
                null,
                createElement("a", { href: "#main" }, "Skip to content"),
            ),
        );
    });

    try {
        const hidden = host.querySelector("span") as HTMLElement;
        const link = host.querySelector("a") as HTMLElement;
        /** The width and height the words take on the page. */
        const size = () => [hidden.offsetWidth, hidden.offsetHeight];

        expect(size()).toEqual([1, 1]);
        expect(host.offsetHeight).toBe(0);
        // Either of these would hide the words from a screen reader too.
        expect(getComputedStyle(hidden).display).not.toBe("none");
        expect(getComputedStyle(hidden).visibility).toBe("visible");

        link.focus();
        expect(size()).toEqual([link.offsetWidth, link.offsetHeight]);
        expect(link.offsetWidth).toBeGreaterThan(50);
        expect(host.offsetHeight).toBeGreaterThan(10);

        link.blur();
        expect(size()).toEqual([1, 1]);
    } finally {
        root.unmount();
        host.remove();
        style.remove();
    }
});
