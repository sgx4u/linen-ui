import { createElement, useState } from "react";
import type { ReactElement } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { afterEach, expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import { DialogModule } from "../../../../modules/dialog-module/react/dialog-module.js";
import { DialogClose } from "../dialog-parts.js";
import { Dialog } from "../dialog.js";
import type { DialogModulePropsType } from "../../../../modules/dialog-module/react/dialog-module.js";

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

/** A Dialog whose Props a test can change, with a field inside it. */
function harness(start: DialogModulePropsType): {
    readonly host: HTMLElement;
    readonly set: (next: Partial<DialogModulePropsType>) => void;
} {
    /** Merges new Props into the mounted Dialog. It is set on render. */
    let change: (next: Partial<DialogModulePropsType>) => void = () =>
        undefined;

    /** Keeps the Dialog's Props in state and hands out how to change them. */
    function Page(): ReactElement {
        const [props, setProps] = useState(start);
        change = (next) => {
            flushSync(() => {
                setProps((current) => ({ ...current, ...next }));
            });
        };

        return createElement(
            DialogModule,
            props,
            createElement("input", { "aria-label": "Name" }),
        );
    }

    return { host: mount(createElement(Page)), set: (next) => change(next) };
}

/** The first `dialog` inside `host`. */
function dialogOf(host: HTMLElement): HTMLDialogElement {
    return host.querySelector("dialog") as HTMLDialogElement;
}

/** The first button inside `host`, which is the trigger. */
function triggerOf(host: HTMLElement): HTMLButtonElement {
    return host.querySelector("button") as HTMLButtonElement;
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

/** A press as the browser sends it: the pointer goes down, then the click. */
function press(target: HTMLElement): void {
    flushSync(() => {
        target.dispatchEvent(
            new PointerEvent("pointerdown", { bubbles: true, composed: true }),
        );
    });
    flushSync(() => {
        target.click();
    });
}

/** How many elements of the page are `inert`. */
function inertLeft(): number {
    return document.querySelectorAll("[inert]").length;
}

test("a Dialog that stops being modal while open lifts the page", () => {
    const outside = document.createElement("button");
    document.body.append(outside);
    const { host, set } = harness({ title: "One", defaultOpen: true });
    const dialog = dialogOf(host);

    expect(outside.hasAttribute("inert")).toBe(true);
    expect(dialog.getAttribute("aria-modal")).toBe("true");

    set({ modal: false });

    expect(dialog.open).toBe(true);
    expect(dialog.matches(":modal")).toBe(false);
    expect(inertLeft()).toBe(0);
    expect(dialog.hasAttribute("aria-modal")).toBe(false);
    expect(dialog.hasAttribute("data-scroll-lock")).toBe(false);
    expect(dialog.contains(document.activeElement)).toBe(true);
});

test("the trigger of a Dialog that is not modal closes it again", () => {
    const changes: boolean[] = [];
    const { host } = harness({
        title: "One",
        modal: false,
        onOpenChange: (open) => changes.push(open),
    });
    const trigger = triggerOf(host);

    press(trigger);
    expect(dialogOf(host).open).toBe(true);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");

    // Focus that moves to the trigger does not close the Dialog either.
    (host.querySelector("input") as HTMLElement).focus();
    flushSync(() => {
        trigger.focus();
    });
    expect(dialogOf(host).open).toBe(true);

    press(trigger);
    expect(dialogOf(host).open).toBe(false);
    expect(changes).toEqual([true, false]);
});

test("a press outside still closes a Dialog that is not modal", () => {
    const outside = document.createElement("button");
    document.body.append(outside);
    const { host } = harness({ title: "One", modal: false, defaultOpen: true });

    flushSync(() => {
        outside.dispatchEvent(
            new PointerEvent("pointerdown", { bubbles: true, composed: true }),
        );
    });

    expect(dialogOf(host).open).toBe(false);
});

test("focus that leaves a Dialog that is not modal for the page closes it", () => {
    const outside = document.createElement("button");
    document.body.append(outside);
    const { host } = harness({ title: "One", modal: false, defaultOpen: true });

    (host.querySelector("input") as HTMLElement).focus();
    flushSync(() => {
        outside.focus();
    });

    expect(dialogOf(host).open).toBe(false);
    expect(document.activeElement).toBe(outside);
});

test("a controlled Dialog that refuses to close keeps focus where it was", () => {
    let asked = 0;
    const { host } = harness({
        title: "One",
        open: true,
        onOpenChange: () => (asked += 1),
    });
    const field = host.querySelector("input") as HTMLElement;
    field.focus();

    escape();

    expect(asked).toBe(1);
    expect(dialogOf(host).open).toBe(true);
    expect(document.activeElement).toBe(field);

    // The Dialog is back on the stack: a second Escape asks again.
    escape();
    expect(asked).toBe(2);
    expect(document.activeElement).toBe(field);
});

test("a controlled Dialog whose parent takes it off the page closes cleanly", () => {
    const outside = document.createElement("button");
    document.body.append(outside);
    outside.focus();
    /** Takes the Dialog off the page. It is set on render. */
    let hide: () => void = () => undefined;

    /** A controlled Dialog that leaves the page when it asks to close. */
    function Page(): ReactElement | null {
        const [shown, setShown] = useState(true);
        hide = () => setShown(false);

        return shown
            ? createElement(DialogModule, {
                  title: "One",
                  open: true,
                  onOpenChange: () => hide(),
              })
            : null;
    }

    const host = mount(createElement(Page));
    expect(outside.hasAttribute("inert")).toBe(true);

    escape();

    expect(host.querySelector("dialog")).toBeNull();
    expect(inertLeft()).toBe(0);
    expect(document.activeElement).toBe(outside);
});

test("Escape in a Dialog that is not modal returns focus to the trigger", () => {
    const { host } = harness({ title: "One", modal: false });
    const trigger = triggerOf(host);

    press(trigger);
    (host.querySelector("input") as HTMLElement).focus();
    escape();

    expect(dialogOf(host).open).toBe(false);
    expect(document.activeElement).toBe(trigger);
});

test("a Dialog that is not modal, closed by its parent, returns focus only from inside", () => {
    const outside = document.createElement("button");
    document.body.append(outside);
    const { host, set } = harness({ title: "One", modal: false, open: true });
    const trigger = triggerOf(host);

    (host.querySelector("input") as HTMLElement).focus();
    set({ open: false });
    expect(dialogOf(host).open).toBe(false);
    expect(document.activeElement).toBe(trigger);

    set({ open: true });
    outside.focus();
    set({ open: false });
    expect(document.activeElement).toBe(outside);
});

/** A pointer going down on the dialog element, at a point of the page. */
function pointerOn(
    dialog: HTMLElement,
    clientX: number,
    clientY: number,
): void {
    flushSync(() => {
        dialog.dispatchEvent(
            new PointerEvent("pointerdown", {
                bubbles: true,
                composed: true,
                clientX,
                clientY,
            }),
        );
    });
}

test("a press on the backdrop closes a modal Dialog, a press on its own box does not", () => {
    const { host } = harness({ title: "One", defaultOpen: true });
    const dialog = dialogOf(host);
    const box = dialog.getBoundingClientRect();

    // On the padding of the box itself.
    pointerOn(dialog, box.left + 1, box.top + 1);
    expect(dialog.open).toBe(true);

    // On something inside the box.
    flushSync(() => {
        (host.querySelector("input") as HTMLElement).dispatchEvent(
            new PointerEvent("pointerdown", { bubbles: true, composed: true }),
        );
    });
    expect(dialog.open).toBe(true);

    pointerOn(dialog, box.right + 20, box.bottom + 20);
    expect(dialog.open).toBe(false);
    expect(document.activeElement).toBe(triggerOf(host));
});

test.each([
    ["left", -5, 5],
    ["right", 5, 5],
    ["top", 5, -5],
    ["bottom", 5, 5],
] as const)(
    "a press on the backdrop past the %s side closes a Dialog",
    (side, x, y) => {
        const { host } = harness({ title: "One", defaultOpen: true });
        const dialog = dialogOf(host);
        const box = dialog.getBoundingClientRect();

        pointerOn(
            dialog,
            (side === "right" ? box.right : box.left) + x,
            (side === "bottom" ? box.bottom : box.top) + y,
        );
        expect(dialog.open).toBe(false);
    },
);

test("a press and a focus move beside a closed Dialog throw nothing", () => {
    const { host } = harness({ title: "One" });
    const errors: unknown[] = [];
    /** Keeps an error a listener throws, which the page would report. */
    const keep = (event: ErrorEvent): void => {
        event.preventDefault();
        errors.push(event.error);
    };
    window.addEventListener("error", keep);

    pointerOn(host, 1, 1);
    host.dispatchEvent(new FocusEvent("focusout", { bubbles: true }));

    window.removeEventListener("error", keep);
    expect(errors).toEqual([]);
});

test("a real press on the backdrop leaves focus on the trigger", async () => {
    const { host } = harness({ title: "One", defaultOpen: true });

    await userEvent.click(document.documentElement, {
        force: true,
        position: { x: 2, y: 2 },
    });

    expect(dialogOf(host).open).toBe(false);
    expect(document.activeElement).toBe(triggerOf(host));
});

test("the page does not scroll behind a modal Dialog, and scrolls again after", () => {
    const root = document.documentElement;
    root.style.overflow = "auto";
    cleanups.push(() => {
        root.style.overflow = "";
    });
    const { host, set } = harness({ title: "One", open: true });

    expect(root.style.overflow).toBe("hidden");

    set({ modal: false });
    expect(root.style.overflow).toBe("auto");

    set({ modal: true });
    expect(root.style.overflow).toBe("hidden");

    set({ open: false });
    expect(dialogOf(host).open).toBe(false);
    expect(root.style.overflow).toBe("auto");
});

test("a Dialog that changes between modal and not stays open", async () => {
    const { host, set } = harness({ title: "One", defaultOpen: true });

    set({ modal: false });
    // The browser reports the change as a close, in a later task.
    await new Promise((resolve) => {
        setTimeout(resolve, 50);
    });

    expect(dialogOf(host).open).toBe(true);
});

test("a DialogClose with no DialogContent drawn closes nothing", () => {
    const asked: boolean[] = [];
    const host = mount(
        createElement(
            Dialog,
            { defaultOpen: true, onOpenChange: (open) => asked.push(open) },
            createElement(DialogClose, null, "Done"),
        ),
    );

    press(triggerOf(host));

    expect(asked).toEqual([]);
});
