import { StrictMode, createElement, createRef } from "react";
import type { ReactElement } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { expect, test } from "vitest";
import { DialogModule } from "../../../../modules/dialog-module/react/dialog-module.js";
import { FocusTrap } from "../focus-trap.js";

/**
 * Mounts `node` in a new element of the page. `root` renders it again, and
 * `unmount` removes it.
 */
function mount(node: ReactElement): {
    host: HTMLElement;
    root: ReturnType<typeof createRoot>;
    unmount: () => void;
} {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    flushSync(() => {
        root.render(node);
    });
    return {
        host,
        root,
        unmount() {
            root.unmount();
            host.remove();
        },
    };
}

/** A Tab press on the page, with Shift when `shift` is true. */
function tab(shift: boolean): void {
    document.dispatchEvent(
        new KeyboardEvent("keydown", {
            key: "Tab",
            bubbles: true,
            cancelable: true,
            shiftKey: shift,
        }),
    );
}

/** Every button inside `root`, in page order. */
function buttons(root: ParentNode): HTMLButtonElement[] {
    return [...root.querySelectorAll("button")];
}

test("Tab stays inside an active FocusTrap, and focus returns when it stops", async () => {
    const outside = document.createElement("button");
    outside.type = "button";
    outside.textContent = "Out";
    document.body.append(outside);
    outside.focus();

    const view = mount(
        createElement(
            FocusTrap,
            null,
            createElement("button", { type: "button" }, "A"),
            createElement("button", { type: "button" }, "B"),
        ),
    );

    try {
        const [first, second] = buttons(view.host);
        expect(document.activeElement).toBe(first);
        expect(
            view.host.querySelector("div")?.getAttribute("aria-modal"),
        ).toBeNull();

        tab(true);
        expect(document.activeElement).toBe(second);
        tab(false);
        expect(document.activeElement).toBe(first);

        flushSync(() => {
            view.root.render(
                createElement(
                    FocusTrap,
                    { active: false },
                    createElement("button", { type: "button" }, "A"),
                    createElement("button", { type: "button" }, "B"),
                ),
            );
        });
        await new Promise((resolve) => {
            setTimeout(resolve, 0);
        });
        expect(document.activeElement).toBe(outside);
    } finally {
        view.unmount();
        outside.remove();
    }
});

test("a FocusTrap that is not active leaves focus where it was", () => {
    const outside = document.createElement("button");
    outside.type = "button";
    document.body.append(outside);
    outside.focus();

    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("tabindex", "0");
    document.body.append(svg);

    const quiet = mount(
        createElement(
            FocusTrap,
            { active: false },
            createElement("button", { type: "button" }, "A"),
        ),
    );

    try {
        expect(document.activeElement).toBe(outside);
        svg.focus();
        expect(document.activeElement).toBe(svg);

        const nested = mount(
            createElement(
                FocusTrap,
                null,
                createElement("button", { type: "button" }, "Outer"),
                createElement(
                    FocusTrap,
                    null,
                    createElement("button", { type: "button" }, "Inner"),
                ),
            ),
        );

        tab(false);
        const inner = buttons(nested.host).find(
            (button) => button.textContent === "Inner",
        );
        expect(document.activeElement).toBe(inner);
        tab(false);
        expect(document.activeElement).toBe(inner);
        nested.unmount();
    } finally {
        quiet.unmount();
        outside.remove();
        svg.remove();
    }
});

test("unmounting an active FocusTrap leaves the stack and lifts the inert marks", () => {
    const outside = document.createElement("button");
    outside.type = "button";
    document.body.append(outside);

    const view = mount(
        createElement(
            FocusTrap,
            null,
            createElement("button", { type: "button" }, "A"),
        ),
    );

    try {
        expect(outside.hasAttribute("inert")).toBe(true);
    } finally {
        view.unmount();
    }

    expect(outside.hasAttribute("inert")).toBe(false);
    outside.remove();
});

/** How many elements of the page are `inert`. */
function inertLeft(): number {
    return document.querySelectorAll("[inert]").length;
}

/** Waits for the next timer turn, so queued microtasks have run. */
function tick(): Promise<void> {
    return new Promise((resolve) => {
        setTimeout(resolve, 0);
    });
}

test("a FocusTrap unmounted while active lifts the page, returns focus, and a second trap works", async () => {
    const outside = document.createElement("button");
    outside.type = "button";
    document.body.append(outside);
    outside.focus();

    const first = mount(
        createElement(
            FocusTrap,
            null,
            createElement("button", { type: "button" }, "A"),
        ),
    );

    try {
        expect(inertLeft()).toBe(1);
        expect(document.activeElement).toBe(buttons(first.host)[0]);
        first.unmount();
        await tick();
        expect(inertLeft()).toBe(0);
        expect(document.activeElement).toBe(outside);

        const second = mount(
            createElement(
                FocusTrap,
                null,
                createElement("button", { type: "button" }, "B"),
                createElement("button", { type: "button" }, "C"),
            ),
        );

        try {
            const [b, c] = buttons(second.host);
            expect(document.activeElement).toBe(b);
            tab(true);
            expect(document.activeElement).toBe(c);
            expect(inertLeft()).toBe(1);
        } finally {
            second.unmount();
        }

        await tick();
        expect(inertLeft()).toBe(0);
        expect(document.activeElement).toBe(outside);
    } finally {
        outside.remove();
    }
});

test("a FocusTrap in StrictMode keeps focus inside, and unmounting leaves nothing", async () => {
    const outside = document.createElement("button");
    outside.type = "button";
    document.body.append(outside);
    outside.focus();

    const view = mount(
        createElement(
            StrictMode,
            null,
            createElement(
                FocusTrap,
                null,
                createElement("button", { type: "button" }, "A"),
                createElement("button", { type: "button" }, "B"),
            ),
        ),
    );

    try {
        await tick();
        const [a, b] = buttons(view.host);
        expect(document.activeElement).toBe(a);
        tab(true);
        expect(document.activeElement).toBe(b);
    } finally {
        view.unmount();
    }

    await tick();
    expect(inertLeft()).toBe(0);
    expect(document.activeElement).toBe(outside);
    outside.remove();
});

test("a trap that stops hands focus on only if its own element still holds it", async () => {
    const outside = document.createElement("button");
    outside.type = "button";
    document.body.append(outside);
    outside.focus();

    const other = document.createElement("button");
    other.type = "button";
    document.body.append(other);

    const view = mount(
        createElement(
            FocusTrap,
            null,
            createElement("button", { type: "button" }, "A"),
        ),
    );

    try {
        view.unmount();
        // Something else took focus before the microtask ran.
        other.focus();
        await tick();
        expect(document.activeElement).toBe(other);
    } finally {
        other.remove();
        outside.remove();
    }
});

test("focus returns to where it was before a child took it with autoFocus", async () => {
    const outside = document.createElement("button");
    document.body.append(outside);
    outside.focus();

    const view = mount(
        createElement(
            FocusTrap,
            null,
            createElement("input", { autoFocus: true, "aria-label": "Name" }),
        ),
    );

    try {
        expect(document.activeElement).toBe(view.host.querySelector("input"));

        view.unmount();
        await Promise.resolve();

        expect(document.activeElement).toBe(outside);
    } finally {
        outside.remove();
    }
});

test("the page does not scroll while a FocusTrap is active", () => {
    const root = document.documentElement;
    const view = mount(
        createElement(FocusTrap, null, createElement("button", null, "a")),
    );

    expect(root.style.overflow).toBe("hidden");

    view.unmount();
    expect(root.style.overflow).toBe("");
});

test("focus returns to where it was when two nested traps leave together", async () => {
    const outside = document.createElement("button");
    document.body.append(outside);
    outside.focus();

    const view = mount(
        createElement(
            FocusTrap,
            null,
            createElement("input", { autoFocus: true, "aria-label": "Name" }),
            createElement(FocusTrap, null, createElement("button", null, "a")),
        ),
    );

    try {
        view.unmount();
        await Promise.resolve();

        expect(document.activeElement).toBe(outside);
    } finally {
        outside.remove();
    }
});

test("a trap that turns active leaves focus on its autoFocus child, and returns it after", async () => {
    const outside = document.createElement("button");
    document.body.append(outside);
    /** A FocusTrap that has its children only while it is active. */
    const trap = (active: boolean): ReactElement =>
        createElement(
            FocusTrap,
            { active },
            active && createElement("button", { key: "close" }, "Close"),
            active &&
                createElement("input", {
                    key: "name",
                    autoFocus: true,
                    "aria-label": "Name",
                }),
        );
    const view = mount(trap(false));

    try {
        outside.focus();
        flushSync(() => {
            view.root.render(trap(true));
        });
        expect(document.activeElement).toBe(view.host.querySelector("input"));

        flushSync(() => {
            view.root.render(trap(false));
        });
        await tick();
        expect(document.activeElement).toBe(outside);
    } finally {
        view.unmount();
        outside.remove();
    }
});

test("a trap keeps focus on its autoFocus child in StrictMode too", () => {
    const outside = document.createElement("button");
    document.body.append(outside);
    outside.focus();
    const view = mount(
        createElement(
            StrictMode,
            null,
            createElement(
                FocusTrap,
                null,
                createElement("button", null, "Close"),
                createElement("input", {
                    autoFocus: true,
                    "aria-label": "Name",
                }),
            ),
        ),
    );

    try {
        expect(document.activeElement).toBe(view.host.querySelector("input"));
    } finally {
        view.unmount();
        outside.remove();
    }
});

test("a trap in StrictMode keeps focus when an element around it had it", async () => {
    const around = document.createElement("div");
    around.tabIndex = -1;
    document.body.append(around);
    around.focus();
    const root = createRoot(around);
    flushSync(() => {
        root.render(
            createElement(
                StrictMode,
                null,
                createElement(FocusTrap, null, createElement("button")),
            ),
        );
    });

    try {
        await tick();
        expect(document.activeElement).toBe(around.querySelector("button"));
    } finally {
        root.unmount();
        around.remove();
    }
});

test("focus returns to where it was when a trap leaves with an open Dialog in it", async () => {
    const outside = document.createElement("button");
    document.body.append(outside);
    outside.focus();
    const view = mount(
        createElement(
            FocusTrap,
            null,
            createElement(DialogModule, { title: "One", defaultOpen: true }),
        ),
    );

    try {
        expect(view.host.querySelector("dialog")?.open).toBe(true);
        view.unmount();
        await tick();
        expect(document.activeElement).toBe(outside);
    } finally {
        outside.remove();
    }
});

test("a trap that is turned on again leaves focus on what has it inside", async () => {
    const outside = document.createElement("button");
    document.body.append(outside);
    outside.focus();
    /** A trap around two buttons. */
    const trap = (active: boolean) =>
        createElement(
            FocusTrap,
            { active },
            createElement("button", { type: "button" }, "A"),
            createElement("button", { type: "button" }, "B"),
        );
    const view = mount(trap(true));

    try {
        const [first, second] = buttons(view.host);
        expect(document.activeElement).toBe(first);
        flushSync(() => {
            view.root.render(trap(false));
        });
        await tick();
        expect(document.activeElement).toBe(outside);

        second?.focus();
        flushSync(() => {
            view.root.render(trap(true));
        });
        expect(document.activeElement).toBe(second);
        tab(false);
        expect(document.activeElement).toBe(first);
    } finally {
        view.unmount();
        outside.remove();
    }
});

test("the ref of a FocusTrap is its element", () => {
    const ref = createRef<HTMLDivElement>();
    const view = mount(createElement(FocusTrap, { ref, active: false }));

    try {
        expect(ref.current).toBe(view.host.firstElementChild);
    } finally {
        view.unmount();
    }
});
