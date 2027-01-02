import { expect, test } from "vitest";
import { createLayerStack, trapOwner } from "../layer-stack.js";

/** A layer whose children are the layers given. */
function layerElement(...children: HTMLElement[]): HTMLElement {
    const layer = {
        parentNode: null,
        isConnected: true,
    } as unknown as HTMLElement;
    for (const child of children) {
        (child as unknown as { parentNode: unknown }).parentNode = layer;
    }
    return layer;
}

test("a stack orders layers and ignores a second add or a missing remove", () => {
    const stack = createLayerStack();
    const lower = layerElement();
    const upper = layerElement();

    expect(stack.isTop(lower)).toBe(false);
    stack.add(lower);
    stack.add(lower);
    expect(stack.isTop(lower)).toBe(true);
    stack.add(upper);
    expect(stack.isTop(lower)).toBe(false);
    expect(stack.isTop(upper)).toBe(true);

    stack.remove(lower);
    expect(stack.isTop(upper)).toBe(true);
    stack.remove(upper);
    expect(stack.isTop(upper)).toBe(false);
    stack.remove(upper);
    expect(stack.isTop(lower)).toBe(false);
});

test("a layer held by two owners stays until both let go, in the place it first took", () => {
    const stack = createLayerStack();
    const layer = layerElement();
    const above = layerElement();
    const first = {};
    const second = {};

    stack.add(layer, first);
    stack.add(layer, second);
    stack.add(layer, second);
    stack.add(above);
    stack.remove(above);

    stack.remove(layer, first);
    expect(stack.isTop(layer)).toBe(true);
    stack.remove(layer, first);
    expect(stack.isTop(layer)).toBe(true);
    stack.remove(layer, second);
    expect(stack.isTop(layer)).toBe(false);
});

test("a layer stacked after a layer it contains goes below it", () => {
    const stack = createLayerStack();
    const inner = layerElement();
    const middle = layerElement(inner);
    const outer = layerElement(middle);
    const other = layerElement();

    stack.add(inner);
    stack.add(outer);
    expect(stack.isTop(inner)).toBe(true);

    stack.add(middle);
    expect(stack.isTop(inner)).toBe(true);
    stack.remove(inner);
    expect(stack.isTop(middle)).toBe(true);
    stack.remove(middle);
    expect(stack.isTop(outer)).toBe(true);

    stack.add(other);
    expect(stack.isTop(other)).toBe(true);
});

test("a remove that names no owner takes the layer out whoever holds it", () => {
    const stack = createLayerStack();
    const lower = layerElement();
    const layer = layerElement();

    stack.add(lower);
    stack.add(layer, {});
    stack.add(layer, {});
    stack.remove(layer);

    expect(stack.isTop(lower)).toBe(true);
});

test("a layer held only by a Focus trap does not cover the layer it is inside", () => {
    const stack = createLayerStack();
    const trap = layerElement();
    const layer = layerElement(trap);
    const other = layerElement();

    stack.add(layer);
    stack.add(trap, trapOwner);
    expect(stack.isTop(layer)).toBe(true);
    expect(stack.isTop(trap)).toBe(true);

    // It covers a layer it is not inside, and once something else holds it.
    stack.remove(layer);
    stack.add(other);
    stack.remove(trap);
    stack.add(trap, trapOwner);
    expect(stack.isTop(other)).toBe(false);
    stack.add(layer);
    stack.add(trap, {});
    expect(stack.isTop(layer)).toBe(false);
});
