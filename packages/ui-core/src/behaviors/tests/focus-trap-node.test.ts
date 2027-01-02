import { expect, test } from "vitest";
import { focusTrap } from "../focus-trap.js";
import { createLayerStack } from "../layer-stack.js";

test("Focus trap returns modal attributes and no listeners on the server", () => {
    const stack = createLayerStack();
    const layer = {} as HTMLElement;
    const opener = {} as HTMLElement;

    const opened = focusTrap({ stack, layer, opener, open: true });
    expect(opened.attributes).toEqual({
        tabindex: "-1",
        "data-scroll-lock": "true",
    });
    expect(opened.attributes["aria-modal"]).toBeUndefined();

    const dialog = {
        localName: "dialog",
        getAttribute: () => null,
    } as unknown as HTMLElement;
    expect(
        focusTrap({ stack, layer: dialog, opener, open: true }).attributes[
            "aria-modal"
        ],
    ).toBe("true");

    for (const role of ["dialog", "alertdialog"]) {
        const named = {
            localName: "div",
            getAttribute: (name: string) => (name === "role" ? role : null),
        } as unknown as HTMLElement;

        expect(
            focusTrap({ stack, layer: named, opener, open: true }).attributes[
                "aria-modal"
            ],
        ).toBe("true");
    }
    expect(opened.listeners).toEqual({});
    expect(stack.isTop(layer)).toBe(false);

    const closed = focusTrap({ stack, layer, opener, open: false });
    expect(closed.attributes).toEqual({});
    expect(closed.listeners).toEqual({});
});

test("Focus trap on the server takes a layer that does not exist yet", () => {
    const stack = createLayerStack();
    const opener = {} as HTMLElement;

    for (const layer of [undefined, null]) {
        const bindings = focusTrap({
            stack,
            layer: layer as unknown as HTMLElement,
            opener,
            open: true,
        });

        expect(bindings.attributes).toEqual({
            tabindex: "-1",
            "data-scroll-lock": "true",
        });
        expect(bindings.listeners).toEqual({});
    }
});
