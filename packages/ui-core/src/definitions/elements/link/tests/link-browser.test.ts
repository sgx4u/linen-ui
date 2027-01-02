import { expect, test } from "vitest";
import { conformanceOf } from "../../../conformance-of.js";
import { defineComponent } from "../../../define-component.js";
import { linkInput } from "../../../tests/definition-inputs.js";

/** Runs the conformance suite of a small Link Definition on `root`. */
function run(root: ParentNode) {
    return conformanceOf(defineComponent(linkInput())).run({ root });
}

/** Parses `markup` into a detached element. */
function html(markup: string): Element {
    const host = document.createElement("div");
    host.innerHTML = markup;
    return host.firstElementChild as Element;
}

/** Returns the finding codes for `markup` while it is in the document. */
function codes(markup: string): string[] {
    const element = html(markup);
    document.body.append(element);

    try {
        return run(element).map((finding) => finding.code);
    } finally {
        element.remove();
    }
}

test("a named link with an href passes", () => {
    expect(codes('<a href="/docs">Docs</a>')).toEqual([]);
    expect(codes('<a href="/docs" aria-label="Docs"></a>')).toEqual([]);
    expect(codes('<span role="link" tabindex="0">Docs</span>')).toEqual([]);
});

test("a link with no name is reported", () => {
    expect(codes('<a href="/docs"></a>')).toEqual(["missing-name"]);
});

test("a missing or wrong control is reported", () => {
    expect(codes("<div>Docs</div>")).toEqual(["missing-control"]);
    expect(codes("<a>Docs</a>")).toEqual(["missing-control"]);
    expect(codes('<div role="button">Docs</div>')).toEqual(["wrong-role"]);
    expect(codes('<div role="">Docs</div>')).toEqual(["missing-control"]);
    expect(codes('<a href="/" role="button">Docs</a>')).toEqual(["wrong-role"]);
});

test("an enabled link that cannot take focus is reported", () => {
    expect(codes('<a role="link">Docs</a>')).toEqual(["not-keyboard"]);
    expect(codes('<span role="link" tabindex="-1">Docs</span>')).toEqual([
        "not-keyboard",
    ]);
    expect(codes('<a role="link" tabindex="0">Docs</a>')).toEqual([]);
});

test("a native control with the role link is in the tab order", () => {
    expect(codes('<button role="link">Docs</button>')).toEqual([]);
    expect(codes('<button role="link" disabled>Docs</button>')).toEqual([]);
    expect(
        codes('<button role="link" aria-disabled="true">Docs</button>'),
    ).toEqual(["bad-state"]);
    expect(codes('<area role="link" href="/x" alt="Docs">')).toEqual([]);
});

test("a disabled link must leave the tab order", () => {
    expect(codes('<a href="/" aria-disabled="true">Docs</a>')).toEqual([
        "bad-state",
    ]);
    expect(
        codes('<a href="/" aria-disabled="true" tabindex="-1">Docs</a>'),
    ).toEqual([]);
    expect(codes('<a role="link" aria-disabled="true">Docs</a>')).toEqual([]);
});

test("a fragment is searched for its link", () => {
    const fragment = document.createDocumentFragment();
    fragment.append(html('<a href="/">Docs</a>'));
    expect(run(fragment)).toEqual([]);
    expect(run(document.createDocumentFragment())[0]?.code).toBe("missing-control");

    const wrapper = html('<div><span role="tab">x</span></div>');
    expect(run(wrapper)[0]?.code).toBe("wrong-role");
});

test("a native link is the Part even after a role link that is not focusable", () => {
    expect(
        codes('<div><span role="link">Skip</span><a href="/">Docs</a></div>'),
    ).toEqual([]);
});

test("an empty or blank role is no role, and the first token decides", () => {
    expect(codes('<a href="/x" role="">Go</a>')).toEqual([]);
    expect(codes('<a href="/x" role="  ">Go</a>')).toEqual([]);
    expect(codes('<a href="/x" role="LINK button">Go</a>')).toEqual([]);
    expect(codes('<a href="/x" role="button">Go</a>')).toEqual(["wrong-role"]);
    expect(codes('<span role="Link" tabindex="0">Go</span>')).toEqual([]);

    const found = html('<div><span role="LINK" tabindex="0">Go</span></div>');
    expect(run(found)).toEqual([]);
});

test("a descendant control is found by the first role token, like the root", () => {
    for (const role of ["link x", " link", "LINK  x"]) {
        const host = document.createElement("div");
        host.innerHTML = `<div role="${role}" tabindex="0">Go</div>`;

        expect(run(host)).toEqual([]);
    }

    const native = document.createElement("div");
    native.innerHTML = '<span role=" link" tabindex="0">A</span><a href="/x" role="button">B</a>';

    expect(run(native).map((item) => item.code)).toEqual(["wrong-role"]);
});

test("aria-disabled is read in any ASCII case", () => {
    expect(
        codes('<a href="/" aria-disabled="TRUE" tabindex="-1">Docs</a>'),
    ).toEqual([]);
    expect(codes('<a href="/" aria-disabled="TRUE">Docs</a>')).toEqual([
        "bad-state",
    ]);
});

test("the control search looks inside open shadow roots", () => {
    const host = document.createElement("div");
    host.attachShadow({ mode: "open" }).innerHTML = `<a href="/x">go</a>`;
    const outer = document.createElement("section");
    const inner = document.createElement("div");
    const nested = document.createElement("div");
    nested.attachShadow({ mode: "open" }).innerHTML = `<a href="/x">go</a>`;
    inner.attachShadow({ mode: "open" }).append(nested);
    outer.append(inner);
    const closed = document.createElement("div");
    closed.attachShadow({ mode: "closed" }).innerHTML = `<a href="/x">go</a>`;
    document.body.append(host, outer, closed);

    try {
        /** Returns the finding codes for `root`. */
        const codes = (root: ParentNode) =>
            run(root).map((finding) => finding.code);

        expect(codes(host)).not.toContain("missing-control");
        expect(codes(outer)).not.toContain("missing-control");
        expect(codes(closed)).toContain("missing-control");
    } finally {
        host.remove();
        outer.remove();
        closed.remove();
    }
});
