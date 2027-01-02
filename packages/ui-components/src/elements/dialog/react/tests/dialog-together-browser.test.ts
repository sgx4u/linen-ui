import { createElement, createRef, StrictMode, useState } from "react";
import type { ReactElement } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { ClickAwayListener } from "../../../click-away-listener/react/click-away-listener.js";
import { FocusTrap } from "../../../focus-trap/react/focus-trap.js";
import { Portal } from "../../../portal/react/portal.js";
import { DialogModule } from "../../../../modules/dialog-module/react/dialog-module.js";
import { DialogClose, DialogContent } from "../dialog-parts.js";
import { Dialog } from "../dialog.js";
import type { DialogHandleType } from "../dialog.js";

const cleanups: (() => void)[] = [];

afterEach(() => {
    for (const cleanup of cleanups.splice(0)) cleanup();
    document.body.replaceChildren();
});

/** Mounts `node` in a new element of the page, unmounted after the test. */
function mount(node: ReactElement): HTMLElement {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    flushSync(() => {
        root.render(node);
    });
    cleanups.push(() => {
        root.unmount();
    });

    return host;
}

/** A button of the page that runs `onClick`. */
function pageButton(words: string, onClick: () => void): ReactElement {
    return createElement("button", { type: "button", onClick }, words);
}

/** The button of the page whose text is `words`. */
function button(words: string): HTMLElement {
    return [...document.querySelectorAll("button")].find(
        (item) => item.textContent === words,
    ) as HTMLElement;
}

/** Whether each `dialog` of the page is open, in page order. */
function opened(): boolean[] {
    return [...document.querySelectorAll("dialog")].map((item) => item.open);
}

/** Expects a page that takes every press again. */
function expectPageInUse(): void {
    expect(document.querySelectorAll("[inert]")).toHaveLength(0);
    expect(document.documentElement.style.overflow).toBe("");
}

/** Whether `element` is what is drawn at its own place in the window. */
function isInFront(element: HTMLElement): boolean {
    const { x, y, width, height } = element.getBoundingClientRect();

    return document.elementFromPoint(x + width / 2, y + height / 2) === element;
}

test.each([
    ["in place", false],
    ["in StrictMode", true],
])(
    "a Dialog that opens with the one around it is in front, %s",
    (_, strict) => {
        const words = createElement("p", null, "Inner words");
        const pair = createElement(
            DialogModule,
            { title: "Outer", defaultOpen: true },
            createElement(
                DialogModule,
                { title: "Inner", defaultOpen: true },
                words,
            ),
        );
        const host = mount(
            strict ? createElement(StrictMode, null, pair) : pair,
        );

        expect(opened()).toEqual([true, true]);
        expect(isInFront(host.querySelector("p") as HTMLElement)).toBe(true);
    },
);

test("a Dialog that starts open inside a closed one waits for it", async () => {
    const clicked = vi.fn();
    mount(
        createElement(
            "div",
            null,
            pageButton("Page", clicked),
            createElement(
                DialogModule,
                { title: "Outer", triggerLabel: "Open outer" },
                createElement(DialogModule, {
                    title: "Inner",
                    defaultOpen: true,
                }),
            ),
        ),
    );

    expect(opened()).toEqual([false, false]);
    expectPageInUse();
    await userEvent.click(button("Page"));
    expect(clicked).toHaveBeenCalledOnce();

    await userEvent.click(button("Open outer"));
    expect(opened()).toEqual([true, true]);
});

test("a Dialog closes with the one around it, and stays closed when that opens again", async () => {
    /** A controlled Dialog with another in it that holds a plain button. */
    function App(): ReactElement {
        const [open, setOpen] = useState(false);

        return createElement(
            "div",
            null,
            pageButton("Page", () => {
                setOpen(true);
            }),
            createElement(
                DialogModule,
                { title: "Outer", open, onOpenChange: setOpen },
                createElement(
                    DialogModule,
                    { title: "Inner", triggerLabel: "Open inner" },
                    pageButton("Close all", () => {
                        setOpen(false);
                    }),
                ),
            ),
        );
    }
    mount(createElement(App));

    await userEvent.click(button("Page"));
    await userEvent.click(button("Open inner"));
    expect(opened()).toEqual([true, true]);

    await userEvent.click(button("Close all"));
    expect(opened()).toEqual([false, false]);
    expectPageInUse();

    await userEvent.click(button("Page"));
    expect(opened()).toEqual([true, false]);
});

test("a Dialog in a Portal follows the Dialog its JSX is in", async () => {
    mount(
        createElement(
            DialogModule,
            { title: "Outer", defaultOpen: true },
            createElement(
                Portal,
                null,
                createElement(DialogModule, {
                    title: "Inner",
                    defaultOpen: true,
                }),
            ),
        ),
    );
    await vi.waitFor(() => {
        expect(opened()).toEqual([true, true]);
    });

    await userEvent.keyboard("{Escape}");
    expect(opened()).toEqual([true, false]);
    await userEvent.keyboard("{Escape}");
    expect(opened()).toEqual([false, false]);
    expectPageInUse();
});

test("an opening cancelled through the pipeline does not open the Dialog", async () => {
    const ref = createRef<DialogHandleType>();
    const onOpenChange = vi.fn();
    mount(createElement(DialogModule, { title: "One", ref, onOpenChange }));
    const pipeline = ref.current?.pipeline;
    const allow = pipeline?.subscribe(() => false);

    await userEvent.click(button("Open"));
    expect(opened()).toEqual([false]);
    expect(onOpenChange).not.toHaveBeenCalled();
    expectPageInUse();

    allow?.();
    await userEvent.click(button("Open"));
    expect(opened()).toEqual([true]);
    expect(pipeline?.records().map((item) => item.cancelled)).toEqual([
        true,
        false,
    ]);
});

test("the open prop wins over a cancelled opening, and Escape and the close button still close it", async () => {
    const ref = createRef<DialogHandleType>();
    /** A Dialog that a button of the page opens. */
    function App(): ReactElement {
        const [open, setOpen] = useState(false);

        return createElement(
            "div",
            null,
            pageButton("Page", () => {
                setOpen(true);
            }),
            createElement(DialogModule, {
                title: "One",
                ref,
                open,
                onOpenChange: setOpen,
            }),
        );
    }
    mount(createElement(App));
    ref.current?.pipeline.subscribe(({ value }) =>
        value === true ? false : undefined,
    );

    for (const close of [
        () => userEvent.keyboard("{Escape}"),
        () => userEvent.click(document.querySelector("dialog button")!),
    ]) {
        await userEvent.click(button("Page"));
        expect(opened()).toEqual([true]);
        await close();
        expect(opened()).toEqual([false]);
        expectPageInUse();
    }
});

test("the pipeline follows a parent that refuses to open, and one that closes", () => {
    const ref = createRef<DialogHandleType>();
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    /** Renders the Dialog with this `open` prop. */
    const draw = (open: boolean): void => {
        flushSync(() => {
            root.render(
                createElement(DialogModule, { title: "One", ref, open }),
            );
        });
    };
    cleanups.push(() => {
        root.unmount();
    });

    draw(false);
    flushSync(() => {
        button("Open").click();
    });
    expect(opened()).toEqual([false]);
    expect(ref.current?.pipeline.get("open")).toBe(false);

    draw(true);
    expect(ref.current?.pipeline.get("open")).toBe(true);
    draw(false);
    expect(ref.current?.pipeline.get("open")).toBe(false);
});

test("onOpenChange runs when focus is back, so a parent can move it on", () => {
    const next = document.createElement("button");
    document.body.append(next);
    mount(
        createElement(DialogModule, {
            title: "One",
            defaultOpen: true,
            onOpenChange() {
                next.focus();
            },
        }),
    );

    document.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Escape", cancelable: true }),
    );
    expect(opened()).toEqual([false]);
    expect(document.activeElement).toBe(next);
});

test("a tap on the backdrop closes the Dialog and does not press the page under it", () => {
    const clicked = vi.fn();
    mount(
        createElement(
            "div",
            null,
            pageButton("Page", clicked),
            createElement(DialogModule, { title: "One", defaultOpen: true }),
        ),
    );
    const dialog = document.querySelector("dialog") as HTMLElement;
    /** Taps the corner of the window, as a finger does. */
    const press = new PointerEvent("pointerdown", {
        bubbles: true,
        cancelable: true,
        pointerType: "touch",
        clientX: 1,
        clientY: 1,
    });
    /** The click a browser sends when the finger lifts. */
    const click = (): void => {
        button("Page").dispatchEvent(
            new MouseEvent("click", { bubbles: true, detail: 1 }),
        );
    };

    dialog.dispatchEvent(press);
    expect(opened()).toEqual([false]);
    expect(press.defaultPrevented).toBe(true);
    click();
    expect(clicked).not.toHaveBeenCalled();
    click();
    expect(clicked).toHaveBeenCalledOnce();
});

test("focus ends at the first trigger when a Dialog closes under one opened from it", async () => {
    /** A Dialog, and a second one beside it that has no trigger. */
    function App(): ReactElement {
        const [first, setFirst] = useState(true);
        const [second, setSecond] = useState(false);

        return createElement(
            "div",
            null,
            createElement(
                DialogModule,
                { title: "First", triggerLabel: "Open first", open: first },
                pageButton("Next", () => {
                    setSecond(true);
                }),
            ),
            createElement(
                Dialog,
                { open: second, onOpenChange: setSecond },
                createElement(
                    DialogContent,
                    { "aria-label": "Second" },
                    pageButton("Drop first", () => {
                        setFirst(false);
                    }),
                ),
            ),
        );
    }
    mount(createElement(App));

    await userEvent.click(button("Next"));
    await userEvent.click(button("Drop first"));
    expect(opened()).toEqual([false, true]);
    await userEvent.keyboard("{Escape}");
    expect(opened()).toEqual([false, false]);
    expect(document.activeElement).toBe(button("Open first"));
});

test.each([true, false])(
    "a FocusTrap in a Dialog with modal %s leaves it to close as before",
    async (modal) => {
        for (const close of [
            () => userEvent.keyboard("{Escape}"),
            () => userEvent.click(button("Done")),
        ]) {
            mount(
                createElement(
                    Dialog,
                    { modal, defaultOpen: true },
                    createElement(
                        DialogContent,
                        { "aria-label": "Edit" },
                        createElement(
                            FocusTrap,
                            null,
                            createElement(DialogClose, null, "Done"),
                        ),
                    ),
                ),
            );
            expect(opened()).toEqual([true]);
            await close();
            await expect.poll(opened).toEqual([false]);
            cleanups.pop()?.();
            document.body.replaceChildren();
        }
    },
);

test("one press on a backdrop closes one Dialog, also when the page asks before closing", async () => {
    const asked: string[] = [];
    /** A form that asks first, and the question written before it. */
    function App(): ReactElement {
        const [form, setForm] = useState(true);
        const [question, setQuestion] = useState(false);

        return createElement(
            "div",
            null,
            createElement(
                Dialog,
                {
                    open: question,
                    onOpenChange() {
                        asked.push("question");
                        setQuestion(false);
                    },
                },
                createElement(DialogContent, { "aria-label": "Discard?" }),
            ),
            createElement(
                Dialog,
                {
                    open: form,
                    onOpenChange() {
                        asked.push("form");
                        if (asked.length > 1) setForm(false);
                        else setQuestion(true);
                    },
                },
                createElement(DialogContent, { "aria-label": "Edit" }),
            ),
        );
    }
    mount(createElement(App));
    const heard = vi.fn();

    await userEvent.keyboard("{Escape}");
    await expect.poll(opened).toEqual([true, true]);

    // The page's own listener still hears the press, with its path.
    document.addEventListener(
        "pointerdown",
        (event) => {
            heard(event.composedPath().length > 0);
        },
        { once: true },
    );
    // A real press: React draws between two listeners of it, which it does not
    // for one that a script sends.
    await userEvent.click(document.body, {
        position: { x: 1, y: 1 },
        force: true,
    });
    await expect.poll(opened).toEqual([false, true]);
    expect(asked).toEqual(["form", "question"]);
    expect(heard.mock.calls).toEqual([[true]]);
});

test("Escape closes the outer Dialog after a parent has closed the inner one", async () => {
    /** Two Dialogs, of which the page closes the inner one itself. */
    function App(): ReactElement {
        const [open, setOpen] = useState(true);

        return createElement(
            DialogModule,
            { title: "Outer", defaultOpen: true },
            createElement(
                DialogModule,
                { title: "Inner", open, modal: false },
                pageButton("Finish", () => {
                    setOpen(false);
                }),
            ),
        );
    }
    mount(createElement(App));

    await userEvent.click(button("Finish"));
    expect(opened()).toEqual([true, false]);
    await userEvent.keyboard("{Escape}");
    expect(opened()).toEqual([false, false]);
});

test.each([
    ["a panel", false],
    ["a panel", true],
    ["a Dialog that is not modal", false],
    ["a Dialog that is not modal", true],
])(
    "a Dialog that asks before %s closes is on top, drawn first: %s",
    async (kind, first) => {
        /** What the user leaves, and a question that opens as they do. */
        function App(): ReactElement {
            const [asking, setAsking] = useState(false);
            /** Opens the question in place of closing. */
            const ask = (): void => {
                setAsking(true);
            };
            const question = createElement(
                Dialog,
                { key: "question", open: asking, onOpenChange: setAsking },
                createElement(
                    DialogContent,
                    { "aria-label": "Discard?" },
                    createElement(DialogClose, null, "Keep"),
                ),
            );
            const left =
                kind === "a panel"
                    ? createElement(
                          ClickAwayListener,
                          { key: "left", onClickAway: ask },
                          createElement("div", null, "Draft"),
                      )
                    : createElement(
                          Dialog,
                          {
                              key: "left",
                              modal: false,
                              open: true,
                              onOpenChange: ask,
                          },
                          createElement(DialogContent, {
                              "aria-label": "Edit",
                          }),
                      );

            return createElement(
                "div",
                null,
                first ? [question, left] : [left, question],
            );
        }
        mount(createElement(App));
        /** The Dialog that asks. */
        const asks = document.querySelector("[aria-label='Discard?']") as HTMLDialogElement;

        for (const close of [
            () => userEvent.click(button("Keep")),
            () => userEvent.keyboard("{Escape}"),
        ]) {
            await userEvent.keyboard("{Escape}");
            await expect.poll(() => asks.open).toBe(true);
            await close();
            await expect.poll(() => asks.open).toBe(false);
        }
    },
);
