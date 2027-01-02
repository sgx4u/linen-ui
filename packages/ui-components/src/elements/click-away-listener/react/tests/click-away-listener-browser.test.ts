import { StrictMode, createElement, useRef, useState } from "react";
import type { ReactElement } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import { DialogModule } from "../../../../modules/dialog-module/react/dialog-module.js";
import { FocusTrap } from "../../../focus-trap/react/focus-trap.js";
import { ClickAwayListener } from "../click-away-listener.js";

/**
 * Mounts `node` in a new element of the page. `unmount` unmounts it and
 * removes the element.
 */
function mount(node: ReactElement): {
    host: HTMLElement;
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
        unmount() {
            root.unmount();
            host.remove();
        },
    };
}

/** A pointer going down on `target`. */
function press(target: EventTarget): void {
    target.dispatchEvent(
        new PointerEvent("pointerdown", { bubbles: true, cancelable: true }),
    );
}

/** An Escape press on the page. */
function escape(): void {
    document.dispatchEvent(
        new KeyboardEvent("keydown", {
            key: "Escape",
            bubbles: true,
            cancelable: true,
        }),
    );
}

test("a press outside calls onClickAway once, and a press inside does not", async () => {
    let calls = 0;
    const view = mount(
        createElement(
            ClickAwayListener,
            {
                onClickAway() {
                    calls += 1;
                },
            },
            createElement("div", null, "In"),
        ),
    );

    try {
        const inside = view.host.querySelector("div");
        expect(inside).not.toBeNull();
        press(inside as HTMLElement);
        expect(calls).toBe(0);

        press(document);
        expect(calls).toBe(1);

        await new Promise((resolve) => {
            setTimeout(resolve, 0);
        });

        press(document);
        expect(calls).toBe(2);
    } finally {
        view.unmount();
    }

    press(document);
    escape();
    expect(calls).toBe(2);
});

test("of two nested listeners only the top one reacts to Escape", () => {
    let outer = 0;
    let inner = 0;
    const view = mount(
        createElement(
            ClickAwayListener,
            {
                onClickAway() {
                    outer += 1;
                },
            },
            createElement(
                "div",
                null,
                createElement(
                    ClickAwayListener,
                    {
                        onClickAway() {
                            inner += 1;
                        },
                    },
                    createElement("div", null, "In"),
                ),
            ),
        ),
    );

    try {
        escape();
        expect(inner).toBe(1);
        expect(outer).toBe(0);
    } finally {
        view.unmount();
    }
});

test("words with no element do not listen", () => {
    let calls = 0;
    const view = mount(
        createElement(
            ClickAwayListener,
            {
                onClickAway() {
                    calls += 1;
                },
            },
            "Words",
        ),
    );

    try {
        press(document);
        escape();
        expect(calls).toBe(0);
    } finally {
        view.unmount();
    }
});

test("a listener that unmounts leaves no layer behind, so the one below still hears", () => {
    let below = 0;
    let above = 0;
    const host = document.createElement("div");
    document.body.append(host);
    const lower = document.createElement("div");
    const upper = document.createElement("div");
    host.append(lower, upper);
    const lowerRoot = createRoot(lower);
    const upperRoot = createRoot(upper);
    flushSync(() => {
        lowerRoot.render(
            createElement(
                ClickAwayListener,
                {
                    onClickAway() {
                        below += 1;
                    },
                },
                createElement("div", null, "Below"),
            ),
        );
        upperRoot.render(
            createElement(
                ClickAwayListener,
                {
                    onClickAway() {
                        above += 1;
                    },
                },
                createElement("div", null, "Above"),
            ),
        );
    });

    try {
        escape();
        expect([below, above]).toEqual([0, 1]);

        flushSync(() => {
            upperRoot.unmount();
        });
        escape();
        expect([below, above]).toEqual([1, 1]);
    } finally {
        flushSync(() => {
            lowerRoot.unmount();
        });
        host.remove();
    }
});

test("a listener in StrictMode calls onClickAway once per press", () => {
    let calls = 0;
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    flushSync(() => {
        root.render(
            createElement(
                StrictMode,
                null,
                createElement(
                    ClickAwayListener,
                    {
                        onClickAway() {
                            calls += 1;
                        },
                    },
                    createElement("div", null, "In"),
                ),
            ),
        );
    });

    try {
        press(document);
        expect(calls).toBe(1);
    } finally {
        flushSync(() => {
            root.unmount();
        });
        host.remove();
    }
    press(document);
    expect(calls).toBe(1);
});

test("a press is not repeated by a layer under it, and one press closes one listener", async () => {
    let outer = 0;
    let inner = 0;
    const view = mount(
        createElement(
            ClickAwayListener,
            {
                onClickAway() {
                    outer += 1;
                },
            },
            createElement(
                "div",
                null,
                createElement(
                    ClickAwayListener,
                    {
                        onClickAway() {
                            inner += 1;
                        },
                    },
                    createElement("div", null, "In"),
                ),
            ),
        ),
    );

    try {
        press(document);
        expect([outer, inner]).toEqual([0, 1]);
        await new Promise((resolve) => {
            setTimeout(resolve, 0);
        });
        press(document);
        expect([outer, inner]).toEqual([0, 2]);
    } finally {
        view.unmount();
    }
});

test("a callback that throws does not end the listening", async () => {
    let calls = 0;
    const errors: unknown[] = [];
    /**
     * Keeps the error the page reports, and stops it from failing the test
     * run.
     */
    const onError = (event: ErrorEvent): void => {
        errors.push(event.error);
        event.preventDefault();
    };
    window.addEventListener("error", onError);
    const view = mount(
        createElement(
            ClickAwayListener,
            {
                onClickAway() {
                    calls += 1;
                    throw new Error("boom");
                },
            },
            createElement("div", null, "inside"),
        ),
    );

    try {
        for (let round = 0; round < 3; round += 1) {
            press(document.body);
            await new Promise((resolve) => setTimeout(resolve, 5));
        }

        expect(calls).toBe(3);
        expect(errors).toHaveLength(3);
    } finally {
        window.removeEventListener("error", onError);
        view.unmount();
    }
});

test("a child that is replaced is the one listened around", async () => {
    let calls = 0;
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    /**
     * Renders the listener around a `div` with `key` as its id, so a new key
     * replaces the element.
     */
    const draw = (key: string): void => {
        flushSync(() => {
            root.render(
                createElement(
                    ClickAwayListener,
                    { onClickAway: () => (calls += 1) },
                    createElement("div", { key, id: key }, key),
                ),
            );
        });
    };

    try {
        draw("one");
        draw("two");

        press(host.querySelector("#two") as HTMLElement);
        await new Promise((resolve) => setTimeout(resolve, 5));
        expect(calls).toBe(0);

        press(document.body);
        expect(calls).toBe(1);
    } finally {
        root.unmount();
        host.remove();
    }
});

test("a listener around an open Dialog leaves Escape to the Dialog", () => {
    let calls = 0;
    const view = mount(
        createElement(
            ClickAwayListener,
            { onClickAway: () => (calls += 1) },
            createElement(
                "div",
                null,
                createElement(
                    DialogModule,
                    { title: "Sure?", triggerLabel: "Open", defaultOpen: true },
                    "Body",
                ),
            ),
        ),
    );

    try {
        const dialog = view.host.querySelector("dialog") as HTMLDialogElement;
        expect(dialog.open).toBe(true);
        escape();
        expect(dialog.open).toBe(false);
        expect(calls).toBe(0);
        escape();
        expect(calls).toBe(1);
    } finally {
        view.unmount();
    }
});

test("a real click outside calls onClickAway once when focus was inside", async () => {
    let calls = 0;
    const view = mount(
        createElement(
            "div",
            null,
            createElement(
                ClickAwayListener,
                {
                    onClickAway() {
                        calls += 1;
                    },
                },
                createElement("div", null, createElement("input")),
            ),
            createElement("button", { type: "button" }, "Outside"),
        ),
    );

    try {
        await userEvent.click(view.host.querySelector("input") as Element);
        await userEvent.click(view.host.querySelector("button") as Element);
        await new Promise((resolve) => {
            setTimeout(resolve, 60);
        });
        expect(calls).toBe(1);
    } finally {
        view.unmount();
    }
});

test("a FocusTrap inside the child does not keep Escape and a press outside from it", () => {
    let calls = 0;
    const view = mount(
        createElement(
            ClickAwayListener,
            {
                onClickAway() {
                    calls += 1;
                },
            },
            createElement(
                "div",
                null,
                createElement(FocusTrap, null, createElement("input")),
            ),
        ),
    );

    try {
        flushSync(escape);
        expect(calls).toBe(1);
        press(document.body);
        expect(calls).toBe(2);
    } finally {
        view.unmount();
    }
});

test("the opener of a panel opens and closes it, by mouse and by key", async () => {
    let calls = 0;
    /** A panel whose button is beside it. */
    function App(): ReactElement {
        const [open, setOpen] = useState(false);
        const opener = useRef<HTMLButtonElement>(null);

        return createElement(
            "div",
            null,
            createElement(
                "button",
                {
                    ref: opener,
                    onClick: () => {
                        setOpen((now) => !now);
                    },
                },
                createElement("span", null, "Filters"),
            ),
            open &&
                createElement(
                    ClickAwayListener,
                    {
                        opener,
                        onClickAway() {
                            calls += 1;
                            setOpen(false);
                        },
                    },
                    createElement(
                        "div",
                        { id: "panel" },
                        createElement("input"),
                    ),
                ),
            createElement("button", { id: "other" }, "Other"),
        );
    }
    const view = mount(createElement(App));
    const [opener] = view.host.querySelectorAll("button");
    /** Whether the panel is drawn. */
    const shown = (): boolean => view.host.querySelector("#panel") !== null;

    try {
        for (const toggle of [
            () => userEvent.click(opener as HTMLElement),
            async () => {
                opener?.focus();
                await userEvent.keyboard("{Enter}");
            },
        ]) {
            await toggle();
            await expect.poll(shown).toBe(true);
            view.host.querySelector("input")?.focus();
            await toggle();
            await expect.poll(shown).toBe(false);
        }
        expect(calls).toBe(0);

        // Another button is still outside.
        await userEvent.click(opener as HTMLElement);
        await expect.poll(shown).toBe(true);
        await userEvent.click(view.host.querySelector("#other") as HTMLElement);
        await expect.poll(shown).toBe(false);
        expect(calls).toBe(1);
    } finally {
        view.unmount();
    }
});

test("the newest callback is the one that is called", () => {
    const calls: string[] = [];
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    for (const name of ["first", "second"]) {
        flushSync(() => {
            root.render(
                createElement(
                    ClickAwayListener,
                    { onClickAway: () => calls.push(name) },
                    createElement("div"),
                ),
            );
        });
    }

    press(document);
    root.unmount();
    host.remove();
    expect(calls).toEqual(["second"]);
});

test("focus that moves outside calls onClickAway, and focus that moves inside does not", async () => {
    let calls = 0;
    const outside = document.createElement("button");
    document.body.append(outside);
    const view = mount(
        createElement(
            ClickAwayListener,
            {
                onClickAway() {
                    calls += 1;
                },
            },
            createElement(
                "div",
                null,
                createElement("button", null, "A"),
                createElement("button", null, "B"),
            ),
        ),
    );

    try {
        const [first, second] = [...view.host.querySelectorAll("button")];
        first?.focus();
        second?.focus();
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(calls).toBe(0);

        outside.focus();
        await expect.poll(() => calls).toBe(1);
        expect(document.activeElement).toBe(outside);
    } finally {
        view.unmount();
        outside.remove();
    }
});

test("a new callback does not put a listener on top of a later one", () => {
    const calls: string[] = [];
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    /** Records a call of the upper listener. */
    const upper = (): void => {
        calls.push("upper");
    };
    /** Draws two listeners side by side, the lower one with a new callback. */
    const show = (): void => {
        flushSync(() => {
            root.render([
                createElement(
                    ClickAwayListener,
                    {
                        key: "lower",
                        onClickAway() {
                            calls.push("lower");
                        },
                    },
                    createElement("div"),
                ),
                createElement(
                    ClickAwayListener,
                    { key: "upper", onClickAway: upper },
                    createElement("div"),
                ),
            ]);
        });
    };

    try {
        show();
        show();
        escape();
        expect(calls).toEqual(["upper"]);
    } finally {
        root.unmount();
        host.remove();
    }
});
