import { expect, test } from "vitest";
import { focusTrap } from "../focus-trap.js";
import { createLayerStack } from "../layer-stack.js";
import { listenForTest, tab } from "./binding-helpers.js";

/** A trapped layer with the given markup, and its elements by id. */
function trapped(markup: string): (id: string) => HTMLElement {
    const opener = document.createElement("button");
    const layer = document.createElement("div");
    layer.innerHTML = markup;
    document.body.append(opener, layer);
    listenForTest(
        focusTrap({ stack: createLayerStack(), layer, opener, open: true }),
    );

    return (id) => layer.querySelector(`#${id}`) as HTMLElement;
}

/** The id of the focused element of the document. */
function focused(): string | undefined {
    return document.activeElement?.id;
}

test("Tab from an element that is not a stop goes to the stop beside it", () => {
    const at = trapped(
        '<button id="a"></button><div id="m" tabindex="-1"></div>' +
            '<button id="b"></button><button id="c"></button>',
    );

    at("m").focus();
    tab();
    expect(focused()).toBe("b");

    at("m").focus();
    tab(true);
    expect(focused()).toBe("a");
});

test("Tab from an element after the last stop, or before the first, wraps", () => {
    const at = trapped(
        '<div id="first" tabindex="-1"></div><button id="a"></button>' +
            '<button id="b"></button><div id="last" tabindex="-1"></div>',
    );

    at("last").focus();
    tab();
    expect(focused()).toBe("a");

    at("first").focus();
    tab(true);
    expect(focused()).toBe("b");
});

test("Tab does not take a text field for a radio of the same name", () => {
    const at = trapped(
        '<input id="text" name="n"><input id="radio" type="radio" name="n" checked>' +
            '<button id="last"></button>',
    );

    at("text").focus();
    tab();
    expect(focused()).toBe("radio");

    tab(true);
    expect(focused()).toBe("text");
});

test("Tab with nothing focused goes to the first stop, or the last", () => {
    trapped('<button id="a"></button><button id="b"></button>');
    const active = Object.getOwnPropertyDescriptor(
        Document.prototype,
        "activeElement",
    ) as PropertyDescriptor;
    /** Presses Tab while nothing is focused, until a stop takes focus. */
    const tabFromNothing = (back = false) => {
        const start = active.get?.call(document) as Element;
        Object.defineProperty(document, "activeElement", {
            configurable: true,
            get: () => {
                const now = active.get?.call(document) as Element;

                return now === start ? null : now;
            },
        });
        tab(back);
    };

    try {
        // The trap focused the first stop when it opened.
        (document.activeElement as HTMLElement).blur();
        tabFromNothing();
        expect((active.get as () => Element).call(document).id).toBe("a");
        tabFromNothing(true);
        expect((active.get as () => Element).call(document).id).toBe("b");
    } finally {
        delete (document as { activeElement?: unknown }).activeElement;
    }
});

test("Tab leaves a radio group with none checked, in both directions", () => {
    const at = trapped(
        '<button id="a"></button>' +
            '<input type="radio" name="g" id="r1" />' +
            '<input type="radio" name="g" id="r2" />' +
            '<input type="radio" name="g" id="r3" />' +
            '<button id="b"></button>',
    );

    at("r1").focus();
    tab();
    expect(focused()).toBe("b");

    at("r3").focus();
    tab(true);
    expect(focused()).toBe("a");

    // The middle radio is not a stop while none is checked.
    at("r2").focus();
    tab();
    expect(focused()).toBe("b");

    at("r2").focus();
    tab(true);
    expect(focused()).toBe("a");
});

test("Tab in a layer that holds only one radio group keeps to the group", () => {
    const at = trapped(
        '<input type="radio" name="g" id="r1" />' +
            '<input type="radio" name="g" id="r2" />',
    );

    at("r1").focus();
    tab();
    expect(focused()).toBe("r1");

    tab(true);
    expect(focused()).toBe("r2");
});

test("radios of the same name in two forms are two groups", () => {
    const at = trapped(
        '<form><input type="radio" name="g" id="r1" /></form>' +
            '<form><input type="radio" name="g" id="r2" /></form>',
    );

    at("r1").focus();
    tab();
    expect(focused()).toBe("r2");
});

test("radios of the same name in a page and in a shadow tree are two groups", () => {
    const at = trapped('<input type="radio" name="g" id="r1" checked /><div id="host"></div>');
    const root = at("host").attachShadow({ mode: "open" });
    root.innerHTML = '<input type="radio" name="g" id="r2" checked />';

    at("r1").focus();
    tab();
    expect(root.activeElement?.id).toBe("r2");
});

test("Tab from an element that is not a stop goes on across a shadow tree", () => {
    const at = trapped('<button id="a"></button><div id="m" tabindex="-1"></div><div id="host"></div><button id="b"></button>');
    const root = at("host").attachShadow({ mode: "open" });
    root.innerHTML = '<button id="s1"></button><div id="inner" tabindex="-1"></div><button id="s2"></button>';
    /** The id of the element focused inside the shadow tree. */
    const inside = () => root.activeElement?.id;

    at("m").focus();
    tab();
    expect(inside()).toBe("s1");

    (root.querySelector("#inner") as HTMLElement).focus();
    tab();
    expect(inside()).toBe("s2");
    for (const button of root.querySelectorAll("button")) button.remove();

    (root.querySelector("#inner") as HTMLElement).focus();
    tab();
    expect(focused()).toBe("b");
    (root.querySelector("#inner") as HTMLElement).focus();
    tab(true);
    expect(focused()).toBe("a");
});

test("a shadow host comes before what is in it", () => {
    const at = trapped('<button id="a"></button><div id="host" tabindex="0"></div><button id="b"></button>');
    const root = at("host").attachShadow({ mode: "open" });
    root.innerHTML = '<div id="inner" tabindex="-1"></div><button id="s"></button>';
    (root.querySelector("#inner") as HTMLElement).focus();
    tab(true);
    expect(focused()).toBe("host");
    expect(root.activeElement).toBeNull();

    at("host").tabIndex = -1;
    at("host").focus();
    tab();
    expect(focused()).toBe("b");
});

test("with two stacks, Tab moves in the layer that opened last", () => {
    trapped('<button id="a"></button>');
    trapped('<button id="b1"></button><button id="b2"></button>');
    expect(focused()).toBe("b1");
    tab();
    expect(focused()).toBe("b2");
    tab();
    expect(focused()).toBe("b1");
});

test("what is added beside a layer in a shadow tree is inert while another layer is out of the page", async () => {
    trapped("<button></button>");
    (document.body.lastElementChild as HTMLElement).remove();

    const host = document.createElement("div");
    document.body.append(host);
    const root = host.attachShadow({ mode: "open" });
    const layer = document.createElement("div");
    const opener = document.createElement("button");
    root.append(opener, layer);
    listenForTest(
        focusTrap({ stack: createLayerStack(), layer, opener, open: true }),
    );

    const late = document.createElement("button");
    root.append(late);
    await expect.poll(() => late.inert).toBe(true);
});

test("Tab goes from one radio group to the next one of the same form", () => {
    const at = trapped(
        '<input type="radio" name="g" id="g1" checked />' +
            '<input type="radio" name="h" id="h1" checked />',
    );

    at("g1").focus();
    tab();
    expect(focused()).toBe("h1");
});

/** A page with an element beside a layer, which `open` traps. */
function pageWithSidebar() {
    const [sidebar, opener, layer] = ["aside", "button", "div"].map((name) =>
        document.createElement(name),
    ) as [HTMLElement, HTMLElement, HTMLElement];
    document.body.append(sidebar, opener, layer);

    return {
        sidebar,
        open: () =>
            listenForTest(
                focusTrap({
                    stack: createLayerStack(),
                    layer,
                    opener,
                    open: true,
                }),
            ),
        close: () =>
            focusTrap({
                stack: createLayerStack(),
                layer,
                opener,
                open: false,
            }),
    };
}

test("what the page makes inert while a layer is open stays so when it closes", async () => {
    const { sidebar, open, close } = pageWithSidebar();
    open();
    expect(sidebar.inert).toBe(true);
    // Closed before the page's change is reported.
    sidebar.setAttribute("inert", "");
    close();
    expect(sidebar.inert).toBe(true);

    sidebar.inert = false;
    open();
    sidebar.setAttribute("inert", "");
    await new Promise((resolve) => setTimeout(resolve));
    close();
    expect(sidebar.inert).toBe(true);
});

test("what is added inside an inert element leaves its mark to the trap", async () => {
    // A layer out of the page has the whole page watched.
    trapped("<button></button>");
    (document.body.lastElementChild as HTMLElement).remove();
    const { sidebar, open, close } = pageWithSidebar();
    open();

    sidebar.append("late");
    await new Promise((resolve) => setTimeout(resolve));
    close();
    expect(sidebar.inert).toBe(false);
});

test("what the page lets go of while a layer is open is inert until it closes", async () => {
    const { sidebar, open, close } = pageWithSidebar();
    sidebar.inert = true;
    open();

    // Its own mark first, then the one the trap put in its place.
    for (let time = 0; time < 2; time += 1) {
        sidebar.inert = false;
        await expect.poll(() => sidebar.inert).toBe(true);
    }

    close();
    expect(sidebar.inert).toBe(false);
});
