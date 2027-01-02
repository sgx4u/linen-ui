import { createElement, createRef } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { expect, test } from "vitest";
import { Button } from "@linen-ui/components/elements/button/react/button";
import { Slot } from "../slot.js";

/** Mounts `node` in a new host on the page; the caller removes the host. */
function render(node: ReturnType<typeof createElement>): HTMLElement {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    flushSync(() => {
        root.render(node);
    });
    return host;
}

test("both handlers run, the child's first, and both refs receive the child", () => {
    const clicks: string[] = [];
    const childRef = createRef<HTMLElement>();
    const slotRef = createRef<HTMLElement>();
    const paired = createRef<HTMLElement>();
    let callback: HTMLElement | null = null;

    const host = render(
        createElement(
            Slot,
            {
                ref: slotRef,
                id: "go",
                onClick() {
                    clicks.push("slot");
                },
            },
            createElement(
                "button",
                {
                    ref: childRef,
                    type: "button",
                    onClick() {
                        clicks.push("child");
                    },
                },
                "Go",
            ),
        ),
    );

    try {
        const button = host.querySelector("button");
        button?.click();
        expect(clicks).toEqual(["child", "slot"]);
        expect(childRef.current).toBe(button);
        expect(slotRef.current).toBe(button);
        expect(host.querySelector("#go")).toBe(button);

        const callbackHost = render(
            createElement(
                Slot,
                {
                    ref(node: HTMLElement | null) {
                        callback = node;
                    },
                    onClick() {
                        clicks.push("only");
                    },
                },
                createElement(
                    "button",
                    { ref: paired, type: "button" },
                    "Only",
                ),
            ),
        );

        try {
            const only = callbackHost.querySelector("button");
            only?.click();
            expect(clicks).toEqual(["child", "slot", "only"]);
            expect(callback).toBe(only);
            expect(paired.current).toBe(only);
            expect(callbackHost.childElementCount).toBe(1);
        } finally {
            callbackHost.remove();
        }
    } finally {
        host.remove();
    }
});

test("asChild on a Part runs the child's handler and Press", () => {
    let presses = 0;
    let clicks = 0;
    const host = render(
        createElement(
            Button,
            {
                asChild: true,
                onClick() {
                    presses += 1;
                },
            },
            createElement(
                "a",
                {
                    href: "/save",
                    onClick(event: { preventDefault(): void }) {
                        event.preventDefault();
                        clicks += 1;
                    },
                },
                "Save",
            ),
        ),
    );

    try {
        host.querySelector("a")?.click();
        expect(clicks).toBe(1);
        expect(presses).toBe(1);
    } finally {
        host.remove();
    }
});

test("a Button in a trigger with a handler is busy until its own promise settles", async () => {
    let saves = 0;
    let presses = 0;
    /** Settles the pending press of the Button. */
    let release: () => void = () => undefined;
    const host = render(
        createElement(
            Slot,
            {
                onClick() {
                    presses += 1;
                },
            },
            createElement(Button, {
                label: "Save",
                onClick() {
                    saves += 1;

                    return new Promise<void>((resolve) => {
                        release = resolve;
                    });
                },
            }),
        ),
    );

    try {
        const button = host.querySelector("button");
        button?.click();
        expect(button?.getAttribute("aria-busy")).toBe("true");

        button?.click();
        expect(saves).toBe(1);
        expect(presses).toBe(1);

        release();
        await expect.poll(() => button?.hasAttribute("aria-busy")).toBe(false);
    } finally {
        host.remove();
    }
});

test("composed refs run the cleanup a callback ref returned, and null the others", () => {
    const events: string[] = [];
    const objectRef = createRef<HTMLElement>();
    /** A callback ref that returns no cleanup, and records each call. */
    const plain = (node: HTMLElement | null): void => {
        events.push(`plain:${node === null ? "null" : "node"}`);
    };

    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    flushSync(() => {
        root.render(
            createElement(
                Slot,
                { ref: plain },
                createElement("button", {
                    ref: (node: HTMLElement | null) => {
                        events.push(`child:${node === null ? "null" : "node"}`);

                        return () => {
                            events.push("child:cleanup");
                        };
                    },
                    type: "button",
                }),
            ),
        );
    });
    flushSync(() => {
        root.render(
            createElement(
                Slot,
                { ref: objectRef },
                createElement("button", {
                    ref: (node: HTMLElement | null) => {
                        events.push(`child:${node === null ? "null" : "node"}`);
                    },
                    type: "button",
                }),
            ),
        );
    });
    expect(objectRef.current).not.toBeNull();
    flushSync(() => {
        root.unmount();
    });
    host.remove();

    expect(events).toContain("child:cleanup");
    expect(events).toContain("plain:null");
    expect(events).toContain("child:null");
    expect(objectRef.current).toBeNull();
});

test("refs that stay the same are given the element once, not on each render", () => {
    const calls: (HTMLElement | null)[] = [];
    /** A callback ref that records each call. */
    const childRef = (node: HTMLElement | null): void => {
        calls.push(node);
    };
    const slotRef = createRef<HTMLElement>();
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);

    for (const id of ["one", "two"]) {
        flushSync(() => {
            root.render(
                createElement(
                    Slot,
                    { ref: slotRef, id },
                    createElement("i", { ref: childRef }),
                ),
            );
        });
    }

    const element = host.querySelector("#two");
    expect(calls).toEqual([element]);
    expect(slotRef.current).toBe(element);
    root.unmount();
    host.remove();
});
