import { afterEach, expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { createChangePipeline } from "../change-pipeline.js";
import type { ChangePipelineType } from "../change-pipeline.js";
import type { PartBindingsType } from "../define-behavior.js";
import { dismiss, requestDismiss } from "../dismiss.js";
import { focusTrap } from "../focus-trap.js";
import { createLayerStack } from "../layer-stack.js";
import { isPreventedByPage, preventAsBehavior } from "../events.js";
import type { LayerStackType } from "../layer-stack.js";

import {
    appendElement,
    listen,
    listenForTest,
    waitForPendingWork,
} from "./binding-helpers.js";
afterEach(() => {
    vi.restoreAllMocks();
});

/**
 * Binds Dismiss to an open layer with its own pipeline, and listens.
 * `closed` turns true when `onDismiss` runs.
 */
function mount(
    stack: LayerStackType,
    layer: HTMLElement,
): {
    readonly pipeline: ChangePipelineType;
    readonly bindings: PartBindingsType;
    closed: boolean;
    stop: () => void;
} {
    const pipeline = createChangePipeline({ open: true });
    const state = { closed: false };

    const bindings = dismiss({
        stack,
        pipeline,
        layer,
        open: true,
        onDismiss() {
            state.closed = true;
        },
    });

    const stop = listen(bindings);

    return {
        pipeline,
        bindings,
        get closed() {
            return state.closed;
        },
        stop,
    };
}

test.each([
    ["Dismiss first", "is not told of a close"],
    ["Focus trap first", "is told that focus left"],
])("an app that stops %s %s", (first) => {
    document.body.innerHTML = "<button>Open</button><div><button>In</button></div>";
    const opener = document.querySelector("button") as HTMLElement;
    const layer = document.querySelector("div") as HTMLElement;
    const stack = createLayerStack();
    const trap = focusTrap({ stack, layer, opener, open: true });
    const mounted = mount(stack, layer);
    layer.querySelector("button")?.focus();

    const stops = [() => mounted.bindings.stop?.(), () => trap.stop?.()];
    if (first === "Focus trap first") stops.reverse();
    for (const stop of stops) stop();

    expect(document.activeElement).toBe(opener);
    expect(mounted.closed).toBe(first === "Focus trap first");
    mounted.stop();
    document.body.replaceChildren();
});

/** Sends an Escape keydown to the document. */
function escape(): void {
    document.dispatchEvent(
        new KeyboardEvent("keydown", {
            key: "Escape",
            bubbles: true,
            cancelable: true,
        }),
    );
}

test("only the top layer closes, one Escape at a time", () => {
    const stack = createLayerStack();
    const outer = document.createElement("div");
    const inner = document.createElement("div");
    document.body.append(outer, inner);
    const outerLayer = mount(stack, outer);
    const innerLayer = mount(stack, inner);

    try {
        document.dispatchEvent(
            new KeyboardEvent("keydown", { key: "a", bubbles: true }),
        );

        document.dispatchEvent(new Event("keydown"));
        expect(innerLayer.closed).toBe(false);

        escape();
        expect(innerLayer.closed).toBe(true);
        expect(outerLayer.closed).toBe(false);
        expect(stack.isTop(outer)).toBe(true);
        expect(innerLayer.pipeline.records()[0]).toMatchObject({
            origin: "user",
            name: "open",
            previous: true,
            value: false,
            cancelled: false,
        });

        escape();
        expect(outerLayer.closed).toBe(true);
        expect(stack.isTop(outer)).toBe(false);
    } finally {
        innerLayer.stop();
        outerLayer.stop();
        outer.remove();
        inner.remove();
    }
});

test("an outside press or focus leaving closes only the top layer", () => {
    const stack = createLayerStack();
    const outer = document.createElement("div");
    const inner = document.createElement("div");
    const inside = document.createElement("button");
    const alsoInside = document.createElement("button");
    const outside = document.createElement("button");
    inner.append(inside, alsoInside);
    document.body.append(outer, inner, outside);
    const outerLayer = mount(stack, outer);
    const innerLayer = mount(stack, inner);

    try {
        inside.dispatchEvent(
            new PointerEvent("pointerdown", { bubbles: true }),
        );

        inside.dispatchEvent(
            new FocusEvent("focusout", {
                bubbles: true,
                relatedTarget: alsoInside,
            }),
        );

        document.dispatchEvent(new Event("focusout"));
        expect(innerLayer.closed).toBe(false);

        outside.dispatchEvent(
            new PointerEvent("pointerdown", { bubbles: true }),
        );
        expect(innerLayer.closed).toBe(true);
        expect(outerLayer.closed).toBe(false);
        expect(stack.isTop(outer)).toBe(true);
    } finally {
        innerLayer.stop();
        outerLayer.stop();
        outer.remove();
        inner.remove();
        outside.remove();
    }
});

test("focus moving to a node outside the top layer closes it", () => {
    const stack = createLayerStack();
    const layer = document.createElement("div");
    const inside = document.createElement("button");
    const outside = document.createElement("button");
    layer.append(inside);
    document.body.append(layer, outside);
    const open = mount(stack, layer);

    try {
        inside.dispatchEvent(
            new FocusEvent("focusout", {
                bubbles: true,
                relatedTarget: outside,
            }),
        );

        expect(open.closed).toBe(true);
        expect(stack.isTop(layer)).toBe(false);
    } finally {
        open.stop();
        layer.remove();
        outside.remove();
    }
});

/** Lets the look at where focus landed run. */
function landed(): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve));
}

test("focus going nowhere closes nothing", async () => {
    const stack = createLayerStack();
    const layer = document.createElement("div");
    const inside = document.createElement("button");
    layer.append(inside);
    document.body.append(layer);
    const open = mount(stack, layer);

    try {
        inside.dispatchEvent(
            new FocusEvent("focusout", {
                bubbles: true,
                relatedTarget: null,
            }),
        );
        await landed();

        expect(open.closed).toBe(false);
        expect(stack.isTop(layer)).toBe(true);
    } finally {
        open.stop();
        layer.remove();
    }
});

test("a focused control that removes, disables or hides itself keeps the layer open", async () => {
    const leave: readonly ((button: HTMLButtonElement) => void)[] = [
        (button) => button.remove(),
        (button) => (button.disabled = true),
        (button) => (button.style.display = "none"),
    ];

    for (const act of leave) {
        for (const press of ["click", "key"] as const) {
            const stack = createLayerStack();
            const layer = document.createElement("div");
            const button = document.createElement("button");
            button.textContent = "go";
            layer.append(button);
            document.body.append(layer);
            const open = mount(stack, layer);
            button.addEventListener("click", () => act(button));

            try {
                if (press === "click") await userEvent.click(button);
                else {
                    button.focus();
                    await userEvent.keyboard("{Enter}");
                }
                await landed();

                expect(open.closed).toBe(false);
            } finally {
                open.stop();
                layer.remove();
            }
        }
    }
});

test("focus that lands in an iframe closes the layer only when the iframe is outside it", async () => {
    for (const where of ["inside", "outside"] as const) {
        const stack = createLayerStack();
        const layer = document.createElement("div");
        const button = document.createElement("button");
        const frame = document.createElement("iframe");
        frame.srcdoc = "<button>x</button>";
        layer.append(button);
        document.body.append(layer);
        (where === "inside" ? layer : document.body).append(frame);
        await new Promise((resolve) =>
            frame.addEventListener("load", resolve, { once: true }),
        );
        const open = mount(stack, layer);

        try {
            button.focus();
            frame.contentDocument!.querySelector("button")!.focus();
            expect(document.activeElement).toBe(frame);
            expect(open.closed).toBe(false);
            await landed();

            expect(open.closed).toBe(where === "outside");
        } finally {
            open.stop();
            layer.remove();
            frame.remove();
        }
    }
});

test("a blur outside the layer does not close it", async () => {
    const stack = createLayerStack();
    const layer = document.createElement("div");
    const field = document.createElement("input");
    layer.innerHTML = "<p>x</p>";
    document.body.append(field, layer);
    field.focus();
    const open = mount(stack, layer);

    try {
        field.blur();
        await landed();

        expect(open.closed).toBe(false);
    } finally {
        open.stop();
        layer.remove();
        field.remove();
    }
});

test("a look at where focus landed is dropped when the layer stops, is covered or has spent its close", async () => {
    const outside = document.createElement("button");
    document.body.append(outside);
    /**
     * Sends a `focusout` with no `relatedTarget`, then focuses a button
     * outside the layer.
     */
    const nowhere = (from: HTMLElement): void => {
        from.dispatchEvent(
            new FocusEvent("focusout", { bubbles: true, relatedTarget: null }),
        );
        // Focus has landed outside the layer by the time of the look.
        outside.focus();
    };

    const stopped = siblings();
    nowhere(stopped.upperButton);
    stopped.upper.bindings.stop();
    await landed();
    expect(stopped.upper.closed).toBe(false);
    stopped.done();

    const covered = siblings();
    const cover = document.createElement("div");
    document.body.append(cover);
    nowhere(covered.upperButton);
    const above = mount(covered.stack, cover);
    await landed();
    expect(covered.upper.closed).toBe(false);
    above.stop();
    cover.remove();
    covered.done();

    const spent = siblings();
    spent.upper.pipeline.subscribe(() => false);
    nowhere(spent.upperButton);
    requestDismiss({
        stack: spent.stack,
        pipeline: spent.upper.pipeline,
        layer: spent.upperButton.parentElement!,
        onDismiss() {},
    });
    await landed();
    expect(spent.upper.closed).toBe(false);
    // The look did not ask a second time.
    expect(spent.upper.pipeline.records()).toHaveLength(1);
    spent.done();

    // Without any of those, the look closes the layer.
    const plain = siblings();
    nowhere(plain.upperButton);
    await landed();
    expect(plain.upper.closed).toBe(true);
    expect(plain.lower.closed).toBe(false);
    plain.done();

    // A layer that was bound again in between is closed by its newest binding.
    const again = siblings();
    const layer = again.upperButton.parentElement!;
    nowhere(again.upperButton);
    let newest = false;
    const rebound = dismiss({
        stack: again.stack,
        pipeline: createChangePipeline({ open: true }),
        layer,
        open: true,
        onDismiss() {
            newest = true;
        },
    });
    await landed();
    expect(newest).toBe(true);
    expect(again.upper.closed).toBe(false);
    rebound.stop();
    again.done();
    outside.remove();
});

test("a listener left attached after the layer stopped starts no look", async () => {
    const stack = createLayerStack();
    const layer = document.createElement("div");
    const button = document.createElement("button");
    const opener = document.createElement("button");
    layer.append(button);
    document.body.append(layer, opener);
    const open = mount(stack, layer);
    const trap = focusTrap({ stack, layer, opener, open: true });

    try {
        // Focus trap still holds the layer, so it is still the top one.
        open.bindings.stop();
        button.dispatchEvent(
            new FocusEvent("focusout", { bubbles: true, relatedTarget: null }),
        );
        opener.focus();
        await landed();

        expect(open.closed).toBe(false);
    } finally {
        trap.stop();
        open.stop();
        layer.remove();
        opener.remove();
    }
});

test("a layer in a shadow root stays open when focus enters it and closes when focus leaves it inside the root", async () => {
    const host = document.createElement("div");
    const root = host.attachShadow({ mode: "open" });
    const layer = document.createElement("div");
    const inside = document.createElement("button");
    const beside = document.createElement("button");
    const trigger = document.createElement("button");
    layer.append(inside);
    root.append(layer, beside);
    document.body.append(trigger, host);
    const stack = createLayerStack();
    const open = mount(stack, layer);

    try {
        // At the document the next element reads as the host.
        trigger.focus();
        inside.focus();
        await landed();
        expect(open.closed).toBe(false);

        // Binding again moves the listener on the root, and keeps one.
        const again = mount(stack, layer);
        inside.focus();
        beside.focus();
        expect(again.closed).toBe(true);
        expect(open.closed).toBe(false);
        again.stop();
    } finally {
        open.stop();
        host.remove();
        trigger.remove();
    }
});

test("focus moving to a shadow host that does not hold the layer closes it at once", () => {
    const stack = createLayerStack();
    const layer = document.createElement("div");
    const inside = document.createElement("button");
    const host = document.createElement("div");
    host.attachShadow({ mode: "open" });
    layer.append(inside);
    document.body.append(layer, host);
    const open = mount(stack, layer);

    try {
        inside.dispatchEvent(
            new FocusEvent("focusout", { bubbles: true, relatedTarget: host }),
        );

        expect(open.closed).toBe(true);
    } finally {
        open.stop();
        layer.remove();
        host.remove();
    }
});

test("a held Escape closes one layer, and an Escape a widget used closes none", () => {
    const { lower, upper, upperButton, done } = siblings();

    try {
        upperButton.addEventListener(
            "keydown",
            (event) => event.preventDefault(),
            { once: true },
        );
        upperButton.dispatchEvent(
            new KeyboardEvent("keydown", {
                key: "Escape",
                bubbles: true,
                cancelable: true,
            }),
        );
        expect(upper.closed).toBe(false);

        for (const repeat of [false, true]) {
            document.dispatchEvent(
                new KeyboardEvent("keydown", {
                    key: "Escape",
                    bubbles: true,
                    cancelable: true,
                    repeat,
                }),
            );
        }
        expect(upper.closed).toBe(true);
        expect(lower.closed).toBe(false);
    } finally {
        done();
    }
});

test("a press whose target is not a node still closes the top layer", () => {
    const stack = createLayerStack();
    const layer = document.createElement("div");
    document.body.append(layer);
    const open = mount(stack, layer);

    try {
        open.bindings.listeners["pointerdown"]?.({
            target: null,
            composedPath: () => [],
        } as unknown as Event);

        expect(open.closed).toBe(true);
    } finally {
        open.stop();
        layer.remove();
    }
});

test("a cancelled close leaves the layer open and records the Origin", () => {
    const stack = createLayerStack();
    const layer = document.createElement("div");
    document.body.append(layer);
    const pipeline = createChangePipeline({ open: true });
    pipeline.subscribe(() => false);
    let closed = false;

    const stop = listen(
        dismiss({
            stack,
            pipeline,
            layer,
            open: true,
            origin: "editor",
            onDismiss() {
                closed = true;
            },
        }),
    );

    try {
        escape();
        expect(closed).toBe(false);
        expect(pipeline.get("open")).toBe(true);
        expect(stack.isTop(layer)).toBe(true);
        expect(pipeline.records()[0]).toMatchObject({
            origin: "editor",
            cancelled: true,
            value: false,
        });
    } finally {
        stop();
        layer.remove();
    }
});

test("an identical open value is not a Change and does not close", () => {
    const stack = createLayerStack();
    const layer = document.createElement("div");
    document.body.append(layer);
    const pipeline = createChangePipeline({ open: false });
    let closed = false;

    const stop = listen(
        dismiss({
            stack,
            pipeline,
            layer,
            open: true,
            onDismiss() {
                closed = true;
            },
        }),
    );

    try {
        escape();
        expect(closed).toBe(false);
        expect(pipeline.records()).toEqual([]);
        expect(stack.isTop(layer)).toBe(true);
    } finally {
        stop();
        layer.remove();
    }
});

test("a thrown dismiss handler still clears the layer", () => {
    vi.spyOn(globalThis, "queueMicrotask").mockImplementation(() => undefined);
    const stack = createLayerStack();
    const layer = document.createElement("div");
    document.body.append(layer);
    const pipeline = createChangePipeline({ open: true });
    let threw = false;

    const stop = listen(
        dismiss({
            stack,
            pipeline,
            layer,
            open: true,
            onDismiss() {
                threw = true;
                throw new Error("nope");
            },
        }),
    );

    try {
        escape();
        expect(threw).toBe(true);
        expect(stack.isTop(layer)).toBe(false);
        expect(pipeline.get("open")).toBe(false);
    } finally {
        stop();
        layer.remove();
    }
});

test("closing without an event drops the layer and returns no listeners", () => {
    const stack = createLayerStack();
    const layer = document.createElement("div");
    const pipeline = createChangePipeline({ open: true });

    dismiss({
        stack,
        pipeline,
        layer,
        open: true,
        onDismiss() {
            return undefined;
        },
    });

    const closed = dismiss({
        stack,
        pipeline,
        layer,
        open: false,
        onDismiss() {
            return undefined;
        },
    });

    expect(stack.isTop(layer)).toBe(false);
    expect(closed.listeners).toEqual({});
});

/** Asks to close a mounted layer, with the Origin `agent`. */
function request(
    stack: LayerStackType,
    layer: HTMLElement,
    mounted: { readonly pipeline: ChangePipelineType },
    onDismiss: () => void,
): void {
    requestDismiss({
        stack,
        pipeline: mounted.pipeline,
        layer,
        onDismiss,
        origin: "agent",
    });
}

test("a close request closes the top layer with the given Origin", () => {
    const stack = createLayerStack();
    const outer = document.createElement("div");
    const inner = document.createElement("div");
    document.body.append(outer, inner);
    const outerLayer = mount(stack, outer);
    const innerLayer = mount(stack, inner);
    const calls: string[] = [];

    try {
        request(stack, outer, outerLayer, () => calls.push("outer"));
        expect(calls).toEqual([]);
        expect(outerLayer.pipeline.records()).toEqual([]);
        expect(stack.isTop(inner)).toBe(true);

        request(stack, inner, innerLayer, () => calls.push("inner"));
        expect(calls).toEqual(["inner"]);
        expect(stack.isTop(outer)).toBe(true);
        expect(innerLayer.pipeline.records()[0]).toMatchObject({
            origin: "agent",
            name: "open",
            previous: true,
            value: false,
            cancelled: false,
        });

        requestDismiss({
            stack,
            pipeline: outerLayer.pipeline,
            layer: outer,
            onDismiss: () => calls.push("outer"),
        });
        expect(calls).toEqual(["inner", "outer"]);
        expect(outerLayer.pipeline.records()[0]).toMatchObject({
            origin: "user",
        });
        expect(stack.isTop(outer)).toBe(false);
    } finally {
        outerLayer.stop();
        innerLayer.stop();
        outer.remove();
        inner.remove();
    }
});

test("a cancelled close request keeps the layer open and stacked", () => {
    const stack = createLayerStack();
    const layer = document.createElement("div");
    document.body.append(layer);
    const mounted = mount(stack, layer);
    const calls: string[] = [];
    const stopCancel = mounted.pipeline.subscribe(() => false);

    try {
        request(stack, layer, mounted, () => calls.push("closed"));

        expect(calls).toEqual([]);
        expect(stack.isTop(layer)).toBe(true);
        expect(mounted.pipeline.records()[0]).toMatchObject({
            cancelled: true,
        });
    } finally {
        stopCancel();
        mounted.stop();
        layer.remove();
    }
});

test("focus leaving because the window lost focus does not close the layer", async () => {
    const hasFocus = vi.spyOn(document, "hasFocus").mockReturnValue(false);
    // The focus stayed on the opener, as beside a popover.
    const opener = appendElement("button");
    const open = mount(createLayerStack(), appendElement("div"));
    opener.focus();
    /** Sends what the browser sends when the window loses the focus. */
    const leaveWindow = () =>
        opener.dispatchEvent(
            new FocusEvent("focusout", { bubbles: true, relatedTarget: null }),
        );

    try {
        leaveWindow();
        await waitForPendingWork();
        expect(open.closed).toBe(false);

        // The window has the focus: the person is outside the layer.
        hasFocus.mockReturnValue(true);
        leaveWindow();
        await waitForPendingWork();
        expect(open.closed).toBe(true);
    } finally {
        open.stop();
    }
});

test("a press on the layer's own text does not close it when focus goes nowhere", async () => {
    const stack = createLayerStack();
    const layer = document.createElement("div");
    const inside = document.createElement("button");
    const text = document.createElement("p");
    text.textContent = "just text";
    layer.append(inside, text);
    document.body.append(layer);
    const open = mount(stack, layer);

    try {
        inside.focus();
        await userEvent.click(text);
        await landed();

        expect(open.closed).toBe(false);
    } finally {
        open.stop();
        layer.remove();
    }
});

test("a press outside after a press inside is still an outside press", () => {
    const stack = createLayerStack();
    const layer = document.createElement("div");
    const outside = document.createElement("button");
    document.body.append(layer, outside);
    const open = mount(stack, layer);

    try {
        layer.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
        outside.dispatchEvent(
            new PointerEvent("pointerdown", { bubbles: true }),
        );

        expect(open.closed).toBe(true);
    } finally {
        open.stop();
        layer.remove();
        outside.remove();
    }
});

test("a layer unmounted while open leaves the stack, so the layer beneath reacts again", () => {
    const stack = createLayerStack();
    const outer = document.createElement("div");
    const inner = document.createElement("div");
    document.body.append(outer, inner);
    const outerLayer = mount(stack, outer);
    const innerLayer = mount(stack, inner);

    try {
        innerLayer.bindings.stop();
        innerLayer.bindings.stop();
        expect(stack.isTop(inner)).toBe(false);
        expect(stack.isTop(outer)).toBe(true);

        escape();
        expect(outerLayer.closed).toBe(true);
        expect(innerLayer.closed).toBe(false);
    } finally {
        outerLayer.stop();
        innerLayer.stop();
        outer.remove();
        inner.remove();
    }
});

test("a press inside an open shadow root counts as inside the layer", () => {
    const stack = createLayerStack();
    const layer = document.createElement("div");
    const root = layer.attachShadow({ mode: "open" });
    const button = document.createElement("button");
    root.append(button);
    document.body.append(layer);
    const open = mount(stack, layer);

    try {
        button.dispatchEvent(
            new PointerEvent("pointerdown", { bubbles: true, composed: true }),
        );
        expect(open.closed).toBe(false);

        const outside = document.createElement("div");
        const other = outside.attachShadow({ mode: "open" });
        const inner = document.createElement("button");
        other.append(inner);
        document.body.append(outside);
        inner.dispatchEvent(
            new PointerEvent("pointerdown", { bubbles: true, composed: true }),
        );
        expect(open.closed).toBe(true);
        outside.remove();
    } finally {
        open.stop();
        layer.remove();
    }
});

test("focus moving to a node inside a shadow root of the layer stays inside", () => {
    const stack = createLayerStack();
    const layer = document.createElement("div");
    const host = document.createElement("div");
    const root = host.attachShadow({ mode: "open" });
    const button = document.createElement("button");
    root.append(button);
    const first = document.createElement("button");
    layer.append(first, host);
    document.body.append(layer);
    const open = mount(stack, layer);

    try {
        first.dispatchEvent(
            new FocusEvent("focusout", {
                bubbles: true,
                relatedTarget: button,
            }),
        );
        expect(open.closed).toBe(false);
    } finally {
        open.stop();
        layer.remove();
    }
});

test("an error from onDismiss is rethrown on a microtask, not swallowed", () => {
    const later: (() => void)[] = [];
    vi.spyOn(globalThis, "queueMicrotask").mockImplementation((callback) => {
        later.push(callback);
    });
    const stack = createLayerStack();
    const layer = document.createElement("div");
    document.body.append(layer);
    const pipeline = createChangePipeline({ open: true });
    const boom = new Error("boom");
    const bindings = dismiss({
        stack,
        pipeline,
        layer,
        open: true,
        onDismiss() {
            throw boom;
        },
    });
    const stop = listen(bindings);

    try {
        expect(() => escape()).not.toThrow();
        expect(pipeline.get("open")).toBe(false);
        expect(later).toHaveLength(1);
        expect(() => later[0]?.()).toThrow(boom);
    } finally {
        stop();
        layer.remove();
    }
});

test("an older binding that stops does not take the layer from a newer one", () => {
    const stack = createLayerStack();
    const layer = document.createElement("div");
    document.body.append(layer);
    const older = mount(stack, layer);
    const newer = mount(stack, layer);

    try {
        older.bindings.stop();
        older.stop();
        expect(stack.isTop(layer)).toBe(true);

        escape();
        expect(newer.closed).toBe(true);

        newer.bindings.stop();
        expect(stack.isTop(layer)).toBe(false);
    } finally {
        older.stop();
        newer.stop();
        layer.remove();
    }
});

test("an older binding does not take the layer back after a close and a reopen", () => {
    const stack = createLayerStack();
    const layer = document.createElement("div");
    document.body.append(layer);
    const pipeline = createChangePipeline({ open: true });
    const older = dismiss({
        stack,
        pipeline,
        layer,
        open: true,
        onDismiss: () => undefined,
    });
    dismiss({
        stack,
        pipeline,
        layer,
        open: false,
        onDismiss: () => undefined,
    });
    dismiss({
        stack,
        pipeline,
        layer,
        open: true,
        onDismiss: () => undefined,
    });

    older.stop();
    expect(stack.isTop(layer)).toBe(true);
    layer.remove();
});

test("Dismiss and Focus trap hold one layer in either order", () => {
    for (const trapFirst of [true, false]) {
        const stack = createLayerStack();
        const layer = document.createElement("div");
        const button = document.createElement("button");
        const opener = document.createElement("button");
        layer.append(button);
        document.body.append(opener, layer);
        const pipeline = createChangePipeline({ open: true });

        /** Binds Focus trap to the layer. */
        const bindTrap = (): PartBindingsType =>
            focusTrap({ stack, layer, opener, open: true });
        /** Binds Dismiss to the layer. */
        const bindDismiss = (): PartBindingsType =>
            dismiss({
                stack,
                pipeline,
                layer,
                open: true,
                onDismiss: () => undefined,
            });

        const trap = trapFirst ? bindTrap() : undefined;
        const closer = bindDismiss();
        const bound = trap ?? bindTrap();
        const stopListening = listen(bound);

        try {
            expect(document.activeElement).toBe(button);

            closer.stop();
            expect(stack.isTop(layer)).toBe(true);
            document.dispatchEvent(
                new KeyboardEvent("keydown", {
                    key: "Tab",
                    bubbles: true,
                    cancelable: true,
                }),
            );
            expect(document.activeElement).toBe(button);

            bound.stop();
            expect(stack.isTop(layer)).toBe(false);
        } finally {
            stopListening();
            bound.stop();
            opener.remove();
            layer.remove();
        }
    }
});

test("Escape during IME composition does not close the layer", () => {
    const stack = createLayerStack();
    const layer = document.createElement("div");
    document.body.append(layer);
    const open = mount(stack, layer);

    try {
        document.dispatchEvent(
            new KeyboardEvent("keydown", {
                key: "Escape",
                isComposing: true,
                bubbles: true,
                cancelable: true,
            }),
        );
        expect(open.closed).toBe(false);

        // Safari: the keydown that confirms a composition has keyCode 229.
        document.dispatchEvent(
            new KeyboardEvent("keydown", {
                key: "Escape",
                keyCode: 229,
                bubbles: true,
                cancelable: true,
            }),
        );
        expect(open.closed).toBe(false);

        escape();
        expect(open.closed).toBe(true);
    } finally {
        open.stop();
        layer.remove();
    }
});

test("a layer removed from the page without stop() is passed over", () => {
    const stack = createLayerStack();
    const outer = document.createElement("div");
    const ghost = document.createElement("div");
    document.body.append(outer, ghost);
    const real = mount(stack, outer);
    const lost = mount(stack, ghost);

    try {
        ghost.remove();
        escape();
        expect(lost.closed).toBe(false);
        expect(real.closed).toBe(true);
    } finally {
        real.stop();
        lost.stop();
        outer.remove();
    }
});

test("an outside press closes the layer below one removed without stop()", () => {
    const stack = createLayerStack();
    const outer = document.createElement("div");
    const ghost = document.createElement("div");
    document.body.append(outer, ghost);
    const real = mount(stack, outer);
    const lost = mount(stack, ghost);

    try {
        ghost.remove();
        document.body.dispatchEvent(
            new PointerEvent("pointerdown", { bubbles: true, composed: true }),
        );
        expect(lost.closed).toBe(false);
        expect(real.closed).toBe(true);
    } finally {
        real.stop();
        lost.stop();
        outer.remove();
    }
});

/** An inner layer inside an outer one, the inner bound first, as React does. */
function nested(): {
    readonly stack: LayerStackType;
    readonly outer: ReturnType<typeof mount>;
    readonly inner: ReturnType<typeof mount>;
    readonly done: () => void;
} {
    const stack = createLayerStack();
    const outerElement = document.createElement("div");
    const innerElement = document.createElement("div");
    outerElement.append(innerElement);
    document.body.append(outerElement);
    const inner = mount(stack, innerElement);
    const outer = mount(stack, outerElement);

    return {
        stack,
        outer,
        inner,
        done() {
            inner.stop();
            outer.stop();
            outerElement.remove();
        },
    };
}

test("one Escape closes only the inner layer, whichever listener runs first", () => {
    const { outer, inner, done } = nested();

    try {
        escape();
        expect(inner.closed).toBe(true);
        expect(outer.closed).toBe(false);

        escape();
        expect(outer.closed).toBe(true);
    } finally {
        done();
    }
});

test("one outside press closes only the inner layer, whichever listener runs first", () => {
    const { outer, inner, done } = nested();

    try {
        document.body.dispatchEvent(
            new PointerEvent("pointerdown", { bubbles: true, composed: true }),
        );
        expect(inner.closed).toBe(true);
        expect(outer.closed).toBe(false);
    } finally {
        done();
    }
});

test("one focus leaving closes only the inner layer, whichever listener runs first", () => {
    const { outer, inner, done } = nested();
    const elsewhere = document.createElement("button");
    document.body.append(elsewhere);

    try {
        document.dispatchEvent(
            new FocusEvent("focusout", {
                relatedTarget: elsewhere,
                bubbles: true,
            }),
        );
        expect(inner.closed).toBe(true);
        expect(outer.closed).toBe(false);
    } finally {
        elsewhere.remove();
        done();
    }
});

test("a cancelled Change on the top layer keeps the layer beneath open too", () => {
    const { outer, inner, done } = nested();
    inner.pipeline.subscribe(() => false);

    try {
        escape();
        expect(inner.closed).toBe(false);
        expect(outer.closed).toBe(false);
    } finally {
        done();
    }
});

test("two stacks do not hold back each other's layers for one event", () => {
    const first = nested();
    const second = nested();

    try {
        escape();
        expect(first.inner.closed).toBe(true);
        expect(second.inner.closed).toBe(true);
    } finally {
        first.done();
        second.done();
    }
});

/** Two open layers beside each other, each with a button. */
function siblings(): {
    readonly stack: LayerStackType;
    readonly lower: ReturnType<typeof mount>;
    readonly upper: ReturnType<typeof mount>;
    readonly lowerButton: HTMLButtonElement;
    readonly upperButton: HTMLButtonElement;
    readonly done: () => void;
} {
    const stack = createLayerStack();
    const lowerElement = document.createElement("div");
    const upperElement = document.createElement("div");
    const lowerButton = document.createElement("button");
    const upperButton = document.createElement("button");
    lowerElement.append(lowerButton);
    upperElement.append(upperButton);
    document.body.append(lowerElement, upperElement);
    const lower = mount(stack, lowerElement);
    const upper = mount(stack, upperElement);

    return {
        stack,
        lower,
        upper,
        lowerButton,
        upperButton,
        done() {
            lower.stop();
            upper.stop();
            lowerElement.remove();
            upperElement.remove();
        },
    };
}

/** Sends a `pointerdown` on the body. */
function outsidePress(): void {
    document.body.dispatchEvent(
        new PointerEvent("pointerdown", { bubbles: true, composed: true }),
    );
}

/** Sends a `focusout` from the element towards the body. */
function focusLeaves(from: HTMLElement): void {
    from.dispatchEvent(
        new FocusEvent("focusout", {
            relatedTarget: document.body,
            bubbles: true,
            composed: true,
        }),
    );
}

test("one outside press closes exactly one layer even when focus then leaves it", () => {
    const { lower, upper, upperButton, done } = siblings();
    upperButton.focus();

    try {
        outsidePress();
        expect(upper.closed).toBe(true);
        focusLeaves(upperButton);
        expect(lower.closed).toBe(false);

        // The user presses a key: the next focus leaving closes the next layer.
        escapeKey("Tab");
        focusLeaves(upperButton);
        expect(lower.closed).toBe(true);
    } finally {
        done();
    }
});

test("one outside press whose close was cancelled does not close the layer again or the one beneath", () => {
    const { lower, upper, upperButton, done } = siblings();
    let cancel = true;
    upper.pipeline.subscribe(() => (cancel ? false : undefined));

    try {
        outsidePress();
        focusLeaves(upperButton);
        expect(upper.closed).toBe(false);
        expect(lower.closed).toBe(false);

        // A new press forgets the spent one.
        cancel = false;
        outsidePress();
        expect(upper.closed).toBe(true);
    } finally {
        done();
    }
});

test("a key press forgets the spent press, a pointer ending does not", () => {
    for (const forget of [
        (): void => escapeKey("a"),
        (): void => escapeKey("Tab"),
    ]) {
        const { lower, upper, upperButton, done } = siblings();

        try {
            outsidePress();
            expect(upper.closed).toBe(true);
            forget();
            focusLeaves(upperButton);
            expect(lower.closed).toBe(true);
        } finally {
            done();
        }
    }
});

test("a press that ends does not forget the spent press", () => {
    for (const end of ["pointerup", "pointercancel"]) {
        const { lower, upper, upperButton, done } = siblings();

        try {
            outsidePress();
            expect(upper.closed).toBe(true);
            document.dispatchEvent(new PointerEvent(end, { bubbles: true }));
            focusLeaves(upperButton);
            expect(lower.closed).toBe(false);
        } finally {
            done();
        }
    }
});

/** Sends a keydown with the given key to the document. */
function escapeKey(key: string): void {
    document.dispatchEvent(
        new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }),
    );
}

test("a press spent on one stack does not hold back another stack", () => {
    const first = siblings();
    const second = siblings();
    first.upperButton.focus();

    try {
        outsidePress();
        expect(first.upper.closed).toBe(true);
        expect(second.upper.closed).toBe(true);
        focusLeaves(first.upperButton);
        expect(first.lower.closed).toBe(false);
        expect(second.lower.closed).toBe(false);
    } finally {
        first.done();
        second.done();
    }
});

test("a layer in another window closes on Escape, an outside press and focus leaving", () => {
    const frameElement = document.createElement("iframe");
    document.body.append(frameElement);
    const doc = frameElement.contentDocument!;
    const win = frameElement.contentWindow as unknown as typeof globalThis;
    doc.body.innerHTML = '<div id="layer"><button id="in">i</button></div><button id="out">o</button><div id="empty"></div>';
    const layer = doc.getElementById("layer")!;
    const stack = createLayerStack();
    /** Removes the listeners of the latest binding. */
    let release = (): void => undefined;
    /**
     * Binds Dismiss to the layer in the frame, in place of the binding before,
     * and counts its closes.
     */
    const make = (): { closed: number } => {
        release();
        const state = { closed: 0 };
        const bindings = dismiss({
            stack,
            pipeline: createChangePipeline({ open: true }),
            layer,
            open: true,
            onDismiss() {
                state.closed += 1;
            },
        });
        for (const [type, listener] of Object.entries(bindings.listeners)) {
            doc.addEventListener(type, listener);
        }
        release = (): void => {
            for (const [type, listener] of Object.entries(bindings.listeners)) {
                doc.removeEventListener(type, listener);
            }
        };

        return state;
    };

    let state = make();
    doc.dispatchEvent(
        new win.KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
    );
    expect(state.closed).toBe(1);

    state = make();
    doc.getElementById("in")!.dispatchEvent(
        new win.PointerEvent("pointerdown", { bubbles: true, composed: true }),
    );
    doc.dispatchEvent(new win.PointerEvent("pointerup", { bubbles: true }));
    expect(state.closed).toBe(0);
    doc.getElementById("empty")!.dispatchEvent(
        new win.PointerEvent("pointerdown", { bubbles: true, composed: true }),
    );
    expect(state.closed).toBe(1);
    doc.dispatchEvent(new win.PointerEvent("pointerup", { bubbles: true }));

    state = make();
    doc.getElementById("in")!.dispatchEvent(
        new win.FocusEvent("focusout", {
            relatedTarget: doc.getElementById("in"),
            bubbles: true,
        }),
    );
    expect(state.closed).toBe(0);
    doc.getElementById("in")!.dispatchEvent(
        new win.FocusEvent("focusout", {
            relatedTarget: doc.getElementById("out"),
            bubbles: true,
        }),
    );
    expect(state.closed).toBe(1);

    release();
    frameElement.remove();
});

test("a window that has no focus does not close a layer in an iframe when focus goes nowhere", async () => {
    const frameElement = document.createElement("iframe");
    document.body.append(frameElement);
    const doc = frameElement.contentDocument!;
    doc.body.innerHTML = '<button id="out">o</button><div id="layer"><button id="in">i</button></div>';
    doc.getElementById("out")!.focus();
    const stack = createLayerStack();
    let closed = 0;
    const bindings = dismiss({
        stack,
        pipeline: createChangePipeline({ open: true }),
        layer: doc.getElementById("layer")!,
        open: true,
        onDismiss() {
            closed += 1;
        },
    });
    for (const [type, listener] of Object.entries(bindings.listeners)) {
        doc.addEventListener(type, listener);
    }
    vi.spyOn(doc, "hasFocus").mockReturnValue(false);
    const spy = vi.spyOn(document, "hasFocus").mockReturnValue(true);

    doc.getElementById("in")!.dispatchEvent(
        new (
            frameElement.contentWindow as unknown as typeof globalThis
        ).FocusEvent("focusout", {
            relatedTarget: null,
            bubbles: true,
        }),
    );
    await waitForPendingWork();
    expect(closed).toBe(0);
    expect(spy).not.toHaveBeenCalled();
    bindings.stop();

    frameElement.remove();
});

test("a real click on the empty page closes one sibling layer, not both", async () => {
    const outside = document.createElement("div");
    outside.style.cssText = "width:50px;height:50px";
    document.body.append(outside);
    const { lower, upper, upperButton, done } = siblings();
    upperButton.focus();

    try {
        await userEvent.click(outside);
        expect(upper.closed).toBe(true);
        expect(lower.closed).toBe(false);
    } finally {
        done();
        outside.remove();
    }
});

/** Binds Dismiss to two sibling layers; `onClose` runs when one closes. */
function twoLayers(onClose: (index: number) => void): {
    layers: HTMLElement[];
    closed: number[];
    stack: LayerStackType;
} {
    const stack = createLayerStack();
    const closed: number[] = [];
    const layers: HTMLElement[] = [];
    for (const index of [0, 1]) {
        const layer = appendElement(
            "div",
            document.body,
            `<button>b${index}</button>`,
        );
        layers.push(layer);
        const pipeline = createChangePipeline({ open: true });
        listenForTest(
            dismiss({
                stack,
                pipeline,
                layer,
                open: true,
                onDismiss() {
                    closed.push(index);
                    onClose(index);
                },
            }),
        );
    }

    return { layers, closed, stack };
}

test("Escape: removing the focused layer does not close the one below", async () => {
    const { layers, closed } = twoLayers((index) => layers[index]!.remove());
    (layers[1]!.firstElementChild as HTMLElement).focus();
    await userEvent.keyboard("{Escape}");
    await waitForPendingWork();
    await waitForPendingWork();
    expect(closed).toEqual([1]);
});

test("Escape: hiding the focused layer does not close the one below", async () => {
    const { layers, closed } = twoLayers((index) => {
        layers[index]!.style.display = "none";
    });
    (layers[1]!.firstElementChild as HTMLElement).focus();
    await userEvent.keyboard("{Escape}");
    await waitForPendingWork();
    await waitForPendingWork();
    await waitForPendingWork();
    expect(closed).toEqual([1]);
});

test("a press during which the layer stopped is not held against a later one", async () => {
    const stack = createLayerStack();
    const outside = appendElement("button", document.body, "out");
    const layerA = appendElement("div", document.body, "<button>a</button>");
    const pipelineA = createChangePipeline({ open: true });
    const bindingsA = dismiss({
        stack,
        pipeline: pipelineA,
        layer: layerA,
        open: true,
        onDismiss() {
            // the app unmounts the layer: binding and its listeners go
            off();
            bindingsA.stop();
            layerA.remove();
        },
    });
    const off = listenForTest(bindingsA);
    outside.dispatchEvent(
        new PointerEvent("pointerdown", {
            bubbles: true,
            pointerType: "mouse",
        }),
    );
    // pointerup now reaches nobody
    outside.dispatchEvent(
        new PointerEvent("pointerup", { bubbles: true, pointerType: "mouse" }),
    );

    const layerB = appendElement(
        "div",
        document.body,
        "<button id='bb'>b</button>",
    );
    const closed: boolean[] = [];
    listenForTest(
        dismiss({
            stack,
            pipeline: createChangePipeline({ open: true }),
            layer: layerB,
            open: true,
            onDismiss() {
                closed.push(true);
            },
        }),
    );
    (layerB.firstElementChild as HTMLElement).focus();
    outside.focus();
    await waitForPendingWork();
    expect(closed).toEqual([true]);
});
test("Escape: a layer removed before focus returns, as React does it, closes alone", async () => {
    const stack = createLayerStack();
    const closed: number[] = [];
    const layers: HTMLElement[] = [];
    const opener1 = appendElement("button", document.body, "o1");
    for (const index of [0, 1]) {
        const layer = appendElement(
            "div",
            document.body,
            `<button>b${index}</button>`,
        );
        layers.push(layer);
        listenForTest(
            dismiss({
                stack,
                pipeline: createChangePipeline({ open: true }),
                layer,
                open: true,
                onDismiss() {
                    closed.push(index);
                    if (index === 1) {
                        layers[1]!.remove();
                        // a render later, the effect cleanup returns focus
                        (layers[0]!.firstElementChild as HTMLElement).focus();
                    }
                },
            }),
        );
    }
    void opener1;
    (layers[1]!.firstElementChild as HTMLElement).focus();
    await userEvent.keyboard("{Escape}");
    await waitForPendingWork();
    expect(closed).toEqual([1]);
});

test("requestDismiss spends the close: the focus it moves does not close the layer below", async () => {
    const { layers, closed, stack } = twoLayers(() => undefined);
    (layers[1]!.firstElementChild as HTMLElement).focus();
    requestDismiss({
        stack,
        pipeline: createChangePipeline({ open: true }),
        layer: layers[1]!,
        onDismiss() {
            closed.push(1);
            layers[1]!.remove();
        },
    });
    await waitForPendingWork();
    expect(closed).toEqual([1]);
});

test("binding again a layer that is held does not forget the spent close", () => {
    const stack = createLayerStack();
    const closed: string[] = [];
    const stops: (() => void)[] = [];
    const lower = document.createElement("div");
    const upper = document.createElement("div");
    lower.innerHTML = "<button></button>";
    upper.innerHTML = "<button></button>";
    document.body.append(lower, upper);

    /** Binds Dismiss to the layer, noting its name when it closes. */
    const bind = (layer: HTMLElement, name: string): PartBindingsType =>
        dismiss({
            stack,
            pipeline: createChangePipeline({ open: true }),
            layer,
            open: true,
            onDismiss: () => closed.push(name),
        });

    stops.push(listen(bind(lower, "lower")));
    stops.push(listen(bind(upper, "upper")));
    (upper.firstElementChild as HTMLElement).focus();

    document.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
    );
    expect(closed).toEqual(["upper"]);

    // The app renders the lower layer again, then hides the upper one.
    stops.push(listen(bind(lower, "lower")));
    upper.firstElementChild?.dispatchEvent(
        new FocusEvent("focusout", {
            relatedTarget: null,
            bubbles: true,
            composed: true,
        }),
    );
    expect(closed).toEqual(["upper"]);

    for (const stop of stops) stop();
    lower.remove();
    upper.remove();
});

test("content slotted into a layer is in the layer", async () => {
    const host = document.createElement("section");
    const root = host.attachShadow({ mode: "open" });
    root.innerHTML = "<div><button>x</button><slot></slot></div>";
    host.innerHTML = "<button>slotted</button>";
    const opener = document.createElement("button");
    document.body.append(opener, host);
    const layer = root.firstElementChild as HTMLElement;
    const slotted = host.firstElementChild as HTMLElement;
    const stack = createLayerStack();
    const open = mount(stack, layer);
    const trap = focusTrap({
        stack,
        layer,
        opener,
        open: true,
        initial: slotted,
    });

    try {
        expect(document.activeElement).toBe(slotted);
        layer.querySelector("button")?.focus();
        slotted.focus();
        await landed();
        expect(open.closed).toBe(false);
    } finally {
        open.bindings.stop();
        open.stop();
        trap.stop();
        opener.remove();
        host.remove();
    }
});

test("a press outside a layer with a trap leaves focus on the opener", async () => {
    const stack = createLayerStack();
    const layer = document.createElement("div");
    layer.innerHTML = "<button>In</button>";
    const opener = document.createElement("button");
    const other = document.createElement("p");
    other.textContent = "text";
    document.body.append(opener, other, layer);
    const trap = focusTrap({ stack, layer, opener, open: true });
    const bindings = dismiss({
        stack,
        pipeline: createChangePipeline({ open: true }),
        layer,
        open: true,
        onDismiss: () => trap.stop(),
    });
    const stop = listen(bindings);

    try {
        await userEvent.click(other, { force: true });
        expect(document.activeElement).toBe(opener);
    } finally {
        stop();
        for (const element of [opener, other, layer]) element.remove();
    }
});

test("the press that opens a layer does not close it, and the next one does", async () => {
    const stack = createLayerStack();
    const layer = document.createElement("div");
    const opener = document.createElement("button");
    opener.textContent = "menu";
    const other = document.createElement("p");
    other.textContent = "text";
    document.body.append(opener, other);
    const opened: ReturnType<typeof mount>[] = [];
    opener.addEventListener(
        "pointerdown",
        () => {
            document.body.append(layer);
            opened.push(mount(stack, layer));
        },
        { once: true },
    );

    try {
        await userEvent.click(opener);
        await landed();
        expect(opened.map(({ closed }) => closed)).toEqual([false]);

        await userEvent.click(other);
        expect(opened.map(({ closed }) => closed)).toEqual([true]);
    } finally {
        for (const { stop } of opened) stop();
        for (const element of [opener, other, layer]) element.remove();
    }
});

test("a click outside asks once when the layer is bound again during its press", async () => {
    const stack = createLayerStack();
    const layer = appendElement("div", document.body, "<input>");
    const outside = appendElement("button", document.body, "out");
    let asked = 0;
    let off: () => void;

    // The app keeps the layer open and binds it again, as React does after an
    // update: it stops the old binding before it makes the new one.
    const bind = (): void => {
        const bindings = dismiss({
            stack,
            pipeline: createChangePipeline({ open: true }),
            layer,
            open: true,
            onDismiss() {
                asked += 1;
                off();
                bindings.stop();
                bind();
            },
        });
        off = listenForTest(bindings);
    };
    bind();

    (layer.firstElementChild as HTMLElement).focus();
    await userEvent.click(outside);
    await waitForPendingWork();
    expect(document.activeElement).toBe(outside);
    expect(asked).toBe(1);

    await userEvent.click(outside);
    expect(asked).toBe(2);
});

/** Runs `onKey` on Escape as another Behavior does, until what it returns runs. */
function onEscape(onKey: () => void): () => void {
    /** Takes an Escape that nothing on the page used. */
    const take = (event: KeyboardEvent): void => {
        if (event.key !== "Escape" || isPreventedByPage(event)) return;
        onKey();
        preventAsBehavior(event);
    };
    document.addEventListener("keydown", take);

    return () => document.removeEventListener("keydown", take);
}

test.each(["before", "after"])(
    "a Behavior on Escape bound %s the layer opens leaves the close to Dismiss",
    async (when) => {
        const layer = appendElement("div");
        let triggered = 0;
        const bind = (): (() => void) =>
            onEscape(() => {
                triggered += 1;
            });
        const early = when === "before" ? bind() : undefined;
        const open = mount(createLayerStack(), layer);
        const stop = early ?? bind();

        try {
            await userEvent.keyboard("{Escape}");
            expect(open.closed).toBe(true);
            expect(triggered).toBe(1);
        } finally {
            stop();
            open.stop();
        }
    },
);

test("an Escape that a widget used runs no Behavior and does not close the layer", () => {
    const layer = appendElement("div", document.body, "<button></button>");
    const onKey = vi.fn();
    const stop = onEscape(onKey);
    const open = mount(createLayerStack(), layer);
    const widget = layer.firstElementChild as HTMLElement;
    widget.addEventListener("keydown", (event) => {
        event.preventDefault();
    });

    try {
        widget.dispatchEvent(
            new KeyboardEvent("keydown", {
                key: "Escape",
                bubbles: true,
                cancelable: true,
            }),
        );
        expect(onKey).not.toHaveBeenCalled();
        expect(open.closed).toBe(false);
    } finally {
        stop();
        open.stop();
    }
});

test("a repeat of a held Escape is prevented and closes nothing", () => {
    const open = mount(createLayerStack(), appendElement("div"));
    const held = new KeyboardEvent("keydown", {
        key: "Escape",
        bubbles: true,
        cancelable: true,
        repeat: true,
    });

    try {
        document.dispatchEvent(held);
        expect(held.defaultPrevented).toBe(true);
        expect(open.closed).toBe(false);
    } finally {
        open.stop();
    }
});

test("a press on text in a layer keeps it open when an element around it takes the focus", async () => {
    document.body.innerHTML = '<main tabindex="-1"><div><p>Some text</p><input></div></main>';
    const main = document.querySelector("main") as HTMLElement;
    const layer = document.querySelector("div") as HTMLElement;
    const field = document.querySelector("input") as HTMLElement;
    const mounted = mount(createLayerStack(), layer);

    await userEvent.click(field);
    await userEvent.click(document.querySelector("p") as HTMLElement);
    await waitForPendingWork();
    expect(document.activeElement).toBe(main);
    expect(mounted.closed).toBe(false);

    // Without the press, focus that goes there has left the layer.
    field.focus();
    await userEvent.keyboard("a");
    main.focus();
    expect(mounted.closed).toBe(true);
    mounted.stop();
});

test("a press on text in a layer in a component keeps it open too", async () => {
    const host = appendElement("div");
    host.tabIndex = -1;
    const root = host.attachShadow({ mode: "open" });
    root.innerHTML = "<div><p>Some text</p><input></div>";
    const mounted = mount(
        createLayerStack(),
        root.querySelector("div") as HTMLElement,
    );

    await userEvent.click(root.querySelector("input") as HTMLElement);
    await userEvent.click(root.querySelector("p") as HTMLElement);
    await waitForPendingWork();
    expect(document.activeElement).toBe(host);
    expect(mounted.closed).toBe(false);
    mounted.stop();
    mounted.bindings.stop();
});

test("a press in a slotted layer whose code sends focus into the component closes it", async () => {
    const host = appendElement("div");
    host.innerHTML = "<div><input></div>";
    const root = host.attachShadow({ mode: "open" });
    root.innerHTML = "<slot></slot><button>Outside</button>";
    const outside = root.querySelector("button") as HTMLElement;
    const field = host.querySelector("input") as HTMLElement;
    const mounted = mount(
        createLayerStack(),
        host.querySelector("div") as HTMLElement,
    );

    field.addEventListener("click", () => outside.focus());
    await userEvent.click(field);
    await waitForPendingWork();
    expect(root.activeElement).toBe(outside);
    expect(mounted.closed).toBe(true);
    mounted.stop();
});

test("a new press inside a layer forgets a refused close, so focus that leaves asks again", () => {
    const { upper, upperButton, done } = siblings();
    let refuse = true;
    upper.pipeline.subscribe(() => (refuse ? false : undefined));

    try {
        outsidePress();
        expect(upper.closed).toBe(false);
        refuse = false;
        upperButton.dispatchEvent(
            new PointerEvent("pointerdown", { bubbles: true, composed: true }),
        );
        focusLeaves(upperButton);
        // The press was inside, and the body around the layer took its focus.
        expect(upper.closed).toBe(false);

        const outside = appendElement("button");
        upperButton.dispatchEvent(
            new FocusEvent("focusout", {
                relatedTarget: outside,
                bubbles: true,
            }),
        );
        expect(upper.closed).toBe(true);
    } finally {
        done();
    }
});

test("a layer that opens after a close request takes focus leaving it as a close", () => {
    const { stack, upper, upperButton, done } = siblings();
    requestDismiss({
        stack,
        pipeline: upper.pipeline,
        layer: upperButton.parentElement!,
        onDismiss: () => undefined,
    });
    const next = appendElement("div", document.body, "<button></button>");
    const open = mount(stack, next);

    try {
        focusLeaves(next.firstElementChild as HTMLElement);
        expect(open.closed).toBe(true);
    } finally {
        open.stop();
        done();
    }
});

test("a look that waits is dropped when the layer is bound again, or looked at twice, and then stops", async () => {
    const errors = vi.fn();
    window.addEventListener("error", errors);
    const outside = appendElement("button");
    /** Sends focus out of the element to where the event does not say. */
    const leave = (from: HTMLElement): void => {
        from.dispatchEvent(new FocusEvent("focusout", { bubbles: true }));
        outside.focus();
    };

    const twice = siblings();
    leave(twice.upperButton);
    leave(twice.upperButton);
    twice.upper.bindings.stop();

    const again = siblings();
    leave(again.upperButton);
    const newest = mount(again.stack, again.upperButton.parentElement!);
    newest.bindings.stop();

    await waitForPendingWork();
    window.removeEventListener("error", errors);
    expect(errors).not.toHaveBeenCalled();
    expect(newest.closed).toBe(false);
    newest.stop();
    twice.done();
    again.done();
});

test("a layer in a shadow root that stopped leaves no listener there", () => {
    const root = appendElement("div").attachShadow({ mode: "open" });
    const added = vi.spyOn(root, "addEventListener");
    const removed = vi.spyOn(root, "removeEventListener");
    const open = mount(createLayerStack(), appendElement("div", root));
    open.bindings.stop();
    open.stop();

    expect(added.mock.calls).toHaveLength(1);
    expect(removed.mock.calls).toEqual(added.mock.calls);
});

test("the click of a tap that closes a modal layer does not reach what it uncovers", () => {
    const stack = createLayerStack();
    const opener = appendElement("button", document.body, "Open");
    const under = appendElement("button", document.body, "Delete");
    let clicks = 0;
    under.addEventListener("click", () => (clicks += 1));
    /** Sends a press to the page, as a finger or the mouse does. */
    const press = (pointerType: string): void => {
        document.body.dispatchEvent(
            new PointerEvent("pointerdown", { bubbles: true, pointerType }),
        );
    };
    /** Sends the click that the browser makes of a tap. True when it is let on. */
    const tapClick = (): boolean =>
        under.dispatchEvent(
            new MouseEvent("click", {
                bubbles: true,
                cancelable: true,
                detail: 1,
            }),
        );
    /** Opens a layer, with a Focus trap when it is modal. */
    const open = (modal: boolean): void => {
        const layer = appendElement(
            "div",
            document.body,
            "<button>In</button>",
        );
        const trap = modal
            ? focusTrap({ stack, layer, opener, open: true })
            : undefined;
        listenForTest(
            dismiss({
                stack,
                pipeline: createChangePipeline({ open: true }),
                layer,
                open: true,
                onDismiss() {
                    trap?.stop();
                    layer.remove();
                },
            }),
        );
    };

    open(true);
    press("touch");
    expect(under.inert).toBe(false);
    // A key or a script makes a click with no count.
    under.click();
    expect(clicks).toBe(1);
    expect(tapClick()).toBe(false);
    expect(clicks).toBe(1);
    // Only the one click is taken.
    expect(tapClick()).toBe(true);
    expect(clicks).toBe(2);

    // A press that became a scroll had no click, so the next one is its own.
    open(true);
    press("touch");
    press("touch");
    expect(tapClick()).toBe(true);
    expect(clicks).toBe(3);

    // A mouse click goes to what was under the press, and beside a layer
    // without a trap the page is in use.
    open(true);
    press("mouse");
    expect(tapClick()).toBe(true);
    open(false);
    press("touch");
    expect(tapClick()).toBe(true);
    expect(clicks).toBe(5);
    opener.remove();
    under.remove();
});

test("a press in an iframe closes the layer beneath one that has just closed", async () => {
    const frame = document.createElement("iframe");
    frame.srcdoc = "<button>x</button>";
    document.body.append(frame);
    await new Promise((resolve) =>
        frame.addEventListener("load", resolve, { once: true }),
    );
    const { layers, closed } = twoLayers((index) => {
        if (index === 1) (layers[0]!.firstElementChild as HTMLElement).focus();
        layers[index]!.remove();
    });
    (layers[1]!.firstElementChild as HTMLElement).focus();

    await userEvent.keyboard("{Escape}");
    await waitForPendingWork();
    expect(closed).toEqual([1]);
    frame.contentDocument!.querySelector("button")!.focus();
    await waitForPendingWork();
    expect(closed).toEqual([1, 0]);
    frame.remove();
});

test("a layer that a prevented pointerdown opens keeps the focus it takes", async () => {
    for (const modal of [false, true]) {
        const stack = createLayerStack();
        const opener = appendElement("button", document.body, "Open");
        const layer = appendElement(
            "div",
            document.body,
            "<button>In</button>",
        );
        const item = layer.firstElementChild as HTMLElement;
        layer.hidden = true;
        const onDismiss = vi.fn();
        opener.addEventListener("pointerdown", (event) => {
            event.preventDefault();
            layer.hidden = false;
            if (modal) focusTrap({ stack, layer, opener, open: true });
            listenForTest(
                dismiss({
                    stack,
                    pipeline: createChangePipeline({ open: true }),
                    layer,
                    open: true,
                    onDismiss,
                }),
            );
            item.focus();
        });

        await userEvent.click(opener);
        await waitForPendingWork();
        expect(onDismiss).not.toHaveBeenCalled();
        expect(document.activeElement).toBe(item);
        focusTrap({ stack, layer, opener, open: false });
        layer.remove();
        opener.remove();
    }
});
