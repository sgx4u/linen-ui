import { createElement } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { expect, test } from "vitest";
import { textBefore } from "../text-before.js";

test("a text that comes or goes keeps the field after it, with what was typed", () => {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    /** Draws a field after `text`, and returns the field. */
    const draw = (text?: string): HTMLInputElement => {
        flushSync(() => {
            root.render(textBefore(text, createElement("input")));
        });

        return host.querySelector("input") as HTMLInputElement;
    };

    try {
        const field = draw();
        field.value = "Ada";
        field.focus();

        expect(draw("Name")).toBe(field);
        expect(host.textContent).toBe("Name ");
        expect(draw("")).toBe(field);
        expect(host.textContent).toBe("");
        expect(draw()).toBe(field);
        expect(field.value).toBe("Ada");
        expect(document.activeElement).toBe(field);
    } finally {
        root.unmount();
        host.remove();
    }
});
