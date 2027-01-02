import { createElement, createRef, useLayoutEffect, useState } from "react";
import type { ReactElement, ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import { Dialog } from "../dialog.js";
import type { DialogHandleType, DialogPropsType } from "../dialog.js";
import { conformanceOf } from "linen-ui";
import { dialogDefinition } from "../../core/dialog-definition.js";
import {
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogTitle,
    DialogTrigger,
} from "../dialog-parts.js";
import type { DialogClosePropsType } from "../dialog-parts.js";
import { Icon } from "../../../icon/react/icon.js";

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

/**
 * A composed Dialog with a trigger, a Cancel and a Save changes button.
 * `save` holds the Props of the second.
 */
function editProfile(
    root: DialogPropsType,
    save: DialogClosePropsType = {},
): ReactElement {
    return createElement(
        Dialog,
        root,
        createElement(DialogTrigger, null, "Edit profile"),
        createElement(
            DialogContent,
            null,
            createElement(DialogTitle, null, "Edit profile"),
            createElement(
                DialogDescription,
                null,
                "You can change these later.",
            ),
            createElement(DialogClose, { variant: "ghost" }, "Cancel"),
            createElement(DialogClose, save, "Save changes"),
        ),
    );
}

/** The button in `host` whose text is `words`. It throws when none is. */
function button(host: ParentNode, words: string): HTMLButtonElement {
    const found = [...host.querySelectorAll("button")].find(
        (item) => item.textContent === words,
    );
    if (found === undefined) throw new Error(`no button says ${words}`);

    return found;
}

/** Clicks `target` and applies the updates. */
function press(target: HTMLElement): void {
    flushSync(() => {
        target.click();
    });
}

test("the trigger opens a composed Dialog, and each DialogClose closes it", () => {
    const handle = createRef<DialogHandleType>();
    const view = mount(editProfile({ ref: handle }));

    try {
        const dialog = view.host.querySelector("dialog");
        const trigger = button(view.host, "Edit profile");
        expect(handle.current?.opener).toBe(trigger);
        expect(dialog?.open).toBe(false);

        for (const words of ["Cancel", "Save changes"]) {
            trigger.focus();
            press(trigger);
            expect(dialog?.open).toBe(true);

            press(button(view.host, words));
            expect(dialog?.open).toBe(false);
            expect(document.activeElement).toBe(trigger);
        }

        expect(
            handle.current?.pipeline.records().map((record) => record.value),
        ).toEqual([true, false, true, false]);
    } finally {
        view.unmount();
    }
});

test("a composed Dialog is named by its title and described by its description", () => {
    const handle = createRef<DialogHandleType>();
    const view = mount(editProfile({ ref: handle, defaultOpen: true }));

    try {
        const dialog = view.host.querySelector("dialog");
        const title = view.host.querySelector("h2");
        const description = view.host.querySelector("p");
        const opener = handle.current?.opener ?? document.body;
        opener.focus();

        expect(title?.textContent).toBe("Edit profile");
        expect(dialog?.getAttribute("aria-labelledby")).toBe(title?.id);
        expect(dialog?.getAttribute("aria-describedby")).toBe(description?.id);
        expect(title?.id).not.toBe(description?.id);

        expect(
            conformanceOf(dialogDefinition).run({
                root: view.host,
                dialog: {
                    pipeline: handle.current?.pipeline ?? missingPipeline(),
                    opener,
                },
            }),
        ).toEqual([]);
    } finally {
        view.unmount();
    }
});

test("removing the description clears its id", () => {
    /** An open Dialog, with a description only when `show` is true. */
    function described(show: boolean): ReactElement {
        return createElement(
            Dialog,
            { defaultOpen: true },
            createElement(DialogTrigger, null, "Open"),
            createElement(
                DialogContent,
                null,
                createElement(DialogTitle, null, "Confirm"),
                show ? createElement(DialogDescription, null, "Details") : null,
            ),
        );
    }

    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);

    try {
        flushSync(() => {
            root.render(described(true));
        });
        const dialog = host.querySelector("dialog");
        expect(dialog?.hasAttribute("aria-describedby")).toBe(true);

        flushSync(() => {
            root.render(described(false));
        });
        expect(dialog?.hasAttribute("aria-describedby")).toBe(false);
    } finally {
        root.unmount();
        host.remove();
    }
});

test("a Dialog with no description does not point at a missing id", () => {
    const view = mount(
        createElement(
            Dialog,
            { defaultOpen: true },
            createElement(DialogTrigger, null, "Open"),
            createElement(
                DialogContent,
                null,
                createElement(DialogTitle, null, "Confirm"),
                "Body",
            ),
        ),
    );

    try {
        expect(
            view.host.querySelector("dialog")?.hasAttribute("aria-describedby"),
        ).toBe(false);
    } finally {
        view.unmount();
    }
});

test("a composition with no title is reported, whatever its buttons say", () => {
    const view = mount(
        createElement(
            Dialog,
            { defaultOpen: true },
            createElement(DialogTrigger, null, "Open"),
            createElement(
                DialogContent,
                null,
                "Body",
                createElement(DialogClose, null, "Done"),
            ),
        ),
    );

    try {
        expect(
            conformanceOf(dialogDefinition).run({ root: view.host }),
        ).toEqual([
            {
                code: "missing-title",
                message: "Dialog: a title is required.",
            },
        ]);
    } finally {
        view.unmount();
    }
});

test("a composition with no title can be named by aria-label", () => {
    const view = mount(
        createElement(
            Dialog,
            { defaultOpen: true },
            createElement(DialogTrigger, null, "Open"),
            createElement(
                DialogContent,
                { "aria-label": "Search" },
                "Body",
                createElement(DialogClose, null, "Done"),
            ),
        ),
    );

    try {
        const dialog = view.host.querySelector("dialog");
        expect(dialog?.getAttribute("aria-label")).toBe("Search");
        expect(dialog?.hasAttribute("aria-labelledby")).toBe(false);
        expect(
            conformanceOf(dialogDefinition).run({ root: view.host }),
        ).toEqual([]);
    } finally {
        view.unmount();
    }
});

test("a DialogClose is named Close with an X or an icon of the app, and by the words it is given", () => {
    const picture = createElement(Icon, { name: "arrow-left" });
    const cases: [string, DialogClosePropsType, string | null, "own"?][] = [
        ["nothing", {}, "Close"],
        ["blank words", { children: " " }, "Close"],
        ["a blank label", { label: "" }, "Close"],
        ["content left out by a condition", { children: false }, "Close"],
        ["nothing but a name", { "aria-label": "Dismiss" }, "Dismiss"],
        [
            "a name that is not there",
            { "aria-label": undefined } as object,
            "Close",
        ],
        ["words", { children: "Back" }, null],
        ["a label", { label: "Back" }, null],
        [
            "words in an element",
            { children: createElement("b", null, "Back") },
            null,
        ],
        ["a number", { children: 0 }, "Close", "own"],
        [
            "an Icon with a name",
            { children: picture, "aria-label": "Back" },
            "Back",
        ],
        ["an Icon with no name", { children: picture }, "Close", "own"],
        [
            "an Icon with a name that is not there",
            { children: picture, "aria-label": undefined } as object,
            "Close",
            "own",
        ],
        [
            "a child that names itself",
            {
                asChild: true,
                children: createElement(
                    "a",
                    { href: "#", "aria-label": "Back" },
                    picture,
                ),
            },
            "Back",
        ],
    ];

    for (const [what, props, name, own] of cases) {
        const view = mount(
            createElement(
                Dialog,
                { defaultOpen: true },
                createElement(
                    DialogContent,
                    null,
                    createElement(DialogTitle, null, "Confirm"),
                    createElement(DialogClose, props),
                ),
            ),
        );
        try {
            const close = view.host.querySelector("dialog > button, dialog > a");
            expect(close?.getAttribute("aria-label"), what).toBe(name);
            expect(close?.querySelector(".lucide-x") !== null, what).toBe(
                own === undefined && (name === "Close" || name === "Dismiss"),
            );
        } finally {
            view.unmount();
        }
    }
});

test("a DialogClose follows its content, and gives its element to the ref", () => {
    const object = createRef<HTMLElement>();
    const seen: (HTMLElement | null)[] = [];
    /** A Dialog whose close button shows `children`. */
    const dialog = (children: string | ReactElement): ReactElement =>
        createElement(
            Dialog,
            { defaultOpen: true },
            createElement(
                DialogContent,
                null,
                createElement(DialogTitle, null, "Confirm"),
                createElement(DialogClose, { ref: object, children }),
                createElement(DialogClose, { ref: keep }, "Done"),
            ),
        );
    /** Keeps each element the ref is given. */
    function keep(node: HTMLElement | null): void {
        seen.push(node);
    }

    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    try {
        const picture = createElement(Icon, { name: "arrow-left" });
        for (const [content, name] of [
            ["", "Close"],
            ["Back", null],
            [picture, "Close"],
            ["", "Close"],
        ] as const) {
            flushSync(() => {
                root.render(dialog(content));
            });
            expect(object.current?.getAttribute("aria-label")).toBe(name);
        }
        expect(object.current).toBe(host.querySelector("dialog > button"));
        expect(seen).toEqual([button(host, "Done")]);
    } finally {
        root.unmount();
        host.remove();
    }
});

test("a DialogClose runs its own press first and waits for a promise", async () => {
    const calls: string[] = [];
    /** Resolves the promise `saved`. */
    let finish: () => void = () => undefined;
    const saved = new Promise<void>((resolve) => {
        finish = resolve;
    });
    const view = mount(
        editProfile(
            { defaultOpen: true },
            {
                onClick() {
                    calls.push("save");

                    return saved;
                },
            },
        ),
    );

    try {
        const dialog = view.host.querySelector("dialog");
        press(button(view.host, "Save changes"));
        expect(calls).toEqual(["save"]);
        expect(dialog?.open).toBe(true);

        finish();
        await saved;
        await Promise.resolve();
        expect(dialog?.open).toBe(false);
    } finally {
        view.unmount();
    }
});

test("a save that ends late leaves a Dialog that was opened again open", async () => {
    let finish: () => void = () => undefined;
    const saved = new Promise<void>((resolve) => {
        finish = resolve;
    });
    const view = mount(
        editProfile({ defaultOpen: true }, { onClick: () => saved }),
    );

    try {
        const dialog = view.host.querySelector("dialog");
        press(button(view.host, "Save changes"));
        await userEvent.keyboard("{Escape}");
        await expect.poll(() => dialog?.open).toBe(false);
        press(button(view.host, "Edit profile"));
        expect(dialog?.open).toBe(true);

        finish();
        // The Button is free again only after the late close would have run.
        await expect
            .poll(() => button(view.host, "Save changes").ariaBusy)
            .not.toBe("true");
        expect(dialog?.open).toBe(true);

        press(button(view.host, "Save changes"));
        await expect.poll(() => dialog?.open).toBe(false);
    } finally {
        view.unmount();
    }
});

test("a save closes a Dialog whose parent refused an earlier close", async () => {
    let finish: () => void = () => undefined;
    const saved = new Promise<void>((resolve) => {
        finish = resolve;
    });
    const asked: boolean[] = [];
    const view = mount(
        editProfile(
            { open: true, onOpenChange: (open) => asked.push(open) },
            { onClick: () => saved },
        ),
    );

    try {
        press(button(view.host, "Save changes"));
        await userEvent.keyboard("{Escape}");
        expect(asked).toEqual([false]);

        finish();
        await expect.poll(() => asked).toEqual([false, false]);
    } finally {
        view.unmount();
    }
});

test("a trigger runs its own press as well as opening", () => {
    const calls: string[] = [];
    const view = mount(
        createElement(
            Dialog,
            null,
            createElement(
                DialogTrigger,
                {
                    onClick() {
                        calls.push("pressed");
                    },
                },
                "Open",
            ),
            createElement(
                DialogContent,
                null,
                createElement(DialogTitle, null, "Confirm"),
            ),
        ),
    );

    try {
        press(button(view.host, "Open"));
        expect(calls).toEqual(["pressed"]);
        expect(view.host.querySelector("dialog")?.open).toBe(true);
    } finally {
        view.unmount();
    }
});

/**
 * A controlled Dialog with no `DialogTrigger`, opened by a button beside
 * it.
 */
function OpenedFromOutside(): ReactElement {
    const [open, setOpen] = useState(false);

    return createElement(
        "div",
        null,
        createElement(
            "button",
            {
                type: "button",
                onClick() {
                    setOpen(true);
                },
            },
            "Open from here",
        ),
        createElement(
            Dialog,
            { open, onOpenChange: setOpen },
            createElement(
                DialogContent,
                null,
                createElement(DialogTitle, null, "Confirm"),
                createElement(DialogClose, null, "Done"),
            ),
        ),
    );
}

test("a Dialog with no trigger opens, and focus returns to where it was", () => {
    const view = mount(createElement(OpenedFromOutside));

    try {
        const dialog = view.host.querySelector("dialog");
        const outside = button(view.host, "Open from here");
        expect(dialog?.open).toBe(false);

        outside.focus();
        press(outside);
        expect(dialog?.open).toBe(true);
        expect(document.activeElement).toBe(button(view.host, "Done"));

        flushSync(() => {
            document.dispatchEvent(
                new KeyboardEvent("keydown", {
                    key: "Escape",
                    bubbles: true,
                    cancelable: true,
                }),
            );
        });
        expect(dialog?.open).toBe(false);
        expect(document.activeElement).toBe(outside);

        press(outside);
        expect(dialog?.open).toBe(true);

        press(button(view.host, "Done"));
        expect(dialog?.open).toBe(false);
        expect(document.activeElement).toBe(outside);
    } finally {
        view.unmount();
    }
});

test("a Dialog with no trigger opens when nothing has focus", () => {
    Object.defineProperty(document, "activeElement", {
        configurable: true,
        get: () => null,
    });

    try {
        const view = mount(
            createElement(
                Dialog,
                { defaultOpen: true, modal: false },
                createElement(
                    DialogContent,
                    null,
                    createElement(DialogTitle, null, "Confirm"),
                ),
            ),
        );

        expect(view.host.querySelector("dialog")?.open).toBe(true);
        view.unmount();
    } finally {
        Reflect.deleteProperty(document, "activeElement");
    }

    expect(document.activeElement).not.toBeNull();
});

/** Fails the test where the handle has no Change pipeline. */
function missingPipeline(): DialogHandleType["pipeline"] {
    throw new Error("the dialog pipeline was missing");
}

/** An Escape press on the page, with its updates applied. */
function escape(): void {
    flushSync(() => {
        document.dispatchEvent(
            new KeyboardEvent("keydown", {
                key: "Escape",
                bubbles: true,
                cancelable: true,
            }),
        );
    });
}

test("a controlled Dialog that refuses to close stays open and trapped, and Escape works again", () => {
    const asked: boolean[] = [];
    const view = mount(
        editProfile({
            open: true,
            onOpenChange(next) {
                asked.push(next);
            },
        }),
    );

    try {
        const dialog = view.host.querySelector("dialog");
        escape();
        expect(asked).toEqual([false]);
        expect(dialog?.open).toBe(true);
        expect(dialog?.matches(":modal")).toBe(true);
        expect(view.host.querySelector("button")?.hasAttribute("inert")).toBe(
            true,
        );

        escape();
        expect(asked).toEqual([false, false]);
        expect(dialog?.open).toBe(true);
    } finally {
        view.unmount();
    }
});

test("a controlled Dialog closes and lifts the inert marks when the parent says so", () => {
    /** A parent that closes the Dialog when it asks to. */
    function Parent(): ReactElement {
        const [open, setOpen] = useState(true);

        return editProfile({ open, onOpenChange: setOpen });
    }

    const outside = document.createElement("p");
    document.body.append(outside);
    const view = mount(createElement(Parent));

    try {
        expect(outside.hasAttribute("inert")).toBe(true);
        escape();
        expect(view.host.querySelector("dialog")?.open).toBe(false);
        expect(outside.hasAttribute("inert")).toBe(false);
    } finally {
        view.unmount();
        outside.remove();
    }
});

test("a new inline onOpenChange does not bind the Dialog again, and the latest one is called", () => {
    const calls: string[] = [];
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    /**
     * Renders the open Dialog with an `onOpenChange` of its own that records
     * `name`.
     */
    const draw = (name: string): void => {
        flushSync(() => {
            root.render(
                editProfile({
                    open: true,
                    onOpenChange() {
                        calls.push(name);
                    },
                }),
            );
        });
    };

    try {
        draw("first");
        const dialog = host.querySelector("dialog");
        let closes = 0;
        const original = dialog?.close.bind(dialog);
        if (dialog !== null && original !== undefined) {
            dialog.close = () => {
                closes += 1;
                original();
            };
        }
        draw("second");
        draw("third");
        expect(closes).toBe(0);
        escape();
        expect(calls).toEqual(["third"]);
    } finally {
        root.unmount();
        host.remove();
    }
});

test("the trigger says it opens a dialog, and whether it is open", () => {
    const view = mount(editProfile({}));

    try {
        const trigger = button(view.host, "Edit profile");
        expect(trigger.getAttribute("aria-haspopup")).toBe("dialog");
        expect(trigger.getAttribute("aria-expanded")).toBe("false");
        press(trigger);
        expect(trigger.getAttribute("aria-expanded")).toBe("true");
    } finally {
        view.unmount();
    }
});

/** A Dialog named "Rename" whose form closes it natively. */
function formDialog(root: DialogPropsType): ReactElement {
    return createElement(
        Dialog,
        root,
        createElement(DialogTrigger, null, "Rename"),
        createElement(
            DialogContent,
            { "aria-label": "Rename" },
            createElement(
                "form",
                { method: "dialog" },
                createElement("button", null, "OK"),
            ),
        ),
    );
}

/** Presses OK for real and waits for the native `close` event. */
async function submit(host: HTMLElement): Promise<HTMLDialogElement> {
    const dialog = host.querySelector("dialog") as HTMLDialogElement;
    const closed = new Promise((resolve) => {
        dialog.addEventListener("close", resolve, { once: true });
    });
    await userEvent.click(button(host, "OK"));
    await closed;
    // React draws the answer of a parent in a microtask.
    await new Promise((resolve) => {
        setTimeout(resolve, 20);
    });

    return dialog;
}

test("a form that closes the dialog natively closes the Dialog", async () => {
    const asked: boolean[] = [];
    const view = mount(
        formDialog({
            onOpenChange(open) {
                asked.push(open);
            },
        }),
    );

    try {
        const trigger = button(view.host, "Rename");
        await userEvent.click(trigger);
        const dialog = await submit(view.host);
        expect(asked).toEqual([true, false]);
        expect(dialog.open).toBe(false);
        expect(document.querySelectorAll("[inert]")).toHaveLength(0);
        expect(document.documentElement.style.overflow).toBe("");
        expect(document.activeElement).toBe(trigger);

        await userEvent.click(trigger);
        expect(dialog.open).toBe(true);
    } finally {
        view.unmount();
    }
});

test("a native close that the parent accepts leaves the Dialog closed", async () => {
    /** A Dialog whose parent follows `onOpenChange`. */
    function Controlled(): ReactElement {
        const [open, setOpen] = useState(true);

        return formDialog({ open, onOpenChange: setOpen });
    }
    const view = mount(createElement(Controlled));

    try {
        expect((await submit(view.host)).open).toBe(false);
        expect(document.querySelectorAll("[inert]")).toHaveLength(0);
    } finally {
        view.unmount();
    }
});

test("a native close that is refused shows the Dialog again", async () => {
    let asked = 0;
    const kept = mount(
        formDialog({
            open: true,
            onOpenChange() {
                asked += 1;
            },
        }),
    );

    try {
        expect((await submit(kept.host)).matches(":modal")).toBe(true);
        expect((await submit(kept.host)).matches(":modal")).toBe(true);
        expect(asked).toBe(2);
    } finally {
        kept.unmount();
    }

    const ref = createRef<DialogHandleType>();
    const cancelled = mount(formDialog({ defaultOpen: true, ref }));

    try {
        ref.current?.pipeline.subscribe(() => false);
        expect((await submit(cancelled.host)).matches(":modal")).toBe(true);
    } finally {
        cancelled.unmount();
    }
});

test("a DialogClose closes at once after an onClick that returns a value of no use", () => {
    const pressed: string[] = [];
    /** Typed as nothing, but gives the new length. */
    const onClick: () => void = () => pressed.push("save");
    const view = mount(
        createElement(
            Dialog,
            { defaultOpen: true },
            createElement(
                DialogContent,
                { "aria-label": "Edit" },
                createElement(DialogClose, { onClick }, "Save"),
            ),
        ),
    );

    try {
        view.host.querySelector("button")?.click();
        expect(pressed).toEqual(["save"]);
        expect(view.host.querySelector("dialog")?.open).toBe(false);
    } finally {
        view.unmount();
    }
});

test.each([
    [true, false],
    [true, true],
    [false, false],
    [false, true],
])(
    "with modal %s and defaultOpen %s, focus starts on initialFocus each time",
    async (modal, defaultOpen) => {
        const name = createRef<HTMLInputElement>();
        const view = mount(
            createElement(
                Dialog,
                { modal, defaultOpen },
                createElement(DialogTrigger, null, "Open"),
                createElement(
                    DialogContent,
                    { "aria-label": "Edit", initialFocus: name },
                    createElement("form", { method: "dialog" }, [
                        createElement("button", { key: "x" }, "Send"),
                        createElement("input", { key: "name", ref: name }),
                    ]),
                ),
            ),
        );
        const dialog = view.host.querySelector("dialog");

        try {
            for (let time = 0; time < 2; time += 1) {
                if (dialog?.open !== true) {
                    await userEvent.click(button(view.host, "Open"));
                }
                await expect
                    .poll(() => document.activeElement)
                    .toBe(name.current);
                await userEvent.keyboard("{Escape}");
                await expect.poll(() => dialog?.open).toBe(false);
            }
        } finally {
            view.unmount();
        }
    },
);

test("a Dialog shown again after a refused native close starts on initialFocus", async () => {
    const name = createRef<HTMLInputElement>();
    const view = mount(
        createElement(
            Dialog,
            { open: true },
            createElement(
                DialogContent,
                { "aria-label": "Edit", initialFocus: name },
                createElement("button", null, "First"),
                createElement("input", { ref: name }),
            ),
        ),
    );
    const dialog = view.host.querySelector("dialog");

    try {
        button(view.host, "First").focus();
        dialog?.close();
        await expect.poll(() => dialog?.open).toBe(true);
        expect(document.activeElement).toBe(name.current);
    } finally {
        view.unmount();
    }
});

test("every Part takes a className, a native prop and a ref of the caller", () => {
    const content = createRef<HTMLDialogElement>();
    const trigger = createRef<HTMLElement>();
    const view = mount(
        createElement(
            Dialog,
            { defaultOpen: true },
            createElement(DialogTrigger, { ref: trigger }, "Edit"),
            createElement(
                DialogContent,
                { ref: content, id: "content", className: "mine" },
                createElement(
                    DialogTitle,
                    { className: "big", lang: "en" },
                    "Title",
                ),
                createElement(
                    DialogDescription,
                    { className: "quiet", lang: "en" },
                    "Words",
                ),
            ),
        ),
    );

    try {
        const dialog = view.host.querySelector("dialog");
        expect(content.current).toBe(dialog);
        expect(dialog?.id).toBe("content");
        expect(dialog?.className).toContain("mine");
        expect(trigger.current).toBe(button(view.host, "Edit"));
        const title = view.host.querySelector("h2");
        expect(title?.className).toBe("text-lg leading-6 font-semibold big");
        expect(title?.lang).toBe("en");
        expect(view.host.querySelector("p")?.className).toBe("text-sm text-muted-foreground quiet");
    } finally {
        view.unmount();
    }
});

test("the ref of the trigger and of the content has its element in an effect of the app", () => {
    const seen: (string | undefined)[] = [];
    const trigger = createRef<HTMLElement>();
    const content = createRef<HTMLDialogElement>();
    /** Reads both refs as it is mounted. */
    function App(): ReactElement {
        useLayoutEffect(() => {
            seen.push(trigger.current?.tagName, content.current?.tagName);
        }, []);

        return createElement(
            Dialog,
            null,
            createElement(DialogTrigger, { ref: trigger }, "Edit"),
            createElement(DialogContent, {
                ref: content,
                "aria-label": "Edit",
            }),
        );
    }
    const view = mount(createElement(App));

    expect(seen).toEqual(["BUTTON", "DIALOG"]);
    view.unmount();
});

test("a ref that is a new function each time does not show an open Dialog again", () => {
    const refs: (Element | null)[] = [];
    /** Draws an open Dialog with a new function for the ref of each Part. */
    const drawn = (): ReactElement =>
        createElement(
            Dialog,
            { open: true },
            createElement(
                DialogTrigger,
                { ref: (node) => void refs.push(node) },
                "Edit",
            ),
            createElement(
                DialogContent,
                { ref: (node) => void refs.push(node), "aria-label": "Edit" },
                createElement("button", null, "First"),
                createElement("button", null, "Second"),
            ),
        );
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    flushSync(() => {
        root.render(drawn());
    });
    const second = button(host, "Second");
    second.focus();
    flushSync(() => {
        root.render(drawn());
    });

    expect(host.querySelector("dialog")?.matches(":modal")).toBe(true);
    expect(document.activeElement).toBe(second);
    expect(new Set(refs.slice(-2))).toEqual(
        new Set([button(host, "Edit"), host.querySelector("dialog")]),
    );
    root.unmount();
    host.remove();
});

test("a description stays when your own aria-describedby changes", () => {
    /** An open Dialog with this value of its own. */
    const drawn = (own: string | undefined): ReactElement =>
        createElement(
            Dialog,
            { open: true },
            createElement(
                DialogContent,
                { "aria-label": "Edit profile", "aria-describedby": own },
                createElement(DialogDescription, null, "Details"),
            ),
        );
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    /** Draws it, and gives what describes the dialog. */
    const describedBy = (own: string | undefined): string | null => {
        flushSync(() => {
            root.render(drawn(own));
        });

        return (
            host.querySelector("dialog")?.getAttribute("aria-describedby") ??
            null
        );
    };

    const id = describedBy(undefined);
    expect(id).toBe(host.querySelector("p")?.id);
    expect(describedBy("error")).toBe(`error ${String(id)}`);
    expect(describedBy("help")).toBe(`help ${String(id)}`);
    expect(describedBy(undefined)).toBe(id);
    root.unmount();
    host.remove();
});

test("a description stays when only the content is drawn again with another aria-describedby", () => {
    let fail = (): void => undefined;
    /** A content with a state of its own, and the description as children. */
    function Fields({ children }: { children?: ReactNode }): ReactElement {
        const [error, setError] = useState<string>();
        useLayoutEffect(() => {
            fail = () => {
                setError("error");
            };
        }, []);

        return createElement(
            DialogContent,
            { "aria-label": "Edit profile", "aria-describedby": error },
            children,
        );
    }
    const view = mount(
        createElement(
            Dialog,
            { open: true },
            createElement(
                Fields,
                null,
                createElement(DialogDescription, null, "Details"),
            ),
        ),
    );
    flushSync(() => {
        fail();
    });

    expect(
        view.host.querySelector("dialog")?.getAttribute("aria-describedby"),
    ).toBe(`error ${String(view.host.querySelector("p")?.id)}`);
    view.unmount();
});

test("a description is added to your own aria-describedby, and taken off", () => {
    /** An open Dialog whose description can be left out. */
    const drawn = (described: boolean, own = "own"): ReactElement =>
        createElement(
            Dialog,
            { open: true },
            createElement(
                DialogContent,
                { "aria-describedby": own },
                createElement(DialogTitle, null, "Edit profile"),
                described
                    ? createElement(DialogDescription, null, "Details")
                    : null,
            ),
        );
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    flushSync(() => {
        root.render(drawn(true));
    });
    const layer = host.querySelector("dialog") as HTMLDialogElement;
    const details = host.querySelector("p") as HTMLParagraphElement;

    expect(layer.getAttribute("aria-describedby")).toBe(`own ${details.id}`);
    flushSync(() => {
        root.render(drawn(false));
    });
    expect(layer.getAttribute("aria-describedby")).toBe("own");

    // An id that came in meanwhile, such as that of an error, stays.
    flushSync(() => {
        root.render(drawn(true));
    });
    flushSync(() => {
        root.render(drawn(true, "own text-error text-help"));
    });
    flushSync(() => {
        root.render(drawn(false, "own text-error text-help"));
    });
    expect(layer.getAttribute("aria-describedby")).toBe("own text-error text-help");
    root.unmount();
    host.remove();
});
