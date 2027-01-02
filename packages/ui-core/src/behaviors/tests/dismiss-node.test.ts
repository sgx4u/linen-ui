import { expect, test } from "vitest";
import { createChangePipeline } from "../change-pipeline.js";
import { dismiss, requestDismiss } from "../dismiss.js";
import { createLayerStack } from "../layer-stack.js";

test("Dismiss does no stack work on the server", () => {
    const stack = createLayerStack();
    const layer = {} as HTMLElement;
    const pipeline = createChangePipeline({ open: true });

    const opened = dismiss({
        stack,
        pipeline,
        layer,
        open: true,
        onDismiss() {
            return undefined;
        },
    });
    expect(opened.attributes).toEqual({});
    expect(opened.listeners).toEqual({});
    expect(stack.isTop(layer)).toBe(false);

    const closed = dismiss({
        stack,
        pipeline,
        layer,
        open: false,
        onDismiss() {
            return undefined;
        },
    });
    expect(closed.listeners).toEqual({});
    expect(stack.isTop(layer)).toBe(false);
});

test("a close request does nothing on the server", () => {
    const stack = createLayerStack();
    const layer = {} as HTMLElement;
    const pipeline = createChangePipeline({ open: true });
    const state = { closed: false };

    const input = {
        stack,
        pipeline,
        layer,
        open: true,
        onDismiss() {
            state.closed = true;
        },
    };
    dismiss(input);

    requestDismiss(input);

    expect(state.closed).toBe(false);
    expect(pipeline.records()).toEqual([]);
});
