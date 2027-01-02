import { createElement, createRef, Fragment } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { Slot } from "../slot.js";

test("a Slot adds no element and merges class names", () => {
    expect(
        renderToStaticMarkup(
            createElement(
                Slot,
                { className: "slot-own", id: "go" },
                createElement(
                    "a",
                    { className: "child-own", href: "/go" },
                    "Go",
                ),
            ),
        ),
    ).toBe('<a class="slot-own child-own" href="/go" id="go">Go</a>');

    // Where both set the same thing, the child's class is the one that stays.
    expect(
        renderToStaticMarkup(
            createElement(
                Slot,
                { className: "px-4 text-sm" },
                createElement("a", { className: "px-8" }, "Wide"),
            ),
        ),
    ).toBe('<a class="text-sm px-8">Wide</a>');

    expect(
        renderToStaticMarkup(
            createElement(
                Slot,
                { className: "only-slot" },
                createElement("span", null, "One"),
            ),
        ),
    ).toBe('<span class="only-slot">One</span>');

    expect(
        renderToStaticMarkup(
            createElement(
                Slot,
                null,
                createElement("span", { className: "only-child" }, "One"),
            ),
        ),
    ).toBe('<span class="only-child">One</span>');

    expect(
        renderToStaticMarkup(
            createElement(Slot, null, createElement("span", null, "Plain")),
        ),
    ).toBe("<span>Plain</span>");

    expect(
        renderToStaticMarkup(
            createElement(
                Slot,
                { className: "" },
                createElement("span", { className: "" }, "Blank"),
            ),
        ),
    ).toBe("<span>Blank</span>");

    expect(
        renderToStaticMarkup(
            createElement(
                Slot,
                { className: "kept", id: undefined },
                createElement("span", { className: "", id: "stay" }),
            ),
        ),
    ).toBe('<span class="kept" id="stay"></span>');

    // Of any other prop the Slot's value wins.
    expect(
        renderToStaticMarkup(
            createElement(
                Slot,
                { id: "slot" },
                createElement("span", { id: "child" }),
            ),
        ),
    ).toBe('<span id="slot"></span>');
});

test("text, a fragment, and several children draw no element", () => {
    expect(
        renderToStaticMarkup(createElement(Slot, { className: "x" }, "Hi")),
    ).toBe("Hi");

    expect(
        renderToStaticMarkup(
            createElement(Slot, null, createElement(Fragment, null, "Hi")),
        ),
    ).toBe("Hi");

    expect(renderToStaticMarkup(createElement(Slot, null, "A", "B"))).toBe("AB");

    expect(
        renderToStaticMarkup(
            createElement(
                Slot,
                { ref: null },
                createElement("span", { ref: createRef() }, "Ref"),
            ),
        ),
    ).toBe("<span>Ref</span>");
});

test("a Slot merges its style with the child's, and its own property wins", () => {
    const merged = renderToStaticMarkup(
        createElement(
            Slot,
            { style: { color: "red", margin: 1 } },
            createElement("div", { style: { background: "blue", margin: 2 } }),
        ),
    );

    expect(merged).toBe('<div style="background:blue;margin:1px;color:red"></div>');

    const alone = renderToStaticMarkup(
        createElement(Slot, { style: { color: "red" } }, createElement("div")),
    );

    expect(alone).toBe('<div style="color:red"></div>');
});
