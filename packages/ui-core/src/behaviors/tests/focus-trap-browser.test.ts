import { expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import type { PartBindingsType } from "../define-behavior.js";
import { focusTrap } from "../focus-trap.js";
import { findTabStops } from "../focusable.js";
import { createLayerStack } from "../layer-stack.js";
import type { LayerStackType } from "../layer-stack.js";
import {
    appendElement,
    listen,
    listenForTest,
    tab,
    waitForPendingWork,
} from "./binding-helpers.js";

test("Tab wraps inside the top layer and skips what cannot be tabbed to", () => {
    const stack = createLayerStack();
    const page = document.createElement("p");
    const layer = document.createElement("div");
    const skippedAnchor = document.createElement("a");
    const link = document.createElement("a");
    link.href = "#one";
    const disabled = document.createElement("button");
    disabled.disabled = true;
    const button = document.createElement("button");
    button.textContent = "Ok";
    const hiddenInput = document.createElement("input");
    hiddenInput.type = "hidden";
    const field = document.createElement("input");
    const select = document.createElement("select");
    const textarea = document.createElement("textarea");
    const skipped = document.createElement("span");
    skipped.tabIndex = -1;
    const extra = document.createElement("span");
    extra.tabIndex = 0;
    const hiddenWrap = document.createElement("div");
    hiddenWrap.hidden = true;
    hiddenWrap.append(document.createElement("button"));
    const plain = document.createElement("div");
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");

    layer.append(
        skippedAnchor,
        link,
        disabled,
        button,
        hiddenInput,
        field,
        select,
        textarea,
        skipped,
        extra,
        hiddenWrap,
        plain,
        svg,
    );

    const opener = document.createElement("button");
    document.body.append(page, opener, layer);
    const bindings = focusTrap({ stack, layer, opener, open: true });
    const stop = listen(bindings);

    try {
        const order = [link, button, field, select, textarea, extra];
        expect(document.activeElement).toBe(link);
        expect(layer.getAttribute("data-scroll-lock")).toBe("true");
        expect(document.body.style.overflow).toBe("");
        expect(page.hasAttribute("inert")).toBe(true);
        expect(opener.hasAttribute("inert")).toBe(true);

        for (const element of order.slice(1)) {
            tab();
            expect(document.activeElement).toBe(element);
        }
        tab();
        expect(document.activeElement).toBe(link);
        tab(true);
        expect(document.activeElement).toBe(extra);
        button.focus();
        tab(true);
        expect(document.activeElement).toBe(link);

        layer.focus();
        tab();
        expect(document.activeElement).toBe(link);
        layer.focus();
        tab(true);
        expect(document.activeElement).toBe(extra);

        extra.focus();
        tab();
        expect(document.activeElement).toBe(link);

        document.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" }));
        document.dispatchEvent(new Event("keydown"));
        expect(document.activeElement).toBe(link);
    } finally {
        stop();
        focusTrap({ stack, layer, opener, open: false });
        page.remove();
        opener.remove();
        layer.remove();
    }
});

test("a chosen element is focused, including after the opener moved", () => {
    const stack = createLayerStack();
    const layer = document.createElement("div");
    const first = document.createElement("button");
    const chosen = document.createElement("button");
    const outside = document.createElement("button");
    layer.append(first, chosen);
    const opener = document.createElement("button");
    const pocket = document.createElement("div");
    document.body.append(opener, layer, outside);

    const bindings = focusTrap({
        stack,
        layer,
        opener,
        open: true,
        initial: chosen,
    });

    const stop = listen(bindings);

    try {
        expect(document.activeElement).toBe(chosen);
        first.focus();

        focusTrap({
            stack,
            layer,
            opener,
            open: true,
            initial: chosen,
        });

        expect(document.activeElement).toBe(first);

        pocket.append(opener);
        document.body.append(pocket);
        const closed = focusTrap({ stack, layer, opener, open: false });
        expect(document.activeElement).toBe(opener);
        expect(closed.attributes).toEqual({});
        expect(layer.hasAttribute("aria-modal")).toBe(false);
        expect(layer.hasAttribute("data-scroll-lock")).toBe(false);
        expect(outside.hasAttribute("inert")).toBe(false);
    } finally {
        stop();
        opener.remove();
        layer.remove();
        outside.remove();
        pocket.remove();
    }
});

test("an initial element outside the layer is ignored", () => {
    const stack = createLayerStack();
    const layer = document.createElement("div");
    const first = document.createElement("button");
    const outside = document.createElement("button");
    layer.append(first);
    const opener = document.createElement("button");
    document.body.append(opener, layer, outside);

    const stop = listen(
        focusTrap({
            stack,
            layer,
            opener,
            open: true,
            initial: outside,
        }),
    );

    try {
        expect(document.activeElement).toBe(first);
    } finally {
        stop();
        focusTrap({ stack, layer, opener, open: false });
        opener.remove();
        layer.remove();
        outside.remove();
    }
});

test("an initial element around the layer is ignored", () => {
    const opener = appendElement("button");
    const around = appendElement("div");
    around.tabIndex = -1;
    const layer = appendElement("div", around, "<button>x</button>");
    const stop = listen(
        focusTrap({
            stack: createLayerStack(),
            layer,
            opener,
            open: true,
            initial: around,
        }),
    );

    expect(document.activeElement).toBe(layer.firstElementChild);
    stop();
});

test("an empty layer keeps focus on itself", () => {
    const stack = createLayerStack();
    const layer = document.createElement("div");
    const opener = document.createElement("button");
    document.body.append(opener, layer);
    const stop = listen(focusTrap({ stack, layer, opener, open: true }));

    try {
        expect(document.activeElement).toBe(layer);
        tab();
        expect(document.activeElement).toBe(layer);
        tab(true);
        expect(document.activeElement).toBe(layer);
    } finally {
        stop();
        focusTrap({ stack, layer, opener, open: false });
        opener.remove();
        layer.remove();
    }
});

test("nested layers trap the top one, and inert restores one layer at a time", () => {
    const stack = createLayerStack();
    const page = document.createElement("p");
    page.setAttribute("inert", "");
    const side = document.createElement("p");
    const outer = document.createElement("div");
    const outerButton = document.createElement("button");
    const inner = document.createElement("div");
    const innerButton = document.createElement("button");
    outer.append(outerButton, inner);
    inner.append(innerButton);
    const opener = document.createElement("button");
    document.body.append(page, side, outer, opener);

    const outerBindings = focusTrap({
        stack,
        layer: outer,
        opener,
        open: true,
    });
    const stopOuter = listen(outerBindings);
    const innerBindings = focusTrap({
        stack,
        layer: inner,
        opener: outerButton,
        open: true,
    });
    const stopInner = listen(innerBindings);
    try {
        expect(document.activeElement).toBe(innerButton);
        expect(side.hasAttribute("inert")).toBe(true);
        expect(outerButton.hasAttribute("inert")).toBe(true);
        expect(page.hasAttribute("inert")).toBe(true);

        tab();
        expect(document.activeElement).toBe(innerButton);

        focusTrap({ stack, layer: inner, opener: outerButton, open: false });
        expect(document.activeElement).toBe(outerButton);
        expect(outerButton.hasAttribute("inert")).toBe(false);
        expect(side.hasAttribute("inert")).toBe(true);
        expect(page.hasAttribute("inert")).toBe(true);
        expect(stack.isTop(outer)).toBe(true);

        tab();
        expect(document.activeElement).toBe(innerButton);
        tab();
        expect(document.activeElement).toBe(outerButton);
    } finally {
        stopInner();
        stopOuter();
        focusTrap({ stack, layer: outer, opener, open: false });
        expect(page.hasAttribute("inert")).toBe(true);
        expect(side.hasAttribute("inert")).toBe(false);
        page.remove();
        side.remove();
        outer.remove();
        opener.remove();
    }
});

test("a disconnected opener is not focused on close", () => {
    const stack = createLayerStack();
    const layer = document.createElement("div");
    const opener = document.createElement("button");
    document.body.append(layer);
    const stop = listen(focusTrap({ stack, layer, opener, open: true }));

    try {
        expect(document.activeElement).toBe(layer);
        focusTrap({ stack, layer, opener, open: false });
        expect(document.activeElement).not.toBe(opener);
    } finally {
        stop();
        layer.remove();
    }
});

test("a second close is a no-op", () => {
    const stack = createLayerStack();
    const layer = document.createElement("div");
    const opener = document.createElement("button");
    document.body.append(layer, opener);

    try {
        focusTrap({ stack, layer, opener, open: true });
        focusTrap({ stack, layer, opener, open: false });
        focusTrap({ stack, layer, opener, open: false });
        expect(layer.hasAttribute("aria-modal")).toBe(false);
    } finally {
        layer.remove();
        opener.remove();
    }
});

test("a layer that is not in the page is not given siblings to mark", () => {
    const stack = createLayerStack();
    const layer = document.createElement("div");
    const opener = document.createElement("button");
    const bindings = focusTrap({ stack, layer, opener, open: true });
    expect(bindings.attributes["aria-modal"]).toBeUndefined();
    const dialog = document.createElement("dialog");
    expect(
        focusTrap({
            stack,
            layer: dialog,
            opener,
            open: true,
        }).attributes["aria-modal"],
    ).toBe("true");
    focusTrap({ stack, layer: dialog, opener, open: false });
    // A layer that is not in the page is never the top one.
    expect(stack.isTop(layer)).toBe(false);
    document.body.append(layer);
    expect(stack.isTop(layer)).toBe(true);
    focusTrap({ stack, layer, opener, open: false });
    expect(stack.isTop(layer)).toBe(false);
    layer.remove();
});

test("closing a layer that was never trapped does nothing", () => {
    const stack = createLayerStack();
    const layer = document.createElement("div");
    const opener = document.createElement("button");
    const closed = focusTrap({ stack, layer, opener, open: false });
    expect(closed.listeners).toEqual({});
    expect(stack.isTop(layer)).toBe(false);
});

/** Waits for the next animation frame. */
function frame(): Promise<void> {
    return new Promise((resolve) => {
        requestAnimationFrame(() => resolve());
    });
}

/** A page element, a layer and an opener on the body, and a stack. */
function setup(): {
    readonly stack: ReturnType<typeof createLayerStack>;
    readonly layer: HTMLElement;
    readonly opener: HTMLButtonElement;
    readonly page: HTMLElement;
} {
    const stack = createLayerStack();
    const page = document.createElement("main");
    const layer = document.createElement("div");
    const opener = document.createElement("button");
    document.body.append(page, layer, opener);

    return { stack, layer, opener, page };
}

test("a layer that starts closed does not move focus to its opener", () => {
    const { stack, layer, opener } = setup();
    const other = document.createElement("input");
    document.body.append(other);
    other.focus();

    try {
        focusTrap({ stack, layer, opener, open: false });
        expect(document.activeElement).toBe(other);
    } finally {
        layer.remove();
        opener.remove();
        other.remove();
    }
});

test("stop lifts the inert marks, leaves the stack and returns focus", () => {
    const { stack, layer, opener, page } = setup();
    const button = document.createElement("button");
    layer.append(button);

    try {
        const bindings = focusTrap({ stack, layer, opener, open: true });
        expect(page.hasAttribute("inert")).toBe(true);
        expect(stack.isTop(layer)).toBe(true);
        expect(document.activeElement).toBe(button);

        bindings.stop();
        expect(page.hasAttribute("inert")).toBe(false);
        expect(opener.hasAttribute("inert")).toBe(false);
        expect(stack.isTop(layer)).toBe(false);
        expect(layer.hasAttribute("aria-modal")).toBe(false);
        expect(layer.hasAttribute("data-scroll-lock")).toBe(false);
        expect(document.activeElement).toBe(opener);

        opener.blur();
        bindings.stop();
        expect(document.activeElement).not.toBe(opener);
    } finally {
        layer.remove();
        opener.remove();
        page.remove();
    }
});

test("stopping an old binding after a new one took over leaves the layer open", () => {
    const { stack, layer, opener, page } = setup();
    layer.append(document.createElement("button"));

    try {
        const old = focusTrap({ stack, layer, opener, open: true });
        const current = focusTrap({ stack, layer, opener, open: true });
        old.stop();
        expect(page.hasAttribute("inert")).toBe(true);
        expect(stack.isTop(layer)).toBe(true);

        current.stop();
        expect(page.hasAttribute("inert")).toBe(false);
        expect(stack.isTop(layer)).toBe(false);
    } finally {
        layer.remove();
        opener.remove();
        page.remove();
    }
});

test("an element added to the page while the layer is open is made inert too", async () => {
    const { stack, layer, opener, page } = setup();
    layer.append(document.createElement("button"));
    const bindings = focusTrap({ stack, layer, opener, open: true });
    const late = document.createElement("aside");
    const text = document.createTextNode("note");

    try {
        document.body.append(late, text);
        await frame();
        expect(late.hasAttribute("inert")).toBe(true);

        const alreadyInert = document.createElement("aside");
        alreadyInert.setAttribute("inert", "");
        document.body.append(alreadyInert);
        await frame();

        bindings.stop();
        expect(late.hasAttribute("inert")).toBe(false);
        expect(alreadyInert.hasAttribute("inert")).toBe(true);

        const after = document.createElement("aside");
        document.body.append(after);
        await frame();
        expect(after.hasAttribute("inert")).toBe(false);
        after.remove();
        alreadyInert.remove();
    } finally {
        late.remove();
        text.remove();
        layer.remove();
        opener.remove();
        page.remove();
    }
});

test("a layer added later inside the page stays live, and keeps what holds it live", async () => {
    const { stack, layer, opener, page } = setup();
    layer.append(document.createElement("button"));
    const first = focusTrap({ stack, layer, opener, open: true });
    const portal = document.createElement("div");
    const nested = document.createElement("div");
    const nestedButton = document.createElement("button");
    nested.append(nestedButton);
    portal.append(nested);
    const nestedOpener = document.createElement("button");

    try {
        // The layer is already inside the node when the node arrives.
        document.body.append(portal);
        const second = focusTrap({
            stack,
            layer: nested,
            opener: nestedOpener,
            open: true,
        });
        await frame();
        expect(portal.hasAttribute("inert")).toBe(false);
        expect(layer.hasAttribute("inert")).toBe(true);

        // The layer binds only after the observer has marked its holder.
        const slow = document.createElement("div");
        const slowLayer = document.createElement("div");
        const slowButton = document.createElement("button");
        slowLayer.append(slowButton);
        slow.append(slowLayer);
        document.body.append(slow);
        await frame();
        expect(slow.hasAttribute("inert")).toBe(true);

        const third = focusTrap({
            stack,
            layer: slowLayer,
            opener: nestedOpener,
            open: true,
        });
        expect(slow.hasAttribute("inert")).toBe(false);
        expect(document.activeElement).toBe(slowButton);

        third.stop();
        second.stop();
        first.stop();
        slow.remove();
        expect(page.hasAttribute("inert")).toBe(false);
    } finally {
        portal.remove();
        layer.remove();
        opener.remove();
        page.remove();
    }
});

test("what cannot be reached with Tab is skipped, and what can is found", () => {
    const { stack, layer, opener } = setup();
    /** Appends markup to the layer. */
    const make = (html: string): void => {
        layer.insertAdjacentHTML("beforeend", html);
    };
    make('<button id="hidden-by-display" style="display:none">x</button>');
    make('<button id="hidden-by-visibility" style="visibility:hidden">x</button>');
    make('<div hidden><button id="in-hidden">x</button></div>');
    make('<div inert><button id="in-inert">x</button></div>');
    make('<fieldset disabled><legend>L</legend><input id="in-fieldset"></fieldset>');
    make('<span id="editable-off" contenteditable="false">x</span>');
    make('<span id="negative" tabindex="-1">x</span>');
    make('<details><summary id="summary">S</summary>text</details>');
    make('<div id="editable" contenteditable="true">x</div>');
    make('<video id="video" controls></video>');
    make('<iframe id="frame"></iframe>');
    make('<button id="after">x</button>');
    make('<span id="positive-two" tabindex="2">x</span>');
    make('<span id="positive-one" tabindex="1">x</span>');
    make('<a id="no-href">x</a>');

    try {
        const bindings = focusTrap({ stack, layer, opener, open: true });
        const listener = listen(bindings);
        const order: string[] = [];

        expect(document.activeElement?.id).toBe("positive-one");
        for (let index = 0; index < 8; index += 1) {
            const id = document.activeElement?.id ?? "";
            order.push(id);
            tab();
            // Tab in a player is left to the browser.
            if (id === "video") document.getElementById("frame")?.focus();
        }

        expect(order).toEqual([
            "positive-one",
            "positive-two",
            "summary",
            "editable",
            "video",
            "frame",
            "after",
            "positive-one",
        ]);
        listener();
        bindings.stop();
    } finally {
        layer.remove();
        opener.remove();
    }
});

test("a browser without checkVisibility falls back on the layout boxes", () => {
    const { stack, layer, opener } = setup();
    layer.innerHTML = '<button id="gone" style="display:none">x</button><button id="shown">x</button>';
    const descriptor = Object.getOwnPropertyDescriptor(
        Element.prototype,
        "checkVisibility",
    );
    Object.defineProperty(Element.prototype, "checkVisibility", {
        value: undefined,
        configurable: true,
    });

    try {
        const bindings = focusTrap({ stack, layer, opener, open: true });
        expect(document.activeElement?.id).toBe("shown");
        bindings.stop();
    } finally {
        if (descriptor !== undefined) {
            Object.defineProperty(
                Element.prototype,
                "checkVisibility",
                descriptor,
            );
        }
        layer.remove();
        opener.remove();
    }
});

test("Tab moves through open shadow roots, and focus inside one counts as in the layer", () => {
    const { stack, layer, opener } = setup();
    const first = document.createElement("button");
    const host = document.createElement("div");
    const root = host.attachShadow({ mode: "open" });
    const inside = document.createElement("button");
    const nestedHost = document.createElement("div");
    const nestedRoot = nestedHost.attachShadow({ mode: "open" });
    const deep = document.createElement("button");
    nestedRoot.append(deep);
    root.append(inside, nestedHost);
    const last = document.createElement("button");
    layer.append(first, host, last);

    try {
        const bindings = focusTrap({
            stack,
            layer,
            opener,
            open: true,
            initial: deep,
        });
        const listener = listen(bindings);
        expect(deepActive()).toBe(deep);

        tab();
        expect(deepActive()).toBe(last);
        tab();
        expect(deepActive()).toBe(first);
        tab();
        expect(deepActive()).toBe(inside);
        tab();
        expect(deepActive()).toBe(deep);
        tab(true);
        expect(deepActive()).toBe(inside);
        listener();
        bindings.stop();
    } finally {
        layer.remove();
        opener.remove();
    }
});

/** The focused element, followed into open shadow roots. */
function deepActive(): Element | null {
    let active = document.activeElement;
    while (active?.shadowRoot?.activeElement) {
        active = active.shadowRoot.activeElement;
    }

    return active;
}

test("siblings are made inert across shadow roots, up to the page", () => {
    const stack = createLayerStack();
    const host = document.createElement("section");
    const root = host.attachShadow({ mode: "open" });
    const beside = document.createElement("p");
    const layer = document.createElement("div");
    const button = document.createElement("button");
    layer.append(button);
    root.append(beside, layer);
    const hostSibling = document.createElement("p");
    const opener = document.createElement("button");
    document.body.append(host, hostSibling, opener);

    try {
        const bindings = focusTrap({ stack, layer, opener, open: true });
        expect(beside.hasAttribute("inert")).toBe(true);
        expect(hostSibling.hasAttribute("inert")).toBe(true);
        expect(host.hasAttribute("inert")).toBe(false);
        expect(deepActive()).toBe(button);

        bindings.stop();
        expect(beside.hasAttribute("inert")).toBe(false);
        expect(hostSibling.hasAttribute("inert")).toBe(false);
    } finally {
        host.remove();
        hostSibling.remove();
        opener.remove();
    }
});

test("the page stays inert while an inner trap is open, when the outer one stops first", () => {
    const stack = createLayerStack();
    const page = document.createElement("p");
    const outer = document.createElement("div");
    const inner = document.createElement("div");
    const innerButton = document.createElement("button");
    const opener = document.createElement("button");
    inner.append(innerButton);
    outer.append(inner);
    document.body.append(page, outer, opener);

    const outerBindings = focusTrap({
        stack,
        layer: outer,
        opener,
        open: true,
    });
    const innerBindings = focusTrap({
        stack,
        layer: inner,
        opener,
        open: true,
    });

    try {
        expect(page.hasAttribute("inert")).toBe(true);

        outerBindings.stop();
        expect(page.hasAttribute("inert")).toBe(true);

        innerBindings.stop();
        expect(page.hasAttribute("inert")).toBe(false);
    } finally {
        outerBindings.stop();
        innerBindings.stop();
        page.remove();
        outer.remove();
        opener.remove();
    }
});

test("closing puts back only what the trap changed on the layer", () => {
    const stack = createLayerStack();
    const layer = document.createElement("div");
    layer.setAttribute("tabindex", "0");
    layer.setAttribute("aria-modal", "false");
    layer.setAttribute("data-scroll-lock", "keep");
    layer.setAttribute("data-mine", "yes");
    const plain = document.createElement("div");
    plain.setAttribute("data-scroll-lock", "mine");
    const opener = document.createElement("button");
    document.body.append(layer, plain, opener);

    try {
        const bindings = focusTrap({ stack, layer, opener, open: true });
        expect(layer.getAttribute("tabindex")).toBe("-1");
        bindings.stop();

        expect(layer.getAttribute("tabindex")).toBe("0");
        expect(layer.getAttribute("aria-modal")).toBe("false");
        expect(layer.getAttribute("data-scroll-lock")).toBe("keep");
        expect(layer.getAttribute("data-mine")).toBe("yes");

        const again = focusTrap({ stack, layer, opener, open: true });
        const second = focusTrap({ stack, layer, opener, open: true });
        again.stop();
        second.stop();
        expect(layer.getAttribute("tabindex")).toBe("0");

        focusTrap({ stack, layer: plain, opener, open: false });
        expect(plain.getAttribute("data-scroll-lock")).toBe("mine");

        // What the layer did not have is taken off again.
        for (const role of ["dialog", "alertdialog"]) {
            const dialog = appendElement("div");
            dialog.setAttribute("role", role);
            const trap = focusTrap({
                stack,
                layer: dialog,
                opener,
                open: true,
            });
            expect(dialog.getAttribute("aria-modal")).toBe("true");
            trap.stop();
            expect(dialog.getAttributeNames()).toEqual(["role"]);
        }
    } finally {
        layer.remove();
        plain.remove();
        opener.remove();
    }
});

test("a page element that moves inside the page stays marked once", async () => {
    const stack = createLayerStack();
    const side = document.createElement("p");
    const layer = document.createElement("div");
    const opener = document.createElement("button");
    document.body.append(side, layer, opener);

    try {
        const bindings = focusTrap({ stack, layer, opener, open: true });
        expect(side.hasAttribute("inert")).toBe(true);

        document.body.append(side);
        await Promise.resolve();
        expect(side.hasAttribute("inert")).toBe(true);

        bindings.stop();
        expect(side.hasAttribute("inert")).toBe(false);
    } finally {
        side.remove();
        layer.remove();
        opener.remove();
    }
});

test("a layer that is itself a shadow host gets initial focus inside, and Tab wraps there", () => {
    const opener = document.createElement("button");
    const host = document.createElement("div");
    const root = host.attachShadow({ mode: "open" });
    root.innerHTML = '<button id="one">1</button><button id="two">2</button>';
    document.body.append(opener, host);
    opener.focus();

    const bindings = focusTrap({
        stack: createLayerStack(),
        layer: host,
        opener,
        open: true,
    });
    const stop = listen(bindings);

    try {
        expect(root.activeElement?.id).toBe("one");
        tab();
        expect(root.activeElement?.id).toBe("two");
        tab();
        expect(root.activeElement?.id).toBe("one");
        tab(true);
        expect(root.activeElement?.id).toBe("two");
    } finally {
        stop();
        bindings.stop?.();
        opener.remove();
        host.remove();
    }
});

test("Tab lands on the checked radio of a group and skips the other radios", () => {
    const opener = document.createElement("button");
    const layer = document.createElement("div");
    layer.innerHTML =
        '<button id="before">b</button>' +
        '<input type="radio" name="g" id="r1">' +
        '<input type="radio" name="g" id="r2" checked>' +
        '<input type="radio" name="g" id="r3">' +
        '<button id="after">a</button>';
    document.body.append(opener, layer);
    const bindings = focusTrap({
        stack: createLayerStack(),
        layer,
        opener,
        open: true,
    });
    const stop = listen(bindings);

    try {
        (layer.querySelector("#before") as HTMLElement).focus();
        tab();
        expect(document.activeElement?.id).toBe("r2");
        tab();
        expect(document.activeElement?.id).toBe("after");
        tab(true);
        expect(document.activeElement?.id).toBe("r2");
    } finally {
        stop();
        bindings.stop?.();
        opener.remove();
        layer.remove();
    }
});

/** Page content that layer A marks inert, with portals for nested layers. */
function portals(count: number): {
    readonly stack: ReturnType<typeof createLayerStack>;
    readonly layerA: HTMLElement;
    readonly openerA: HTMLElement;
    readonly containers: HTMLElement[];
    readonly extras: HTMLElement[];
    readonly done: () => void;
} {
    const stack = createLayerStack();
    const main = document.createElement("div");
    main.innerHTML = "<button>m</button>";
    const portalA = document.createElement("div");
    const layerA = document.createElement("div");
    layerA.innerHTML = "<button>a</button>";
    portalA.append(layerA);
    const containers: HTMLElement[] = [];
    const extras: HTMLElement[] = [];
    for (let at = 0; at < count; at += 1) {
        const container = document.createElement("div");
        const extra = document.createElement("button");
        container.append(extra);
        containers.push(container);
        extras.push(extra);
    }
    document.body.append(main, portalA, ...containers);

    return {
        stack,
        layerA,
        openerA: main.querySelector("button")!,
        containers,
        extras,
        done() {
            main.remove();
            portalA.remove();
            for (const container of containers) container.remove();
        },
    };
}

/** Traps a new layer with one button inside the container. */
function openIn(
    stack: ReturnType<typeof createLayerStack>,
    container: HTMLElement,
    opener: HTMLElement,
): { readonly stop: () => void } {
    const layer = document.createElement("div");
    layer.innerHTML = "<button>b</button>";
    container.append(layer);

    return focusTrap({ stack, layer, opener, open: true }) as {
        readonly stop: () => void;
    };
}

test("a page element made live by a nested portal layer is inert again when that layer closes", () => {
    const { stack, layerA, openerA, containers, extras, done } = portals(1);
    const a = focusTrap({ stack, layer: layerA, opener: openerA, open: true });

    try {
        expect(containers[0]!.hasAttribute("inert")).toBe(true);

        const b = openIn(
            stack,
            containers[0]!,
            layerA.querySelector("button")!,
        );
        expect(containers[0]!.closest("[inert]")).toBeNull();

        b.stop();
        expect(extras[0]!.closest("[inert]")).not.toBeNull();

        a.stop?.();
        expect(containers[0]!.closest("[inert]")).toBeNull();
    } finally {
        done();
    }
});

test("closing the outer layer before the nested one leaves the page live, with nothing put back", () => {
    const { stack, layerA, openerA, containers, extras, done } = portals(1);
    const a = focusTrap({ stack, layer: layerA, opener: openerA, open: true });

    try {
        const b = openIn(
            stack,
            containers[0]!,
            layerA.querySelector("button")!,
        );

        a.stop?.();
        b.stop();
        expect(extras[0]!.closest("[inert]")).toBeNull();
        expect(containers[0]!.hasAttribute("inert")).toBe(false);
    } finally {
        done();
    }
});

test("three layers: each page element lifted by a nested layer goes back, in either closing order", () => {
    for (const order of [
        [1, 2],
        [2, 1],
    ] as const) {
        const { stack, layerA, openerA, containers, extras, done } = portals(2);
        const a = focusTrap({
            stack,
            layer: layerA,
            opener: openerA,
            open: true,
        });

        try {
            const opener = layerA.querySelector("button")!;
            const layers = [
                openIn(stack, containers[0]!, opener),
                openIn(stack, containers[1]!, opener),
            ];

            for (const which of order) {
                layers[which - 1]!.stop();
                expect(extras[which - 1]!.closest("[inert]")).not.toBeNull();
            }

            a.stop?.();
            expect(extras[0]!.closest("[inert]")).toBeNull();
            expect(extras[1]!.closest("[inert]")).toBeNull();
        } finally {
            done();
        }
    }
});

/** Every order of the items. */
function permutations<T>(items: readonly T[]): T[][] {
    if (items.length <= 1) return [[...items]];

    return items.flatMap((item, index) =>
        permutations([...items.slice(0, index), ...items.slice(index + 1)]).map(
            (rest) => [item, ...rest],
        ),
    );
}

const arrangements = {
    nested: `<button id="opener">o</button>
        <main id="main"><p id="p">p</p>
            <div id="B"><button>b</button><section id="S">s</section><div id="C"><button>c</button></div></div>
        </main>
        <div id="A"><button>a</button></div>
        <aside id="aside" inert="until-found"><b>x</b></aside>
        <div id="pageSet" inert><i>y</i></div>`,
    portals: `<button id="opener">o</button>
        <main id="main"><p id="p">p</p></main>
        <div id="A"><button>a</button></div>
        <div id="B"><button>b</button></div>
        <div id="C"><button>c</button></div>
        <aside id="aside" inert="until-found"><b>x</b></aside>`,
} as const;

for (const [name, markup] of Object.entries(arrangements)) {
    for (const openOrder of permutations([0, 1, 2])) {
        for (const closeOrder of permutations([0, 1, 2])) {
            test(`layers ${name}: open ${openOrder.join("")} close ${closeOrder.join("")} keeps exactly the top layer live`, () => {
                const fixture = document.createElement("div");
                fixture.innerHTML = markup;
                document.body.append(fixture);
                const layers = ["A", "B", "C"].map((id) =>
                    fixture.querySelector<HTMLElement>(`#${id}`)!,
                );
                const opener = fixture.querySelector<HTMLElement>("#opener")!;
                const stack = createLayerStack();
                const traps: PartBindingsType[] = [];
                const open: number[] = [];
                // Independent model of the stack order: a layer goes on top,
                // unless it contains a stacked layer.
                const order: number[] = [];
                const pageSet = [
                    ...fixture.querySelectorAll<HTMLElement>("[inert]"),
                ].map((element) => [element, element.getAttribute("inert")]);

                /**
                 * Asserts the marks: only the top open layer is live, and with none open
                 * only the page's own `inert` elements stay.
                 */
                const check = (label: string): void => {
                    if (open.length === 0) {
                        const left = [...fixture.querySelectorAll("[inert]")];
                        expect(left, `${label}: marks left`).toEqual(
                            pageSet.map(([element]) => element),
                        );
                        for (const [element, value] of pageSet) {
                            expect(
                                (element as Element).getAttribute("inert"),
                                `${label}: page-set value`,
                            ).toBe(value);
                        }

                        return;
                    }

                    const topIndex = [...order]
                        .reverse()
                        .find((index) => open.includes(index))!;
                    const top = layers[topIndex]!;
                    const live = new Set<Element>();
                    for (
                        let element: Element | null = top;
                        element !== null && element !== document.body;
                        element = element.parentElement
                    ) {
                        live.add(element);
                    }
                    for (const element of fixture.querySelectorAll("*")) {
                        const inTop = top.contains(element);
                        const expected = !live.has(element) && !inTop;
                        if (pageSet.some(([own]) => own === element)) continue;
                        expect(
                            element.closest("[inert]") !== null,
                            `${label}: <${element.localName} id=${element.id}> inert`,
                        ).toBe(expected);
                    }
                    for (const [element, value] of pageSet) {
                        expect(
                            (element as Element).getAttribute("inert"),
                            `${label}: page-set value`,
                        ).toBe(value);
                    }
                };

                for (const index of openOrder) {
                    traps[index] = focusTrap({
                        stack,
                        layer: layers[index]!,
                        opener,
                        open: true,
                    });
                    const inner = order.findIndex((other) =>
                        layers[index]!.contains(layers[other]!),
                    );
                    order.splice(inner === -1 ? order.length : inner, 0, index);
                    open.push(index);
                    check(`opened ${"ABC"[index]}`);
                }
                for (const index of closeOrder) {
                    traps[index]!.stop();
                    traps[index]!.stop();
                    open.splice(open.indexOf(index), 1);
                    check(`closed ${"ABC"[index]}`);
                }
                fixture.remove();
            });
        }
    }
}

test("a layer opened under another document's layer does not touch the other document", () => {
    const frameElement = document.createElement("iframe");
    document.body.append(frameElement);
    const inner = frameElement.contentDocument!;
    inner.body.innerHTML = '<p id="side">s</p><div id="layer"><button id="in">i</button><button id="in2">j</button></div><button id="opener">o</button>';
    const outside = document.createElement("p");
    document.body.append(outside);
    const layer = inner.getElementById("layer")!;
    const opener = inner.getElementById("opener")!;
    const stack = createLayerStack();
    const bindings = focusTrap({ stack, layer, opener, open: true });
    for (const [type, listener] of Object.entries(bindings.listeners)) {
        inner.addEventListener(type, listener);
    }

    expect(inner.getElementById("side")!.hasAttribute("inert")).toBe(true);
    expect(opener.hasAttribute("inert")).toBe(true);
    expect(layer.hasAttribute("inert")).toBe(false);
    expect(outside.hasAttribute("inert")).toBe(false);
    expect(frameElement.hasAttribute("inert")).toBe(false);
    expect(inner.activeElement?.id).toBe("in");

    /** Sends a Tab keydown to the frame's document, made by its window. */
    const tabIn = (shiftKey: boolean): void => {
        inner.dispatchEvent(
            new (
                frameElement.contentWindow as unknown as typeof globalThis
            ).KeyboardEvent("keydown", {
                key: "Tab",
                shiftKey,
                bubbles: true,
                cancelable: true,
            }),
        );
    };
    tabIn(false);
    expect(inner.activeElement?.id).toBe("in2");
    tabIn(false);
    expect(inner.activeElement?.id).toBe("in");
    tabIn(true);
    expect(inner.activeElement?.id).toBe("in2");

    bindings.stop();
    expect(inner.querySelectorAll("[inert]").length).toBe(0);
    expect(inner.activeElement).toBe(opener);
    frameElement.remove();
    outside.remove();
});

test("two documents keep their own inert marks and top layer", () => {
    const frameElement = document.createElement("iframe");
    document.body.append(frameElement);
    const inner = frameElement.contentDocument!;
    inner.body.innerHTML = '<p id="side">s</p><div id="layer"><button>i</button></div>';
    const side = document.createElement("p");
    const outer = document.createElement("div");
    outer.innerHTML = "<button>o</button>";
    document.body.append(side, outer);
    const opener = document.createElement("button");
    document.body.append(opener);
    const stack = createLayerStack();
    const first = focusTrap({
        stack,
        layer: outer,
        opener,
        open: true,
    });
    const second = focusTrap({
        stack,
        layer: inner.getElementById("layer")!,
        opener: inner.body,
        open: true,
    });

    expect(side.hasAttribute("inert")).toBe(true);
    expect(inner.getElementById("side")!.hasAttribute("inert")).toBe(true);

    first.stop();
    expect(side.hasAttribute("inert")).toBe(false);
    expect(inner.getElementById("side")!.hasAttribute("inert")).toBe(true);

    second.stop();
    expect(inner.querySelectorAll("[inert]").length).toBe(0);
    frameElement.remove();
    side.remove();
    outer.remove();
    opener.remove();
});

test("a stack that is not from createLayerStack puts the layer that opened last on top", () => {
    const layers = [
        document.createElement("div"),
        document.createElement("div"),
    ];
    const stack = {
        add: (): boolean => true,
        remove: (): void => undefined,
        isTop: (): boolean => false,
    };
    const side = document.createElement("p");
    const opener = document.createElement("button");
    document.body.append(side, ...layers, opener);
    const first = focusTrap({ stack, layer: layers[0]!, opener, open: true });
    expect(layers[0]!.hasAttribute("inert")).toBe(false);
    expect(layers[1]!.hasAttribute("inert")).toBe(true);
    const second = focusTrap({ stack, layer: layers[1]!, opener, open: true });
    expect(layers[0]!.hasAttribute("inert")).toBe(true);
    expect(layers[1]!.hasAttribute("inert")).toBe(false);
    second.stop();
    expect(layers[0]!.hasAttribute("inert")).toBe(false);
    expect(side.hasAttribute("inert")).toBe(true);
    first.stop();
    expect(document.querySelectorAll("[inert]").length).toBe(0);
    side.remove();
    layers.forEach((layer) => layer.remove());
    opener.remove();
});

test("a layer that is detached does not take the page from the layer that is attached", () => {
    const side = document.createElement("p");
    const attached = document.createElement("div");
    attached.innerHTML = "<button>a</button>";
    const detached = document.createElement("div");
    const opener = document.createElement("button");
    document.body.append(side, attached, opener);
    const stack = createLayerStack();
    const first = focusTrap({ stack, layer: attached, opener, open: true });
    const second = focusTrap({ stack, layer: detached, opener, open: true });
    expect(side.hasAttribute("inert")).toBe(true);
    expect(attached.hasAttribute("inert")).toBe(false);
    second.stop();
    first.stop();
    expect(document.querySelectorAll("[inert]").length).toBe(0);
    side.remove();
    attached.remove();
    opener.remove();
});

test("two stacks in one document: the layer that opened last is the live one", () => {
    const side = document.createElement("p");
    const one = document.createElement("div");
    const two = document.createElement("div");
    one.innerHTML = "<button>1</button>";
    two.innerHTML = "<button>2</button>";
    const opener = document.createElement("button");
    document.body.append(side, one, two, opener);
    const stackOne = createLayerStack();
    const stackTwo = createLayerStack();

    const first = focusTrap({
        stack: stackOne,
        layer: one,
        opener,
        open: true,
    });
    const second = focusTrap({
        stack: stackTwo,
        layer: two,
        opener,
        open: true,
    });
    expect(one.hasAttribute("inert")).toBe(true);
    expect(two.hasAttribute("inert")).toBe(false);

    // Binding the first layer again, as a new render does, opens nothing.
    const again = focusTrap({
        stack: stackOne,
        layer: one,
        opener,
        open: true,
    });
    expect(one.hasAttribute("inert")).toBe(true);
    expect(two.hasAttribute("inert")).toBe(false);

    // A later layer of the first stack is newer than the second stack's.
    const three = document.createElement("div");
    three.innerHTML = "<button>3</button>";
    document.body.append(three);
    const third = focusTrap({
        stack: stackOne,
        layer: three,
        opener,
        open: true,
    });
    expect(two.hasAttribute("inert")).toBe(true);
    expect(three.hasAttribute("inert")).toBe(false);
    third.stop();
    three.remove();
    expect(two.hasAttribute("inert")).toBe(false);

    again.stop();
    first.stop();
    expect(two.hasAttribute("inert")).toBe(false);
    second.stop();
    expect(document.querySelectorAll("[inert]").length).toBe(0);
    for (const element of [side, one, two, opener]) element.remove();
});

test("a layer that is the document element marks nothing", () => {
    const stack = createLayerStack();
    const opener = document.createElement("button");
    document.body.append(opener);
    const bindings = focusTrap({
        stack,
        layer: document.documentElement,
        opener,
        open: true,
    });
    expect(document.querySelectorAll("[inert]").length).toBe(0);

    bindings.stop();
    opener.remove();
    document.documentElement.removeAttribute("tabindex");
});

test("a node added to and one removed from an iframe page are tracked like the page's", async () => {
    const frameElement = document.createElement("iframe");
    document.body.append(frameElement);
    const inner = frameElement.contentDocument!;
    inner.body.innerHTML = '<p id="gone">g</p><div id="layer"><button>i</button></div>';
    const stack = createLayerStack();
    const bindings = focusTrap({
        stack,
        layer: inner.getElementById("layer")!,
        opener: inner.body,
        open: true,
    });
    const late = inner.createElement("aside");
    inner.body.append(late);
    inner.getElementById("gone")!.remove();
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(late.hasAttribute("inert")).toBe(true);

    bindings.stop();
    expect(inner.querySelectorAll("[inert]").length).toBe(0);
    frameElement.remove();
});

/** Traps focus in the layer and listens on the target. */
function trapForTest(
    layer: HTMLElement,
    opener: HTMLElement,
    stack: LayerStackType = createLayerStack(),
    target: Document = document,
): PartBindingsType {
    const bindings = focusTrap({ stack, layer, opener, open: true });
    listenForTest(bindings, target);

    return bindings;
}
test("a layer removed then put back later is inert-marking again", async () => {
    const page = appendElement("div");
    const opener = appendElement("button");
    const layer = appendElement("div", document.body, "<button>in</button>");
    trapForTest(layer, opener);
    expect(page.hasAttribute("inert")).toBe(true);

    layer.remove();
    await waitForPendingWork();
    expect(page.hasAttribute("inert")).toBe(false);

    document.body.append(layer);
    await waitForPendingWork();
    expect(page.hasAttribute("inert")).toBe(true);
});

test("a layer trapped while detached marks the page once it is attached", async () => {
    const page = appendElement("div");
    const opener = appendElement("button");
    const layer = document.createElement("div");
    layer.innerHTML = "<button>in</button>";
    trapForTest(layer, opener);
    document.body.append(layer);
    await waitForPendingWork();
    expect(page.hasAttribute("inert")).toBe(true);
});

test("a slotted layer makes the shadow content beside the slot inert", async () => {
    const host = appendElement("div");
    const shadow = host.attachShadow({ mode: "open" });
    shadow.innerHTML = "<nav><button id='nav'>n</button></nav><slot></slot>";
    const layer = appendElement("div", host, "<button>in</button>");
    const opener = appendElement("button");
    trapForTest(layer, opener);
    await waitForPendingWork();
    const nav = shadow.querySelector("nav")!;
    expect(nav.hasAttribute("inert")).toBe(true);
});

test("an SVG tabindex element is a Tab stop of the trap", async () => {
    const opener = appendElement("button");
    const layer = appendElement(
        "div",
        document.body,
        `<button id="a">a</button>
         <svg width="40" height="40"><g id="g" tabindex="0"><rect width="20" height="20"/></g></svg>
         <button id="b">b</button>`,
    );
    trapForTest(layer, opener);
    const g = layer.querySelector("#g") as unknown as SVGElement;
    g.focus();
    expect(document.activeElement).toBe(g);
    await userEvent.tab();
    expect(document.activeElement?.id).toBe("b");
});

test("an SVG a[href] is a Tab stop", () => {
    const layer = appendElement(
        "div",
        document.body,
        `<svg width="40" height="40"><a href="#x" id="l"><text y="20">x</text></a></svg>`,
    );
    const found = findTabStops(layer).map((e) => e.id);
    expect(found).toContain("l");
});

test("an a[href] with disabled is a Tab stop", async () => {
    const layer = appendElement(
        "div",
        document.body,
        `<button id="a">a</button><a id="l" href="#x" disabled>l</a><div id="d" tabindex="0" disabled>d</div>`,
    );
    const real: string[] = [];
    (layer.querySelector("#a") as HTMLElement).focus();
    for (let i = 0; i < 3; i += 1) {
        await userEvent.tab();
        real.push(document.activeElement?.id ?? "");
    }
    expect(real.slice(0, 2)).toEqual(["l", "d"]);
    expect(findTabStops(layer).map((e) => e.id)).toEqual(["a", "l", "d"]);
});

test("Shift+Tab goes backwards from a delegatesFocus host with tabindex", async () => {
    const opener = appendElement("button");
    const layer = appendElement(
        "div",
        document.body,
        `<button id="a">a</button>`,
    );
    const host = appendElement("div", layer);
    host.tabIndex = 0;
    const shadow = host.attachShadow({ mode: "open", delegatesFocus: true });
    shadow.innerHTML = `<button id="x">x</button><button id="y">y</button>`;
    appendElement("button", layer, "z").id = "z";
    trapForTest(layer, opener);
    (shadow.querySelector("#x") as HTMLElement).focus();
    await userEvent.tab({ shift: true });
    expect(document.activeElement?.id).toBe("a");
});

test("Tab moves through the parts of a date field, then to the next stop", async () => {
    const { stack, layer, opener } = setup();
    layer.innerHTML = '<input type="date" id="date"><input id="next">';
    const [date, next] = layer.querySelectorAll("input");
    const bindings = focusTrap({ stack, layer, opener, open: true });
    const listener = listen(bindings);

    try {
        expect(document.activeElement).toBe(date);
        await userEvent.keyboard("1{Tab}1{Tab}2026");
        expect(date?.value).toBe("2026-01-01");
        expect(next?.value).toBe("");

        for (let part = 0; part < 3 && document.activeElement === date;) {
            await userEvent.tab();
            part += 1;
        }
        expect(document.activeElement).toBe(next);
        await userEvent.tab();
        expect(document.activeElement).toBe(date);
    } finally {
        listener();
        bindings.stop();
        layer.remove();
        opener.remove();
    }
});

test("Tab wraps in the modal layer while a layer without a trap is open in it", async () => {
    const { stack, layer, opener } = setup();
    layer.innerHTML = '<div><button id="x">x</button></div><button id="z">z</button>';
    const menu = layer.firstElementChild as HTMLElement;
    const bindings = focusTrap({ stack, layer, opener, open: true });
    const listener = listen(bindings);
    stack.add(menu);

    try {
        const order: (string | undefined)[] = [];
        for (const shiftKey of [false, false, true]) {
            await userEvent.tab({ shift: shiftKey });
            order.push(document.activeElement?.id);
        }
        expect(order).toEqual(["z", "x", "z"]);
    } finally {
        stack.remove(menu);
        listener();
        bindings.stop();
        layer.remove();
        opener.remove();
    }
});

test("binding an open layer again keeps the focus of the layer itself", () => {
    const { stack, layer, opener } = setup();

    try {
        focusTrap({ stack, layer, opener, open: true });
        layer.focus();
        const again = focusTrap({ stack, layer, opener, open: true });
        expect(document.activeElement).toBe(layer);

        again.stop();
        expect(layer.hasAttribute("tabindex")).toBe(false);
    } finally {
        layer.remove();
        opener.remove();
    }
});

test("the trap visits what a real Tab visits", async () => {
    const root = appendElement(
        "div",
        document.body,
        `
<button id="b1">b1</button>
<details id="dc"><summary id="sc">sc</summary><button id="inc">inc</button></details>
<details open><summary id="so">so</summary><button id="ino">ino</button></details>
<fieldset disabled><button id="fb">fb</button><a href="#" id="fa">fa</a></fieldset>
<div id="e1" tabindex="">e1</div>
<button id="e2" tabindex="abc">e2</button>
<input type="HIDDEN" id="hid">
<input id="p" tabindex="2"><input id="q" tabindex="1">
<div id="ce" contenteditable>ce</div>
<div id="cef" contenteditable="false">cef</div>
<audio controls id="au"></audio>
<span style="visibility:collapse"><button id="col">col</button></span>
<dialog id="dlg"><button id="indlg">x</button></dialog>
<iframe id="ifr" style="width:30px;height:30px"></iframe>
<object id="obj" data="about:blank" style="width:30px;height:30px"></object>
<embed id="emb" style="width:30px;height:30px">
<math><mi id="mi" tabindex="0">x</mi></math>
<summary id="lonely">lonely</summary>
<form><input type=radio name=r id=r1><input type=radio name=r id=r2 checked><input type=radio name=r id=r3></form>
<input type=radio id=nn1><input type=radio id=nn2>
<button id="b2">b2</button>`,
    );
    const mine = findTabStops(root).map((e) => e.id);
    document.body.prepend(appendElement("button", document.body, "start"));
    (document.body.firstElementChild as HTMLElement).id = "start";
    (document.getElementById("start") as HTMLElement).focus();
    const real: string[] = [];
    for (let i = 0; i < 30; i += 1) {
        await userEvent.tab();
        const id = document.activeElement?.id ?? "";
        // the controls inside an `audio` report the audio's own id again
        if (id !== "" && id === real[real.length - 1]) continue;
        if (id === "" && document.activeElement === document.body) break;
        real.push(id);
        if (id === "b2" || real.length > 25) break;
    }
    // Positive tabindex values come first in the page, before `start`.
    expect(mine).toEqual(["q", "p", ...real]);
});

test("a layer stopped while detached leaves nothing marked or watched", async () => {
    const page = appendElement("div");
    const opener = appendElement("button");
    const layer = document.createElement("div");
    const bindings = trapForTest(layer, opener);
    bindings.stop();
    document.body.append(layer);
    await waitForPendingWork();
    expect(page.hasAttribute("inert")).toBe(false);
});

test("a Tab that a widget in the layer used, or with Control, Alt or Command, is left alone", () => {
    const { stack, layer, opener, page } = setup();
    layer.innerHTML = "<textarea></textarea><button>ok</button>";
    const field = layer.querySelector("textarea")!;
    const bindings = focusTrap({ stack, layer, opener, open: true });
    const stop = listen(bindings);
    /** Sends a Tab keydown from the field and returns it. */
    const send = (init: KeyboardEventInit): KeyboardEvent => {
        const event = new KeyboardEvent("keydown", {
            key: "Tab",
            bubbles: true,
            cancelable: true,
            ...init,
        });
        field.dispatchEvent(event);

        return event;
    };

    try {
        field.focus();
        field.addEventListener("keydown", (event) => event.preventDefault(), {
            once: true,
        });
        send({});
        expect(document.activeElement).toBe(field);

        for (const modifier of ["ctrlKey", "altKey", "metaKey"] as const) {
            expect(send({ [modifier]: true }).defaultPrevented).toBe(false);
            expect(document.activeElement).toBe(field);
        }

        expect(send({}).defaultPrevented).toBe(true);
        expect(document.activeElement).toBe(layer.querySelector("button"));
    } finally {
        stop();
        bindings.stop();
        for (const element of [layer, opener, page]) element.remove();
    }
});

test("Tab during IME composition is left to the input method", () => {
    const { stack, layer, opener, page } = setup();
    layer.innerHTML = "<input><button>ok</button>";
    const field = layer.querySelector("input")!;
    const bindings = focusTrap({ stack, layer, opener, open: true });
    const stop = listen(bindings);
    /** Sends a Tab keydown from the field and returns it. */
    const send = (init: KeyboardEventInit): KeyboardEvent => {
        const event = new KeyboardEvent("keydown", {
            key: "Tab",
            bubbles: true,
            cancelable: true,
            ...init,
        });
        field.dispatchEvent(event);

        return event;
    };

    try {
        // Safari tells of a composition by the keyCode 229 alone.
        for (const init of [{ isComposing: true }, { keyCode: 229 }]) {
            expect(send(init).defaultPrevented).toBe(false);
            expect(document.activeElement).toBe(field);
        }

        expect(send({}).defaultPrevented).toBe(true);
        expect(document.activeElement).toBe(layer.querySelector("button"));
    } finally {
        stop();
        bindings.stop();
        for (const element of [layer, opener, page]) element.remove();
    }
});

test("a chosen element that takes no focus falls back on the first stop", () => {
    const { stack, layer, opener, page } = setup();
    layer.innerHTML = "<button disabled>no</button><button>ok</button>";
    const [disabled, ok] = layer.querySelectorAll("button");
    opener.focus();
    const bindings = focusTrap({
        stack,
        layer,
        opener,
        open: true,
        initial: disabled!,
    });

    try {
        expect(document.activeElement).toBe(ok);
    } finally {
        bindings.stop();
        for (const element of [layer, opener, page]) element.remove();
    }
});

test("a layer taken out of a shadow root and put back gets its marks again", async () => {
    const stack = createLayerStack();
    const page = document.createElement("main");
    const outer = document.createElement("div");
    const inner = document.createElement("div");
    const layer = document.createElement("div");
    const opener = document.createElement("button");
    layer.innerHTML = "<button>ok</button>";
    const outerRoot = outer.attachShadow({ mode: "open" });
    const innerRoot = inner.attachShadow({ mode: "open" });
    outerRoot.append(inner);
    innerRoot.append(layer);
    document.body.append(page, outer, opener);
    const bindings = focusTrap({ stack, layer, opener, open: true });

    try {
        expect(page.hasAttribute("inert")).toBe(true);

        layer.remove();
        await frame();
        expect(page.hasAttribute("inert")).toBe(false);

        // Binding again while it is away keeps the roots it was last in.
        const again = focusTrap({ stack, layer, opener, open: true });
        innerRoot.append(layer);
        await frame();
        expect(page.hasAttribute("inert")).toBe(true);
        again.stop();
        expect(page.hasAttribute("inert")).toBe(false);
    } finally {
        bindings.stop();
        for (const element of [page, outer, opener]) element.remove();
    }
});

/** Opens a trap on a dialog with this content and returns how to undo it. */
function openDialog(html: string) {
    const layer = document.createElement("div");
    layer.setAttribute("role", "dialog");
    layer.innerHTML = html;
    const opener = document.createElement("button");
    document.body.append(opener, layer);
    const bindings = focusTrap({
        stack: createLayerStack(),
        layer,
        opener,
        open: true,
    });
    const unlisten = listen(bindings);

    return {
        layer,
        /** Closes the trap and empties the page. */
        end(): void {
            unlisten();
            bindings.stop?.();
            opener.remove();
            layer.remove();
        },
    };
}

test("Tab reaches a scroll box with no stop inside, and focus does not start there", () => {
    const tall = '<p style="height:400px">text</p>';
    /** A 40 pixel high box with this overflow and content. */
    const box = (id: string, overflow: string, content: string) =>
        `<div id="${id}" style="height:40px;overflow:${overflow}">${content}</div>`;
    const { end } = openDialog(
        [
            box("scrolls", "auto", tall),
            box("holds", "auto", `${tall}<button id="inside">a</button>`),
            box("fits", "auto", "a"),
            box("clips", "hidden", tall),
            box("wide", "auto", '<p style="width:4000px;margin:0">a</p>'),
            '<button id="last">b</button>',
        ].join(""),
    );
    expect(document.activeElement?.id).toBe("inside");

    const seen = Array.from({ length: 5 }, () => {
        tab();
        return document.activeElement?.id;
    });
    expect(seen).toEqual(["wide", "last", "scrolls", "inside", "wide"]);

    end();
});

test("Tab passes over a stop that takes no focus, and ends at the layer when none does", () => {
    const { layer, end } = openDialog('<button id="one">1</button><button id="two">2</button><button id="three">3</button>');
    const [one, two, three] = layer.querySelectorAll("button");
    two!.focus = () => undefined;
    tab();
    expect(document.activeElement).toBe(three);
    tab(true);
    expect(document.activeElement).toBe(one);

    layer.focus();
    one!.focus = () => undefined;
    three!.focus = () => undefined;
    const focused = vi.spyOn(layer, "focus");
    tab();
    expect(focused).toHaveBeenCalledOnce();

    end();
});

test("a layer bound around an open one leaves the focus in the inner one", () => {
    document.body.innerHTML = "<button>Open</button><div><button>Outer</button><div><button>One</button><button>Two</button></div></div>";
    const opener = document.querySelector("button") as HTMLElement;
    const outer = document.querySelector("div") as HTMLElement;
    const inner = outer.querySelector("div") as HTMLElement;
    const initial = inner.querySelectorAll("button")[1] as HTMLElement;
    const stack = createLayerStack();

    listenForTest(
        focusTrap({ stack, layer: inner, opener, open: true, initial }),
    );
    listenForTest(focusTrap({ stack, layer: outer, opener, open: true }));

    expect(document.activeElement).toBe(initial);
});

test("Shift with Tab goes back into a date field at its last part", async () => {
    document.body.innerHTML = '<button>Open</button><div><button>First</button><input type="date"><button>Last</button></div>';
    const layer = document.querySelector("div") as HTMLElement;
    const [first, last] = layer.querySelectorAll("button") as never as [
        HTMLElement,
        HTMLElement,
    ];
    const field = layer.querySelector("input") as HTMLElement;
    listenForTest(
        focusTrap({
            stack: createLayerStack(),
            layer,
            opener: document.querySelector("button") as HTMLElement,
            open: true,
        }),
    );

    last.focus();
    await userEvent.keyboard("{Shift>}{Tab}{Tab}{/Shift}");
    expect(document.activeElement).toBe(field);
    first.focus();
    await userEvent.keyboard("{Tab}");
    expect(document.activeElement).toBe(field);
    await userEvent.keyboard("{Shift>}{Tab}{/Shift}");
    expect(document.activeElement).toBe(first);
});

test("Shift with Tab at the first stop goes round to a date field at the end", () => {
    const { layer, end } = openDialog('<button>1</button><input type="date">');
    tab(true);
    expect(document.activeElement).toBe(layer.querySelector("input"));
    end();
});

test("Tab in a layer with no stop is kept from the browser", () => {
    const { layer, end } = openDialog("<p>text</p>");
    const press = new KeyboardEvent("keydown", {
        key: "Tab",
        bubbles: true,
        cancelable: true,
    });
    layer.dispatchEvent(press);
    expect(press.defaultPrevented).toBe(true);
    end();
});

test("the head is never marked, and nothing is watched once the trap closed", () => {
    const disconnect = vi.spyOn(MutationObserver.prototype, "disconnect");
    const { end } = openDialog("<button>1</button>");
    expect(document.head.hasAttribute("inert")).toBe(false);
    disconnect.mockClear();
    end();
    expect(disconnect).toHaveBeenCalled();
});

test("nested layers return focus to the opener of the outermost, in any order of closing", () => {
    for (const order of [
        [0, 1, 2],
        [0, 2, 1],
        [1, 0, 2],
        [1, 2, 0],
        [2, 0, 1],
        [2, 1, 0],
    ]) {
        for (const removed of ["at once", "at the end"]) {
            const stack = createLayerStack();
            const opener = appendElement("button", document.body, "Open");
            let from: HTMLElement = opener;
            const open = [0, 1, 2].map(() => {
                const layer = appendElement(
                    "div",
                    document.body,
                    "<button>In</button>",
                );
                const input = { stack, layer, opener: from, open: true };
                focusTrap(input);
                from = layer.firstElementChild as HTMLElement;
                return { layer, input };
            });

            for (const index of order) {
                const { layer, input } = open[index]!;
                // A new render binds the layer again before it closes.
                focusTrap(input).stop();
                if (removed === "at once") layer.remove();
            }
            for (const { layer } of open) layer.remove();

            expect(document.activeElement, `${order.join()} ${removed}`).toBe(
                opener,
            );
            opener.remove();
        }
    }
});

test("a layer that keeps its own focus as it closes leaves that of a layer opened from it", () => {
    const stack = createLayerStack();
    const outer = document.createElement("dialog");
    outer.innerHTML = "<button>In</button>";
    const inner = appendElement("div", document.body, "<button>In</button>");
    document.body.append(outer);
    outer.show();
    const button = outer.firstElementChild as HTMLElement;
    focusTrap({ stack, layer: outer, opener: button, open: true });
    const trap = focusTrap({ stack, layer: inner, opener: button, open: true });

    // As a modal dialog that turns into one that is not.
    focusTrap({ stack, layer: outer, opener: outer, open: false });
    expect(inner.contains(document.activeElement)).toBe(true);
    trap.stop();
    expect(document.activeElement).toBe(button);
    outer.remove();
    inner.remove();
});
