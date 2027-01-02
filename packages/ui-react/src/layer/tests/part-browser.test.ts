import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { expect, test } from "vitest";
import { Button } from "@linen-ui/components/elements/button/react/button";
import { Part } from "../part.js";

/** Draws `node` at once into a new host in the body, and returns the host. */
function render(node: ReturnType<typeof createElement>): HTMLElement {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    flushSync(() => {
        root.render(node);
    });
    return host;
}

test("busy state lands on the pressed element, not on the React root", () => {
    /** Settles the pending press of the first Button. */
    let release: () => void = () => undefined;
    const host = render(
        createElement(
            "div",
            null,
            createElement(Button, {
                label: "One",
                onClick: () =>
                    new Promise<void>((resolve) => {
                        release = resolve;
                    }),
            }),
            createElement(Button, { label: "Two" }),
        ),
    );

    try {
        const [one, two] = host.querySelectorAll("button");
        one?.click();

        expect(one?.getAttribute("aria-busy")).toBe("true");
        expect(host.getAttribute("aria-busy")).toBeNull();
        expect(one?.nextElementSibling?.getAttribute("aria-live")).toBe("polite");
        expect(two?.hasAttribute("aria-busy")).toBe(false);
        release();
    } finally {
        host.remove();
    }
});

test("two non-native presses in one root keep a held Space of their own", () => {
    let pressed = 0;
    const host = render(
        createElement(
            "div",
            null,
            ...["a", "b"].map((key) =>
                createElement(
                    Button,
                    {
                        key,
                        asChild: true,
                        onClick: () => {
                            pressed += 1;
                        },
                    },
                    createElement("span", { "data-key": key }, key),
                ),
            ),
        ),
    );

    try {
        const [first, second] = host.querySelectorAll("span");
        key(first as Element, "keydown", " ");
        key(second as Element, "keyup", " ");
        expect(pressed).toBe(0);
        key(first as Element, "keyup", " ");
        expect(pressed).toBe(1);
    } finally {
        host.remove();
    }
});

/** Sends a bubbling, cancelable key event of `type` for `value`. */
function key(target: Element, type: string, value: string): void {
    target.dispatchEvent(
        new KeyboardEvent(type, {
            key: value,
            bubbles: true,
            cancelable: true,
        }),
    );
}

test("a Space that began on a non-native press is forgotten when focus leaves it", () => {
    let pressed = 0;
    const host = render(
        createElement(
            Button,
            {
                asChild: true,
                onClick: () => {
                    pressed += 1;
                },
            },
            createElement("span", { "data-key": "a" }, createElement("input")),
        ),
    );

    try {
        const span = host.querySelector("span") as HTMLElement;
        const field = host.querySelector("input") as HTMLElement;

        // A blur of a field inside is not the Part's own blur.
        key(span, "keydown", " ");
        field.dispatchEvent(new FocusEvent("focusout", { bubbles: true }));
        key(span, "keyup", " ");
        expect(pressed).toBe(1);

        key(span, "keydown", " ");
        span.dispatchEvent(new FocusEvent("focusout", { bubbles: true }));
        key(span, "keyup", " ");
        expect(pressed).toBe(1);
    } finally {
        host.remove();
    }
});

test("a handler among the attributes runs before the listener of the bindings, with the Part as the element", () => {
    const calls: unknown[] = [];
    const host = render(
        createElement(Part, {
            element: "button",
            bindings: {
                attributes: {},
                listeners: {
                    click: (event) => {
                        calls.push("listener", event.currentTarget);
                    },
                },
                stop: () => undefined,
            },
            className: "",
            attributes: {
                onClick: () => {
                    calls.push("own");
                },
            },
        }),
    );

    try {
        const button = host.querySelector("button");
        button?.click();
        expect(calls).toEqual(["own", "listener", button]);
    } finally {
        host.remove();
    }
});
