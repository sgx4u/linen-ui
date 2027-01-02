import { afterEach, expect, test } from "vitest";
import { createLayerStack } from "../layer-stack.js";

afterEach(() => {
    document.body.replaceChildren();
});

test("a layer inside the shadow root of a layer stacked later stays on top", () => {
    const stack = createLayerStack();
    const host = document.createElement("div");
    const root = host.attachShadow({ mode: "open" });
    const child = document.createElement("div");
    root.append(child);
    document.body.append(host);

    stack.add(child);
    stack.add(host);

    expect(stack.isTop(child)).toBe(true);
    expect(stack.isTop(host)).toBe(false);
});

test("a layer that is not in the page is passed over when finding the top", () => {
    const stack = createLayerStack();
    const below = document.createElement("div");
    const ghost = document.createElement("div");
    document.body.append(below, ghost);
    stack.add(below);
    stack.add(ghost);
    expect(stack.isTop(ghost)).toBe(true);

    ghost.remove();
    expect(stack.isTop(ghost)).toBe(false);
    expect(stack.isTop(below)).toBe(true);

    document.body.append(ghost);
    expect(stack.isTop(ghost)).toBe(true);
});
