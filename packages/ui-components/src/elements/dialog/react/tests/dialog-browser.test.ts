import { StrictMode, createElement, createRef, useState } from "react";
import type { ReactElement } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { conformanceOf } from "linen-ui";
import { expect, test } from "vitest";
import { DialogModule } from "../../../../modules/dialog-module/react/dialog-module.js";
import type { DialogHandleType } from "../dialog.js";
import { dialogDefinition } from "../../core/dialog-definition.js";
import { layerStack } from "linen-ui/react";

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

test("a titled dialog passes conformance, and a missing title is reported", () => {
    const handle = createRef<DialogHandleType>();
    const named = mount(
        createElement(DialogModule, {
            ref: handle,
            title: "Confirm",
            description: "Details",
            defaultOpen: true,
        }),
    );

    try {
        const opener = handle.current?.opener ?? null;
        expect(opener).not.toBeNull();
        opener?.focus();

        expect(
            conformanceOf(dialogDefinition).run({
                root: named.host,
                dialog: {
                    pipeline: handle.current?.pipeline ?? missingPipeline(),
                    opener: opener ?? document.body,
                },
            }),
        ).toEqual([]);
    } finally {
        named.unmount();
    }

    const untitled = mount(
        createElement(DialogModule, { title: " ", defaultOpen: true }),
    );

    try {
        expect(
            conformanceOf(dialogDefinition).run({ root: untitled.host }),
        ).toEqual([
            {
                code: "missing-title",
                message: "Dialog: a title is required.",
            },
        ]);
    } finally {
        untitled.unmount();
    }
});

test("Escape uses the user Origin, a cancelled close stays open, and focus returns", () => {
    const handle = createRef<DialogHandleType>();
    const view = mount(
        createElement(DialogModule, {
            ref: handle,
            title: "Confirm",
            defaultOpen: true,
        }),
    );

    try {
        const pipeline = handle.current?.pipeline;
        const opener = handle.current?.opener ?? null;
        const dialog = view.host.querySelector("dialog");

        expect(pipeline).toBeDefined();
        expect(opener).not.toBeNull();
        expect(dialog?.open).toBe(true);
        expect(dialog?.getAttribute("data-scroll-lock")).toBe("true");

        const stop = pipeline?.subscribe(() => false);
        document.dispatchEvent(escapeKey());
        const cancelled = pipeline?.records().at(-1);
        expect(cancelled?.origin).toBe("user");
        expect(cancelled?.cancelled).toBe(true);
        expect(dialog?.open).toBe(true);
        stop?.();

        document.dispatchEvent(escapeKey());
        expect(dialog?.open).toBe(false);
        expect(document.activeElement).toBe(opener);
    } finally {
        view.unmount();
    }
});

test("nested dialogs close one at a time, top first", () => {
    const outer = createRef<DialogHandleType>();
    const inner = createRef<DialogHandleType>();
    const view = mount(
        createElement(
            DialogModule,
            { ref: outer, title: "Outer", defaultOpen: true },
            createElement(DialogModule, {
                ref: inner,
                title: "Inner",
                defaultOpen: true,
            }),
        ),
    );

    try {
        /** Every `dialog` in the view, in page order. */
        const dialogs = () => [...view.host.querySelectorAll("dialog")];
        expect(dialogs().map((dialog) => dialog.open)).toEqual([true, true]);
        document.dispatchEvent(escapeKey());
        expect(dialogs().map((dialog) => dialog.open)).toEqual([true, false]);
        expect(inner.current?.pipeline.records().at(-1)?.value).toBe(false);
        expect(outer.current?.pipeline.records().length).toBe(0);
        document.dispatchEvent(escapeKey());
        expect(dialogs().map((dialog) => dialog.open)).toEqual([false, false]);
        expect(document.activeElement).toBe(outer.current?.opener);
    } finally {
        view.unmount();
    }
});

/** A Dialog whose parent holds `open` and accepts every change. */
function Controlled(props: { readonly modal: boolean }): ReactElement {
    const [open, setOpen] = useState(false);

    return createElement(DialogModule, {
        title: "Controlled",
        open,
        modal: props.modal,
        onOpenChange: setOpen,
    });
}

/** A controlled Dialog that is not modal and starts open. */
function HeldOpen(): ReactElement {
    const [open, setOpen] = useState(true);

    return createElement(DialogModule, {
        title: "Held",
        open,
        modal: false,
        onOpenChange: setOpen,
    });
}

test("the trigger opens a dialog, and a controlled close reports the change", () => {
    const view = mount(createElement(DialogModule, { title: "Later" }));

    try {
        const dialog = view.host.querySelector("dialog");
        expect(dialog?.open).toBe(false);
        flushSync(() => {
            view.host.querySelector("button")?.click();
        });
        expect(dialog?.open).toBe(true);
        flushSync(() => {
            view.host.querySelectorAll("button")[1]?.click();
        });
        expect(dialog?.open).toBe(false);
    } finally {
        view.unmount();
    }

    const controlled = mount(createElement(Controlled, { modal: false }));
    try {
        expect(controlled.host.querySelector("dialog")?.open).toBe(false);
        flushSync(() => {
            controlled.host.querySelector("button")?.click();
        });
        expect(controlled.host.querySelector("dialog")?.open).toBe(true);
        flushSync(() => {
            controlled.host.querySelectorAll("button")[1]?.click();
        });
        expect(controlled.host.querySelector("dialog")?.open).toBe(false);
    } finally {
        controlled.unmount();
    }

    const held = mount(createElement(HeldOpen));
    try {
        expect(held.host.querySelector("dialog")?.open).toBe(true);
    } finally {
        held.unmount();
    }
});

test("an open dialog can render again without leaving the stack stuck", () => {
    const view = mount(createElement(Controlled, { modal: true }));

    try {
        flushSync(() => {
            view.host.querySelector("button")?.click();
        });
        expect(view.host.querySelector("dialog")?.open).toBe(true);
    } finally {
        view.unmount();
    }

    expect(document.querySelector("dialog")).toBeNull();
});

test("the close button closes its own dialog, and a cancelled close stays open", () => {
    const handle = createRef<DialogHandleType>();
    const view = mount(
        createElement(DialogModule, {
            ref: handle,
            title: "Confirm",
            triggerLabel: "Review",
            defaultOpen: true,
        }),
    );

    try {
        const pipeline = handle.current?.pipeline;
        const opener = handle.current?.opener ?? null;
        const dialog = view.host.querySelector("dialog");
        const close = dialog?.querySelector("button");
        const heard: string[] = [];
        /** Records the key of each `keydown` that reaches the document. */
        const hear = (event: KeyboardEvent): void => {
            heard.push(event.key);
        };

        document.addEventListener("keydown", hear);
        expect(opener?.textContent).toBe("Review");
        expect(close?.getAttribute("aria-label")).toBe("Close");

        const stop = pipeline?.subscribe(() => false);
        close?.click();
        const cancelled = pipeline?.records().at(-1);
        expect(cancelled?.origin).toBe("user");
        expect(cancelled?.cancelled).toBe(true);
        expect(dialog?.open).toBe(true);
        stop?.();

        close?.click();
        document.removeEventListener("keydown", hear);

        expect(dialog?.open).toBe(false);
        expect(document.activeElement).toBe(opener);
        expect(heard).toEqual([]);
    } finally {
        view.unmount();
    }
});

test("the close button of a dialog under another does nothing", () => {
    const view = mount(
        createElement(
            DialogModule,
            { title: "Outer", defaultOpen: true, modal: false },
            createElement(DialogModule, {
                title: "Inner",
                defaultOpen: true,
                modal: false,
            }),
        ),
    );

    try {
        /** Every `dialog` in the view, outer first. */
        const dialogs = () => [...view.host.querySelectorAll("dialog")];
        const buttons = [...view.host.querySelectorAll("button")];
        const innerClose = buttons.at(-2);
        const outerClose = buttons.at(-1);

        outerClose?.click();
        expect(dialogs().map((dialog) => dialog.open)).toEqual([true, true]);

        innerClose?.click();
        expect(dialogs().map((dialog) => dialog.open)).toEqual([true, false]);

        outerClose?.click();
        expect(dialogs().map((dialog) => dialog.open)).toEqual([false, false]);
    } finally {
        view.unmount();
    }
});

/** A new Escape `keydown` to dispatch. */
function escapeKey(): KeyboardEvent {
    return new KeyboardEvent("keydown", {
        key: "Escape",
        bubbles: true,
        cancelable: true,
    });
}

/** Fails the test where the handle has no Change pipeline. */
function missingPipeline(): DialogHandleType["pipeline"] {
    throw new Error("the dialog pipeline was missing");
}

test("unmounting an open Dialog takes it off the stack and lifts the inert marks", () => {
    const outside = document.createElement("button");
    outside.type = "button";
    document.body.append(outside);

    const view = mount(
        createElement(DialogModule, { title: "Confirm", defaultOpen: true }),
    );
    const dialog = view.host.querySelector("dialog") as HTMLDialogElement;

    try {
        expect(layerStack.isTop(dialog)).toBe(true);
        expect(outside.hasAttribute("inert")).toBe(true);
    } finally {
        view.unmount();
    }

    expect(layerStack.isTop(dialog)).toBe(false);
    expect(outside.hasAttribute("inert")).toBe(false);
    outside.remove();
});

/** How many elements of the page are `inert`. */
function inertLeft(): number {
    return document.querySelectorAll("[inert]").length;
}

test("a controlled modal dialog that closes leaves no mark on the layer or the page", () => {
    const outside = document.createElement("button");
    outside.type = "button";
    document.body.append(outside);
    const view = mount(createElement(Controlled, { modal: true }));

    try {
        flushSync(() => {
            view.host.querySelector("button")?.click();
        });
        const dialog = view.host.querySelector("dialog") as HTMLDialogElement;
        expect(dialog.open).toBe(true);
        expect(dialog.getAttribute("aria-modal")).toBe("true");
        expect(outside.hasAttribute("inert")).toBe(true);

        flushSync(() => {
            dialog.querySelector("button")?.click();
        });
        expect(dialog.open).toBe(false);
        expect(dialog.hasAttribute("aria-modal")).toBe(false);
        expect(dialog.hasAttribute("data-scroll-lock")).toBe(false);
        expect(dialog.hasAttribute("tabindex")).toBe(false);
        expect(inertLeft()).toBe(0);
        expect(document.activeElement).toBe(view.host.querySelector("button"));
    } finally {
        view.unmount();
        outside.remove();
    }
});

test("a Dialog unmounted while open lifts the page, returns focus, and a second Dialog still works", () => {
    const outside = document.createElement("button");
    outside.type = "button";
    document.body.append(outside);
    outside.focus();

    const first = mount(
        createElement(DialogModule, { title: "One", defaultOpen: true }),
    );

    try {
        expect(outside.hasAttribute("inert")).toBe(true);
        first.unmount();
        expect(inertLeft()).toBe(0);
        expect(document.activeElement).toBe(outside);

        const handle = createRef<DialogHandleType>();
        const second = mount(
            createElement(DialogModule, {
                ref: handle,
                title: "Two",
                defaultOpen: true,
            }),
        );

        try {
            const dialog = second.host.querySelector("dialog") as HTMLDialogElement;
            expect(layerStack.isTop(dialog)).toBe(true);
            expect(outside.hasAttribute("inert")).toBe(true);
            document.dispatchEvent(escapeKey());
            expect(dialog.open).toBe(false);
            expect(inertLeft()).toBe(0);
        } finally {
            second.unmount();
        }
    } finally {
        outside.remove();
    }
});

test("an open Dialog in StrictMode closes once on Escape and leaves nothing behind", () => {
    const outside = document.createElement("button");
    outside.type = "button";
    document.body.append(outside);
    outside.focus();

    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    flushSync(() => {
        root.render(
            createElement(
                StrictMode,
                null,
                createElement(DialogModule, {
                    title: "Strict",
                    defaultOpen: true,
                }),
            ),
        );
    });

    try {
        const dialog = host.querySelector("dialog") as HTMLDialogElement;
        expect(dialog.open).toBe(true);
        expect(layerStack.isTop(dialog)).toBe(true);
        document.dispatchEvent(escapeKey());
        expect(dialog.open).toBe(false);
        expect(layerStack.isTop(dialog)).toBe(false);
        expect(document.activeElement).toBe(host.querySelector("button"));
        expect(inertLeft()).toBe(0);
    } finally {
        flushSync(() => {
            root.unmount();
        });
        host.remove();
        outside.remove();
    }
});

test("one Escape closes only the inner Dialog, and a focus change after it closes no other", () => {
    const view = mount(
        createElement(
            DialogModule,
            { title: "Outer", defaultOpen: true },
            createElement(DialogModule, { title: "Inner", defaultOpen: true }),
        ),
    );

    try {
        const dialogs = [...view.host.querySelectorAll("dialog")];
        document.dispatchEvent(escapeKey());
        expect(dialogs.map((dialog) => dialog.open)).toEqual([true, false]);

        // Focus moving away right after a close does not close the outer one.
        (document.activeElement as HTMLElement | null)?.blur();
        document.body.dispatchEvent(
            new FocusEvent("focusout", { bubbles: true, relatedTarget: null }),
        );
        expect(dialogs.map((dialog) => dialog.open)).toEqual([true, false]);
        expect(layerStack.isTop(dialogs[0] as HTMLDialogElement)).toBe(true);
    } finally {
        view.unmount();
    }
});
