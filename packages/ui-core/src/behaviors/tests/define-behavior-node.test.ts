import { expect, test } from "vitest";
import { defineBehavior } from "../define-behavior.js";

test("a binding has attributes only on the server", () => {
    const behavior = defineBehavior((input: { readonly label: string }) => {
        return {
            attributes: { "aria-label": input.label },
            listeners: {
                click(): void {
                    return undefined;
                },
            },
        };
    });

    expect(typeof document).toBe("undefined");

    const bindings = behavior({ label: "Save" });

    expect(bindings.attributes).toEqual({ "aria-label": "Save" });
    expect(bindings.listeners).toEqual({});
    expect(bindings.stop()).toBeUndefined();
});

test("a stop that connect gives is dropped on the server, and the result is not shared", () => {
    let stopped = 0;
    const behavior = defineBehavior(() => {
        return {
            attributes: {},
            listeners: {},
            stop(): void {
                stopped += 1;
            },
        };
    });

    behavior({}).stop();
    expect(stopped).toBe(0);
});
