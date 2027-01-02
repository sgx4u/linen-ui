import { afterEach, expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { createChangePipeline } from "../change-pipeline.js";
import type { PartBindingsType } from "../define-behavior.js";
import { press } from "../press.js";
import type { PressInputType } from "../press.js";

afterEach(() => {
    vi.restoreAllMocks();
});

/** Binds Press and puts its attributes and listeners on the element. */
function bind(element: HTMLElement, input: PressInputType): PartBindingsType {
    const bindings = press(input);

    for (const [name, value] of Object.entries(bindings.attributes)) {
        element.setAttribute(name, value);
    }

    for (const [type, listener] of Object.entries(bindings.listeners)) {
        element.addEventListener(type, listener);
    }

    return bindings;
}

/** Removes the listeners, leaving the attributes. */
function unbind(element: HTMLElement, bindings: PartBindingsType): void {
    for (const [type, listener] of Object.entries(bindings.listeners)) {
        element.removeEventListener(type, listener);
    }
}

/** Sends a key event to the element and returns it. */
function key(
    element: HTMLElement,
    type: "keydown" | "keyup",
    keyName: string,
    repeat = false,
): KeyboardEvent {
    const event = new KeyboardEvent(type, {
        bubbles: true,
        cancelable: true,
        key: keyName,
        repeat,
    });

    element.dispatchEvent(event);

    return event;
}

test("Press activates once for click, Enter, and Space", () => {
    const buttonPresses: string[] = [];
    const button = document.createElement("button");

    bind(button, {
        pipeline: createChangePipeline({ pending: false }),
        element: "button",
        busyAnnouncement: "Busy",
        onPress(): void {
            buttonPresses.push("press");
        },
    });

    key(button, "keydown", "Enter");
    key(button, "keyup", " ");
    button.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(buttonPresses).toEqual(["press"]);

    const plainPresses: string[] = [];
    const plain = document.createElement("div");
    bind(plain, {
        pipeline: createChangePipeline({ pending: false }),
        busyAnnouncement: "Busy",
        onPress(): void {
            plainPresses.push("press");
        },
    });
    expect(plain.getAttribute("role")).toBe("button");
    plain.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    key(plain, "keydown", "Enter");
    key(plain, "keydown", "Enter", true);
    key(plain, "keydown", "a");
    key(plain, "keydown", " ");
    key(plain, "keyup", " ");
    key(plain, "keyup", " ");
    key(plain, "keyup", "Enter");
    expect(plainPresses).toEqual(["press", "press", "press"]);
});

test("disabled blocks activation, including when the Part stays focusable", () => {
    let presses = 0;
    const element = document.createElement("div");

    bind(element, {
        pipeline: createChangePipeline({ pending: false }),
        disabled: true,
        focusableWhenDisabled: true,
        busyAnnouncement: "Busy",
        onPress(): void {
            presses += 1;
        },
    });

    expect(element.getAttribute("tabindex")).toBe("0");
    expect(element.getAttribute("aria-disabled")).toBe("true");
    element.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    key(element, "keydown", "Enter");
    expect(presses).toBe(0);
});

test("pending blocks a second press and announces after one second", async () => {
    vi.useFakeTimers();
    let release: (() => void) | undefined;
    let presses = 0;
    const element = document.createElement("div");
    document.body.append(element);
    const pipeline = createChangePipeline({ pending: false });

    bind(element, {
        pipeline,
        busyAnnouncement: "Saving",
        onPress(): Promise<void> {
            presses += 1;

            return new Promise((resolve) => {
                release = resolve;
            });
        },
    });

    element.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    element.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(presses).toBe(1);
    expect(element.getAttribute("aria-busy")).toBe("true");
    expect(pipeline.get("pending")).toBe(true);
    const live = element.nextElementSibling;
    expect(live?.getAttribute("aria-live")).toBe("polite");
    // Read by a screen reader, and out of sight.
    expect(live?.getBoundingClientRect()).toMatchObject({
        width: 1,
        height: 1,
    });
    expect(live?.textContent).toBe("");
    await vi.advanceTimersByTimeAsync(1000);
    expect(live?.textContent).toBe("Saving");
    expect(element.querySelector("[aria-live]")).toBeNull();
    release?.();
    await Promise.resolve();
    expect(pipeline.get("pending")).toBe(false);
    expect(document.querySelector("[aria-live='polite']")).toBeNull();
    element.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(presses).toBe(2);
    element.remove();
    vi.useRealTimers();
});

test("a cancelled pending Change does not activate, and a thrown handler settles", () => {
    vi.spyOn(globalThis, "queueMicrotask").mockImplementation(() => undefined);
    const pipeline = createChangePipeline({ pending: false });
    pipeline.subscribe(() => false);
    let presses = 0;
    const blocked = document.createElement("div");

    bind(blocked, {
        pipeline,
        busyAnnouncement: "Busy",
        onPress(): void {
            presses += 1;
        },
    });

    blocked.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(presses).toBe(0);
    expect(pipeline.get("pending")).toBe(false);
    expect(pipeline.records()[0]).toMatchObject({
        origin: "user",
        cancelled: true,
    });

    let threw = false;
    const failing = createChangePipeline({ pending: false });
    const element = document.createElement("div");
    bind(element, {
        pipeline: failing,
        origin: "editor",
        busyAnnouncement: "Busy",
        onPress(): void {
            threw = true;
            throw new Error("nope");
        },
    });
    element.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(threw).toBe(true);
    expect(failing.get("pending")).toBe(false);
    expect(failing.records().map((change) => change.origin)).toEqual([
        "editor",
        "editor",
    ]);
    expect(element.hasAttribute("aria-busy")).toBe(false);
});

test("Press on a link runs once for a click and once for Enter", async () => {
    const presses: string[] = [];
    const link = document.createElement("a");
    link.href = "#press-link";
    link.textContent = "Docs";
    document.body.append(link);

    bind(link, {
        pipeline: createChangePipeline({ pending: false }),
        element: "link",
        busyAnnouncement: "Busy",
        onPress(): void {
            presses.push("press");
        },
    });

    try {
        let prevented = true;
        link.addEventListener("click", (event) => {
            prevented = event.defaultPrevented;
        });

        link.click();
        expect(presses).toEqual(["press"]);
        expect(prevented).toBe(false);
        expect(location.hash).toBe("#press-link");

        history.replaceState(null, "", location.pathname + location.search);
        link.focus();
        await userEvent.keyboard("{Enter}");
        expect(presses).toEqual(["press", "press"]);
        expect(location.hash).toBe("#press-link");

        history.replaceState(null, "", location.pathname + location.search);
        link.focus();
        await userEvent.keyboard(" ");
        expect(presses).toEqual(["press", "press"]);
        expect(location.hash).toBe("");
    } finally {
        history.replaceState(null, "", location.pathname + location.search);
        link.remove();
    }
});

test("a modified or non-main click on a link is left to the browser", async () => {
    let presses = 0;
    const link = document.createElement("a");
    link.href = "#press-new-tab";
    link.textContent = "Docs";
    document.body.append(link);

    bind(link, {
        pipeline: createChangePipeline({ pending: false }),
        element: "link",
        busyAnnouncement: "Busy",
        onPress(): void {
            presses += 1;
        },
    });

    const seen: boolean[] = [];
    link.addEventListener("click", (event) => {
        seen.push(event.defaultPrevented);
    });
    /**
     * Prevents the default of every click that reaches the document, because
     * the real browser would open a tab.
     */
    const keep = (event: Event): void => event.preventDefault();
    document.addEventListener("click", keep);

    try {
        for (const init of [
            { ctrlKey: true },
            { metaKey: true },
            { shiftKey: true },
            { altKey: true },
            { button: 1 },
            { button: 2 },
        ]) {
            link.dispatchEvent(
                new MouseEvent("click", {
                    bubbles: true,
                    cancelable: true,
                    ...init,
                }),
            );
        }

        link.focus();
        await userEvent.keyboard("{Control>}{Enter}{/Control}");

        expect(presses).toBe(0);
        expect(seen).toEqual([false, false, false, false, false, false, false]);

        link.click();
        expect(presses).toBe(1);
    } finally {
        document.removeEventListener("click", keep);
        link.remove();
    }
});

test("a disabled link is not followed and is not a tab stop", () => {
    let presses = 0;
    const link = document.createElement("a");
    link.href = "#press-never";
    link.textContent = "Docs";
    document.body.append(link);

    bind(link, {
        pipeline: createChangePipeline({ pending: false }),
        element: "link",
        disabled: true,
        busyAnnouncement: "Busy",
        onPress(): void {
            presses += 1;
        },
    });

    try {
        expect(link.getAttribute("role")).toBe("link");
        expect(link.getAttribute("aria-disabled")).toBe("true");
        expect(link.hasAttribute("disabled")).toBe(false);
        expect(link.getAttribute("tabindex")).toBe("-1");
        expect(link.tabIndex).toBe(-1);

        const event = new MouseEvent("click", {
            bubbles: true,
            cancelable: true,
        });
        link.dispatchEvent(event);
        expect(event.defaultPrevented).toBe(true);
        expect(presses).toBe(0);
        expect(location.hash).not.toBe("#press-never");

        // Nor is it opened in a new tab.
        const modified = new MouseEvent("click", {
            cancelable: true,
            ctrlKey: true,
        });
        link.dispatchEvent(modified);
        expect(modified.defaultPrevented).toBe(true);

        link.click();
        expect(presses).toBe(0);
        expect(location.hash).not.toBe("#press-never");
    } finally {
        history.replaceState(null, "", location.pathname + location.search);
        link.remove();
    }
});

test("the busy announcement stays out of the button's accessible name", async () => {
    vi.useFakeTimers();
    const element = document.createElement("button");
    element.textContent = "Save";
    document.body.append(element);

    bind(element, {
        pipeline: createChangePipeline({ pending: false }),
        busyAnnouncement: "Saving",
        element: "button",
        onPress: () => new Promise<void>(() => undefined),
    });

    element.click();
    await vi.advanceTimersByTimeAsync(1000);

    expect(element.nextElementSibling?.textContent).toBe("Saving");
    expect(element.textContent).toBe("Save");
    element.nextElementSibling?.remove();
    element.remove();
    vi.useRealTimers();
});

test("an element with no parent presses without an announcement region", () => {
    const element = document.createElement("button");
    let presses = 0;

    bind(element, {
        pipeline: createChangePipeline({ pending: false }),
        busyAnnouncement: "Saving",
        element: "button",
        onPress: () => {
            presses += 1;
        },
    });
    element.click();

    expect(presses).toBe(1);
});

test.each([
    ["a mark set while it is pending", "", "true", "true"],
    ["a mark set before it", "true", "", "true"],
    ["a mark taken away while it is pending", "true", "none", null],
    ["a mark of false set before it", "false", "", null],
])("a press that ends leaves %s", async (_, before, during, after) => {
    let release = (): void => undefined;
    const element = document.createElement("button");
    document.body.append(element);
    if (before !== "") element.setAttribute("aria-busy", before);
    bind(element, {
        pipeline: createChangePipeline({ pending: false }),
        element: "button",
        busyAnnouncement: "Saving",
        onPress: () =>
            new Promise<void>((resolve) => {
                release = resolve;
            }),
    });

    element.click();
    expect(element.getAttribute("aria-busy")).toBe("true");
    if (during === "none") element.removeAttribute("aria-busy");
    else if (during !== "") element.setAttribute("aria-busy", during);
    await Promise.resolve();
    release();
    await new Promise((resolve) => setTimeout(resolve));
    expect(element.getAttribute("aria-busy")).toBe(after);

    element.remove();
});

test("a mark set in the handler of a press that ends at once stays", () => {
    const element = document.createElement("button");
    bind(element, {
        pipeline: createChangePipeline({ pending: false }),
        element: "button",
        busyAnnouncement: "Saving",
        onPress() {
            element.setAttribute("aria-busy", "true");
        },
    });

    element.click();
    expect(element.getAttribute("aria-busy")).toBe("true");
});

test("the mark of an element with two presses goes with the last one", async () => {
    let release = (): void => undefined;
    const element = document.createElement("button");
    document.body.append(element);
    for (const work of [
        () => undefined,
        () =>
            new Promise<void>((resolve) => {
                release = resolve;
            }),
    ]) {
        bind(element, {
            pipeline: createChangePipeline({ pending: false }),
            element: "button",
            busyAnnouncement: "Saving",
            onPress: work,
        });
    }

    element.click();
    expect(element.getAttribute("aria-busy")).toBe("true");
    release();
    await new Promise((resolve) => setTimeout(resolve));
    expect(element.hasAttribute("aria-busy")).toBe(false);

    element.remove();
});

test("a press that runs inside another one of the same element leaves no mark", () => {
    const element = document.createElement("button");
    const inner = press({
        pipeline: createChangePipeline({ pending: false }),
        element: "button",
        busyAnnouncement: "Saving",
        onPress: () => undefined,
    });
    bind(element, {
        pipeline: createChangePipeline({ pending: false }),
        element: "button",
        busyAnnouncement: "Saving",
        onPress(event) {
            inner.listeners["click"]?.(event);
        },
    });

    element.click();
    expect(element.hasAttribute("aria-busy")).toBe(false);
});

test("stop clears the busy marks and the timer of a press still pending", async () => {
    vi.useFakeTimers();
    const element = document.createElement("div");
    document.body.append(element);
    const bindings = bind(element, {
        pipeline: createChangePipeline({ pending: false }),
        busyAnnouncement: "Saving",
        onPress: () => new Promise<void>(() => undefined),
    });

    element.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(element.getAttribute("aria-busy")).toBe("true");
    const live = element.nextElementSibling;
    expect(live).not.toBeNull();

    bindings.stop();
    bindings.stop();
    expect(element.hasAttribute("aria-busy")).toBe(false);
    expect(live?.isConnected).toBe(false);
    await vi.advanceTimersByTimeAsync(2000);
    expect(live?.textContent).toBe("");

    element.remove();
    vi.useRealTimers();
});

test("binding again between Space down and up still activates once", () => {
    const element = document.createElement("div");
    document.body.append(element);
    let presses = 0;
    const input: PressInputType = {
        pipeline: createChangePipeline({ pending: false }),
        busyAnnouncement: "Saving",
        onPress: () => {
            presses += 1;
        },
    };

    const first = bind(element, input);
    key(element, "keydown", " ");
    unbind(element, first);
    bind(element, input);
    key(element, "keyup", " ");

    expect(presses).toBe(1);
    element.remove();
});

test("a held Space on a non-button is kept from scrolling the page and activates nothing", () => {
    const element = document.createElement("div");
    document.body.append(element);
    let presses = 0;
    bind(element, {
        pipeline: createChangePipeline({ pending: false }),
        busyAnnouncement: "Busy",
        onPress: () => {
            presses += 1;
        },
    });

    try {
        expect(key(element, "keydown", " ", true).defaultPrevented).toBe(true);
        expect(key(element, "keydown", "Enter", true).defaultPrevented).toBe(
            true,
        );
        key(element, "keyup", " ");
        expect(presses).toBe(0);
    } finally {
        element.remove();
    }
});

test("keys from a field inside the element are left to the field", () => {
    const element = document.createElement("div");
    const field = document.createElement("input");
    element.append(field);
    document.body.append(element);
    let presses = 0;
    bind(element, {
        pipeline: createChangePipeline({ pending: false }),
        busyAnnouncement: "Busy",
        onPress: () => {
            presses += 1;
        },
    });

    try {
        expect(key(field, "keydown", " ").defaultPrevented).toBe(false);
        key(field, "keyup", " ");
        expect(key(field, "keydown", "Enter").defaultPrevented).toBe(false);
        expect(presses).toBe(0);

        key(element, "keydown", " ");
        key(element, "keyup", " ");
        expect(presses).toBe(1);
    } finally {
        element.remove();
    }
});

test("stopping while an async press is pending clears the pending state", async () => {
    const element = document.createElement("div");
    document.body.append(element);
    const pipeline = createChangePipeline({ pending: false });
    /** Resolves the promise that `onPress` returned. */
    let release = (): void => undefined;
    const bindings = bind(element, {
        pipeline,
        busyAnnouncement: "Busy",
        onPress: () =>
            new Promise<void>((resolve) => {
                release = resolve;
            }),
    });

    try {
        element.dispatchEvent(new MouseEvent("click", { bubbles: true }));
        expect(pipeline.get("pending")).toBe(true);

        bindings.stop();
        expect(pipeline.get("pending")).toBe(false);
        expect(element.hasAttribute("aria-busy")).toBe(false);

        release();
        await Promise.resolve();
        expect(pipeline.records().map((change) => change.value)).toEqual([
            true,
            false,
        ]);
    } finally {
        element.remove();
    }
});

test("a synchronous error from onPress is rethrown on a microtask", () => {
    const later: (() => void)[] = [];
    vi.spyOn(globalThis, "queueMicrotask").mockImplementation((callback) => {
        later.push(callback);
    });
    const element = document.createElement("div");
    const boom = new Error("boom");
    bind(element, {
        pipeline: createChangePipeline({ pending: false }),
        busyAnnouncement: "Busy",
        onPress(): void {
            throw boom;
        },
    });

    expect(() =>
        element.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    ).not.toThrow();
    expect(later).toHaveLength(1);
    expect(() => later[0]?.()).toThrow(boom);
});

/** A form with a submit button, counting the submits. */
function submitForm(): {
    readonly form: HTMLFormElement;
    readonly button: HTMLButtonElement;
    readonly submits: () => number;
} {
    const form = document.createElement("form");
    const button = document.createElement("button");
    button.type = "submit";
    form.append(button);
    document.body.append(form);
    let submits = 0;
    form.addEventListener("submit", (event) => {
        event.preventDefault();
        submits += 1;
    });

    return { form, button, submits: () => submits };
}

test("a disabled but focusable native submit button does not submit its form", () => {
    const { form, button, submits } = submitForm();
    let presses = 0;
    bind(button, {
        pipeline: createChangePipeline({ pending: false }),
        busyAnnouncement: "Busy",
        element: "button",
        disabled: true,
        focusableWhenDisabled: true,
        onPress: () => void (presses += 1),
    });

    button.click();
    expect(submits()).toBe(0);
    expect(presses).toBe(0);
    form.remove();
});

test("a second click on a pending native submit button does not submit again", () => {
    const { form, button, submits } = submitForm();
    bind(button, {
        pipeline: createChangePipeline({ pending: false }),
        busyAnnouncement: "Busy",
        element: "button",
        onPress: () => new Promise<void>(() => undefined),
    });

    button.click();
    button.click();
    expect(submits()).toBe(1);
    form.remove();
});

test("a press cancelled by a subscriber also stops the native default", () => {
    const { form, button, submits } = submitForm();
    const pipeline = createChangePipeline({ pending: false });
    pipeline.subscribe(() => false);
    bind(button, {
        pipeline,
        busyAnnouncement: "Busy",
        element: "button",
        onPress: () => undefined,
    });

    button.click();
    expect(submits()).toBe(0);
    form.remove();
});

test("a Space that began here is forgotten when focus leaves before its keyup", () => {
    let presses = 0;
    const element = document.createElement("div");
    document.body.append(element);
    bind(element, {
        pipeline: createChangePipeline({ pending: false }),
        busyAnnouncement: "Busy",
        onPress: () => void (presses += 1),
    });

    element.focus();
    key(element, "keydown", " ");
    element.blur();
    key(element, "keyup", " ");
    expect(presses).toBe(0);

    key(element, "keydown", " ");
    key(element, "keyup", " ");
    expect(presses).toBe(1);
    element.remove();
});

test("a pending Press stays blocked while the pipeline holds pending, even if a subscriber cancelled the end", () => {
    const element = document.createElement("div");
    document.body.append(element);
    const pipeline = createChangePipeline({ pending: false });
    let veto = true;
    pipeline.subscribe((change) =>
        change.value === false && veto ? false : undefined,
    );
    let presses = 0;
    bind(element, {
        pipeline,
        busyAnnouncement: "Busy",
        onPress: () => void (presses += 1),
    });

    element.click();
    expect(presses).toBe(1);
    expect(pipeline.get("pending")).toBe(true);

    veto = false;
    element.click();
    expect(presses).toBe(1);
    element.remove();
});

test("a handler that returns a thenable without finally still settles", async () => {
    const button = document.createElement("button");
    document.body.append(button);
    const pipeline = createChangePipeline({ pending: false });
    /** Settles the press; the thenable hands the callback over. */
    let resolve: () => void = () => undefined;
    const bindings = bind(button, {
        pipeline,
        busyAnnouncement: "Working",
        onPress: () =>
            ({
                /** Keeps the callback, so the test settles the press itself. */
                then(done: () => void): void {
                    resolve = done;
                },
            }) as unknown as Promise<void>,
    });

    button.click();
    expect(pipeline.get("pending")).toBe(true);
    expect(button.getAttribute("aria-busy")).toBe("true");

    // The thenable is asked for its result on a later microtask.
    await new Promise((done) => setTimeout(done, 0));
    resolve();
    await expect.poll(() => pipeline.get("pending")).toBe(false);
    expect(button.hasAttribute("aria-busy")).toBe(false);

    unbind(button, bindings);
    button.remove();
});

test("a tap presses on its click, so what it uncovers is not clicked", () => {
    const element = document.createElement("div");
    document.body.append(element);
    let presses = 0;
    bind(element, {
        pipeline: createChangePipeline({ pending: false }),
        busyAnnouncement: "Busy",
        onPress: () => void (presses += 1),
    });

    for (const type of ["pointerdown", "pointerup"]) {
        element.dispatchEvent(
            new PointerEvent(type, { bubbles: true, pointerType: "touch" }),
        );
    }
    expect(presses).toBe(0);
    element.click();
    expect(presses).toBe(1);
    element.remove();
});

test("the live region is added only for a press that is still pending", async () => {
    const button = document.createElement("button");
    const panel = document.createElement("div");
    document.body.append(button, panel);
    let during: Element | null = null;
    let finish = (): void => undefined;
    let run = (): void | Promise<void> => undefined;
    const bindings = bind(button, {
        pipeline: createChangePipeline({ pending: false }),
        element: "button",
        busyAnnouncement: "Busy",
        onPress() {
            during = button.nextElementSibling;

            return run();
        },
    });

    try {
        button.click();
        expect(during).toBe(panel);
        expect(button.nextElementSibling).toBe(panel);

        run = () =>
            new Promise((resolve) => {
                finish = resolve;
            });
        button.click();
        expect(during).toBe(panel);
        expect(button.nextElementSibling).not.toBe(panel);
        finish();
        await expect.poll(() => button.nextElementSibling).toBe(panel);

        // A handler that takes the button away leaves no region behind.
        run = () => {
            bindings.stop();

            return Promise.resolve();
        };
        button.click();
        expect(button.nextElementSibling).toBe(panel);
    } finally {
        button.remove();
        panel.remove();
    }
});

test("another key than Enter and Space is left alone, also while Space is held", () => {
    const element = document.createElement("div");
    document.body.append(element);
    let presses = 0;
    bind(element, {
        pipeline: createChangePipeline({ pending: false }),
        busyAnnouncement: "Busy",
        onPress: () => void (presses += 1),
    });

    expect(key(element, "keydown", "Tab").defaultPrevented).toBe(false);
    key(element, "keydown", " ");
    key(element, "keyup", "Shift");
    expect(presses).toBe(0);
    key(element, "keyup", " ");
    expect(presses).toBe(1);
    element.remove();
});

test("a native button takes a click with a modifier, and leaves a throwing press its default", () => {
    vi.spyOn(globalThis, "queueMicrotask").mockImplementation(() => undefined);
    const { form, button, submits } = submitForm();
    let presses = 0;
    bind(button, {
        pipeline: createChangePipeline({ pending: false }),
        busyAnnouncement: "Busy",
        element: "button",
        onPress() {
            presses += 1;
            throw new Error("nope");
        },
    });

    button.dispatchEvent(
        new MouseEvent("click", {
            bubbles: true,
            cancelable: true,
            shiftKey: true,
        }),
    );
    expect(presses).toBe(1);
    expect(submits()).toBe(1);
    form.remove();
});

test("a button or link that Press was not told about keeps its own keys", async () => {
    let pressed = 0;
    let clicked = 0;
    const button = document.createElement("button");
    const link = document.createElement("a");
    link.href = "#pressed";
    document.body.append(button, link);

    try {
        for (const element of [button, link]) {
            element.addEventListener("click", () => {
                clicked += 1;
            });
            bind(element, {
                pipeline: createChangePipeline({ pending: false }),
                busyAnnouncement: "Busy",
                onPress: () => {
                    pressed += 1;
                },
            });
        }

        button.focus();
        await userEvent.keyboard("{Enter}");
        await userEvent.keyboard(" ");
        expect([clicked, pressed]).toEqual([2, 2]);

        link.focus();
        await userEvent.keyboard("{Enter}");
        expect([clicked, pressed]).toEqual([3, 3]);
        expect(location.hash).toBe("#pressed");
    } finally {
        history.replaceState(null, "", location.pathname + location.search);
        button.remove();
        link.remove();
    }
});

test("Space on a checkbox inside the element counts as its click", async () => {
    const element = document.createElement("div");
    const box = document.createElement("input");
    box.type = "checkbox";
    element.append(box);
    document.body.append(element);
    let presses = 0;
    bind(element, {
        pipeline: createChangePipeline({ pending: false }),
        busyAnnouncement: "Busy",
        onPress: () => void (presses += 1),
    });

    box.focus();
    await userEvent.keyboard(" ");
    expect(presses).toBe(1);
    expect(box.checked).toBe(true);
    element.remove();
});
