import { expect, test } from "vitest";
import { defineBehavior } from "../define-behavior.js";

test("the binding keeps the stop that connect gives", () => {
    let stopped = 0;
    const behavior = defineBehavior((input: { readonly label: string }) => {
        return {
            attributes: { "aria-label": input.label },
            listeners: {},
            stop(): void {
                stopped += 1;
            },
        };
    });

    const bindings = behavior({ label: "Save" });
    bindings.stop();

    expect(stopped).toBe(1);
    expect(bindings.attributes).toEqual({ "aria-label": "Save" });
});

test("a binding without a stop gets one that does nothing", () => {
    const behavior = defineBehavior(() => {
        return { attributes: {}, listeners: {} };
    });

    expect(behavior({}).stop()).toBeUndefined();
});
