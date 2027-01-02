import { createElement, lazy, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { fromServer } from "../from-server.js";
import { Part } from "../part.js";
import { Slot } from "../slot.js";

/** What React gives the browser in place of a value a Server Component sent. */
function sent<ValueType>(value: ValueType): ValueType {
    return {
        $$typeof: Symbol.for("react.lazy"),
        _payload: Promise.resolve(value),
        _init: () => value,
    } as ValueType;
}

test("it reads an element and a type that a Server Component sent, at any depth", () => {
    const element = createElement("a", { href: "/go" }, "Go");

    expect(fromServer(sent(element))).toBe(element);
    expect(fromServer(sent(sent(Slot)))).toBe(Slot);
});

test("it leaves every other value alone, and does not load a lazy Component", () => {
    let loads = 0;
    const Later = lazy(() => {
        loads += 1;

        return Promise.resolve({ default: () => null });
    });

    for (const value of ["a", undefined, null, 1, Slot, {}, Later]) {
        expect(fromServer(value)).toBe(value);
    }
    expect(loads).toBe(0);
});

test("it suspends while the value has not arrived", () => {
    const arriving = Promise.resolve();
    const value = {
        $$typeof: Symbol.for("react.lazy"),
        _payload: arriving,
        _init() {
            // React waits for the promise that a render throws.
            throw arriving;
        },
    };
    let thrown: unknown;
    try {
        fromServer(value);
    } catch (error) {
        thrown = error;
    }

    expect(thrown).toBe(arriving);
});

test("a Slot and a Part draw a child that a Server Component sent", () => {
    const child: ReactNode = sent(
        createElement("a", { href: "/go", className: "own" }, "Go"),
    );

    expect(
        renderToStaticMarkup(createElement(Slot, { className: "more" }, child)),
    ).toBe('<a href="/go" class="more own">Go</a>');
    expect(
        renderToStaticMarkup(
            createElement(
                Part,
                {
                    element: "button",
                    bindings: {
                        attributes: {},
                        listeners: {},
                        stop: () => undefined,
                    },
                    className: "more",
                    asChild: true,
                },
                child,
            ),
        ),
    ).toBe('<a href="/go" class="more own">Go</a>');
});
