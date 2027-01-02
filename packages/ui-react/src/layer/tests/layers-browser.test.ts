import { afterEach, expect, test, vi } from "vitest";
import { focusedElement, listenOnPage } from "../layers.js";

afterEach(() => {
    document.body.replaceChildren();
});

test("a press on the opener and focus that moves to it are not passed on, and a key on it is", () => {
    const opener = document.createElement("button");
    const other = document.createElement("button");
    document.body.append(opener, other);
    const listener = vi.fn((event: Event) => event.type);
    const release = listenOnPage(
        {
            attributes: {},
            listeners: {
                pointerdown: listener,
                focusout: listener,
                keydown: listener,
            },
            stop: () => undefined,
        },
        () => opener,
    );
    /** Sends each event to `target`, with focus moving to it from the body. */
    const send = (target: HTMLElement): void => {
        target.dispatchEvent(
            new PointerEvent("pointerdown", { bubbles: true }),
        );
        document.body.dispatchEvent(
            new FocusEvent("focusout", {
                bubbles: true,
                relatedTarget: target,
            }),
        );
        target.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true }));
    };
    /** The types passed on since the last call. */
    const passed = (): string[] =>
        listener.mock.calls.splice(0).map(([event]) => event.type);

    send(opener);
    expect(passed()).toEqual(["keydown"]);
    send(other);
    expect(passed()).toEqual(["pointerdown", "focusout", "keydown"]);

    release();
    send(other);
    expect(passed()).toEqual([]);
});

test("a press on a label of the opener is not passed on, and one on the label of another control is", () => {
    document.body.innerHTML = `<label><b>Around</b><button id="opener"></button></label>
        <label for="opener"><i>Beside</i></label>
        <label><s>Other</s><input></label>`;
    /** Gives the element that fits a selector. */
    const one = (selector: string): Element =>
        document.querySelector(selector) as Element;
    const listener = vi.fn();
    const release = listenOnPage(
        {
            attributes: {},
            listeners: { pointerdown: listener },
            stop: () => undefined,
        },
        () => one("#opener"),
    );
    /** How many presses on what fits a selector were passed on. */
    const passed = (selector: string): number => {
        listener.mockClear();
        one(selector).dispatchEvent(
            new PointerEvent("pointerdown", { bubbles: true }),
        );

        return listener.mock.calls.length;
    };

    expect(["b", "[for=opener]", "i", "s"].map(passed)).toEqual([0, 0, 0, 1]);
    release();
});

test("a press is passed on without an opener, and beside one that takes no label", () => {
    const openers = [undefined, () => null, () => document.createElement("a")];
    const listener = vi.fn();
    const releases = openers.map((opener) =>
        listenOnPage(
            {
                attributes: {},
                listeners: { pointerdown: listener },
                stop: () => undefined,
            },
            opener,
        ),
    );
    document.body.dispatchEvent(
        new PointerEvent("pointerdown", { bubbles: true }),
    );
    for (const release of releases) release();

    expect(listener).toHaveBeenCalledTimes(3);
});

test("an event of a type that is not heard is not passed on", () => {
    const listener = vi.fn((event: Event) => event.type);
    const release = listenOnPage(
        {
            attributes: {},
            listeners: { pointerdown: listener, keydown: listener },
            stop: () => undefined,
        },
        undefined,
        (type) => type === "keydown",
    );
    document.body.dispatchEvent(
        new PointerEvent("pointerdown", { bubbles: true }),
    );
    document.body.dispatchEvent(
        new KeyboardEvent("keydown", { bubbles: true }),
    );
    release();

    expect(listener.mock.results.map(({ value }) => value)).toEqual([
        "keydown",
    ]);
});

test("a press on an opener inside a shadow root is passed on", () => {
    const host = document.createElement("div");
    document.body.append(host);
    const opener = document.createElement("button");
    host.attachShadow({ mode: "open" }).append(opener);
    const listener = vi.fn();
    const release = listenOnPage(
        {
            attributes: {},
            listeners: { pointerdown: listener },
            stop: () => undefined,
        },
        () => opener,
    );

    opener.dispatchEvent(
        new PointerEvent("pointerdown", { bubbles: true, composed: true }),
    );
    release();

    expect(listener).toHaveBeenCalledTimes(1);
});

test("focusedElement gives the focused HTML element, and the body for an SVG one", () => {
    document.body.innerHTML = `<button></button><svg tabindex="0"></svg>`;
    const [button, svg] = document.body.children as unknown as HTMLElement[];

    button?.focus();
    expect(focusedElement()).toBe(button);

    svg?.focus();
    expect(document.activeElement).toBe(svg);
    expect(focusedElement()).toBe(document.body);
});

test("focusedElement gives the host for focus inside a shadow root", () => {
    const host = document.createElement("div");
    document.body.append(host);
    const inside = document.createElement("button");
    host.attachShadow({ mode: "open" }).append(inside);

    inside.focus();

    expect(focusedElement()).toBe(host);
});
