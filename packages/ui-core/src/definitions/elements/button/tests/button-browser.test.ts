import { expect, test } from "vitest";
import { conformanceOf } from "../../../conformance-of.js";
import { defineComponent } from "../../../define-component.js";
import { buttonInput } from "../../../tests/definition-inputs.js";

/** Runs the Button conformance suite on `root`. */
function run(root: ParentNode) {
    return conformanceOf(defineComponent(buttonInput())).run({ root });
}

test("a Button with no accessible name is reported", () => {
    const unnamed = document.createElement("button");
    const labelled = document.createElement("button");
    labelled.setAttribute("aria-label", "  Save  ");
    labelled.textContent = "Ignored";
    const named = document.createElement("button");
    named.textContent = "  Save  ";
    const byId = document.createElement("button");
    byId.setAttribute("aria-labelledby", "missing title");
    const title = document.createElement("span");
    title.id = "title";
    title.textContent = "Title";
    document.body.append(unnamed, labelled, named, byId, title);

    try {
        expect(run(unnamed)).toEqual([
            {
                code: "missing-name",
                message: "Button: an accessible name is required.",
            },
        ]);
        expect(run(labelled)).toEqual([]);
        expect(run(named)).toEqual([]);
        expect(run(byId)).toEqual([]);
        const spaced = document.createElement("button");
        spaced.setAttribute("aria-label", "   ");
        spaced.textContent = "Save";
        const blankIds = document.createElement("button");
        blankIds.setAttribute("aria-labelledby", "  ");
        blankIds.textContent = "Save";
        document.body.append(spaced, blankIds);
        expect(run(spaced)).toEqual([]);
        expect(run(blankIds)).toEqual([]);
        spaced.remove();
        blankIds.remove();
    } finally {
        unnamed.remove();
        labelled.remove();
        named.remove();
        byId.remove();
        title.remove();
    }
});

test("role, disabled state, and keyboard reach are checked", () => {
    const host = document.createElement("div");
    const link = document.createElement("div");
    link.setAttribute("role", "link");
    const emptyRole = document.createElement("div");
    emptyRole.setAttribute("role", "");
    const blank = document.createElement("div");
    const custom = document.createElement("span");
    custom.setAttribute("role", "button");
    custom.textContent = "Go";
    custom.tabIndex = 0;
    const hidden = document.createElement("input");
    hidden.type = "hidden";
    hidden.setAttribute("role", "button");
    hidden.setAttribute("aria-label", "Hidden");
    const field = document.createElement("input");
    field.type = "button";
    field.setAttribute("role", "button");
    field.setAttribute("aria-label", "Go");
    const disabled = document.createElement("button");
    disabled.textContent = "Wait";
    disabled.disabled = true;
    const busy = document.createElement("button");
    busy.textContent = "Wait";
    busy.setAttribute("aria-disabled", "true");
    const off = document.createElement("button");
    off.textContent = "Wait";
    off.setAttribute("aria-disabled", "false");
    const bad = document.createElement("button");
    bad.textContent = "Wait";
    bad.setAttribute("aria-disabled", "yes");
    const skipped = document.createElement("span");
    skipped.setAttribute("role", "button");
    skipped.textContent = "Go";
    skipped.tabIndex = -1;
    const reached = document.createElement("span");
    reached.setAttribute("role", "button");
    reached.textContent = "Go";
    reached.tabIndex = 0;
    host.append(link);

    document.body.append(
        host,
        emptyRole,
        blank,
        custom,
        hidden,
        field,
        disabled,
        busy,
        off,
        bad,
        skipped,
        reached,
    );

    try {
        expect(run(host)[0]?.code).toBe("wrong-role");
        expect(run(emptyRole)[0]?.code).toBe("missing-control");
        expect(run(blank)[0]?.code).toBe("missing-control");
        expect(run(custom)).toEqual([]);
        expect(run(hidden)[0]?.code).toBe("not-keyboard");
        expect(run(field)).toEqual([]);
        expect(run(disabled)).toEqual([]);
        expect(run(busy)).toEqual([]);
        expect(run(off)).toEqual([]);
        expect(run(bad)[0]?.code).toBe("bad-state");
        expect(run(skipped)[0]?.code).toBe("not-keyboard");
        expect(run(reached)).toEqual([]);
        const fragment = document.createDocumentFragment();
        const inside = document.createElement("button");
        inside.textContent = "Save";
        fragment.append(inside);
        expect(run(fragment)).toEqual([]);
        expect(run(document.createDocumentFragment())[0]?.code).toBe("missing-control");
    } finally {
        host.remove();
        emptyRole.remove();
        blank.remove();
        custom.remove();
        hidden.remove();
        field.remove();
        disabled.remove();
        busy.remove();
        off.remove();
        bad.remove();
        skipped.remove();
        reached.remove();
    }
});

test("a control can miss its name and its keyboard path together", () => {
    const control = document.createElement("span");
    control.setAttribute("role", "button");
    control.setAttribute("aria-disabled", "yes");
    const findings = run(control).map((finding) => finding.code);
    expect(findings).toEqual(["missing-name", "bad-state", "not-keyboard"]);

    control.setAttribute("aria-disabled", "");
    expect(run(control).map((finding) => finding.code)).toEqual(findings);
});

test("a button taken out of the tab order is reported", () => {
    const skipped = document.createElement("button");
    skipped.textContent = "Save";
    skipped.setAttribute("tabindex", "-1");
    const roleSkipped = document.createElement("div");
    roleSkipped.setAttribute("role", "button");
    roleSkipped.setAttribute("aria-label", "Save");
    roleSkipped.setAttribute("tabindex", "-1");
    const reached = document.createElement("button");
    reached.textContent = "Save";
    reached.setAttribute("tabindex", "0");
    const invalid = document.createElement("button");
    invalid.textContent = "Save";
    invalid.setAttribute("tabindex", "later");
    const disabled = document.createElement("button");
    disabled.textContent = "Save";
    disabled.setAttribute("tabindex", "-1");
    disabled.setAttribute("disabled", "");

    expect(run(skipped).map((finding) => finding.code)).toEqual([
        "not-keyboard",
    ]);
    expect(run(roleSkipped).map((finding) => finding.code)).toEqual([
        "not-keyboard",
    ]);
    expect(run(reached)).toEqual([]);
    expect(run(invalid)).toEqual([]);
    expect(run(disabled)).toEqual([]);
});

test("only a native control is disabled by the disabled attribute", () => {
    const host = document.createElement("div");
    host.innerHTML = '<div role="button" disabled>Go</div><button disabled>Go</button><div role="button" aria-disabled="true">Go</div>';
    const [custom, native, aria] = [...host.children];

    expect(run(custom as Element).map((item) => item.code)).toEqual([
        "not-keyboard",
    ]);
    expect(run(native as Element)).toEqual([]);
    expect(run(aria as Element)).toEqual([]);
});

test("a control with a role other than button is reported, a blank role is none", () => {
    /**
     * Parses `markup` into a detached element and returns the finding codes.
     */
    const codesOf = (markup: string) => {
        const host = document.createElement("div");
        host.innerHTML = markup;

        return run(host.firstElementChild as Element).map((item) => item.code);
    };

    expect(codesOf('<button role="tab">Save</button>')).toEqual(["wrong-role"]);
    expect(codesOf('<button role="presentation">Save</button>')).toEqual([
        "wrong-role",
    ]);
    expect(codesOf('<button role="">Save</button>')).toEqual([]);
    expect(codesOf('<button role=" ">Save</button>')).toEqual([]);
    expect(codesOf('<button role="BUTTON tab">Save</button>')).toEqual([]);
    expect(codesOf('<div role="Button" tabindex="0">Save</div>')).toEqual([]);

    const found = document.createElement("div");
    found.innerHTML = '<p><span role="BUTTON" tabindex="0">Save</span></p>';
    expect(run(found)).toEqual([]);
});

test("a control in a disabled fieldset is disabled, so it needs no tab stop", () => {
    const host = document.createElement("div");
    host.innerHTML = '<fieldset disabled><button tabindex="-1">Save</button></fieldset><fieldset><button tabindex="-1">Save</button></fieldset>';
    const [inside, outside] = host.querySelectorAll("button");

    expect(run(inside as Element)).toEqual([]);
    expect(run(outside as Element).map((item) => item.code)).toEqual([
        "not-keyboard",
    ]);
});

test("a descendant control is found by the first role token, like the root", () => {
    for (const role of ["button x", " button", "BUTTON  x"]) {
        const host = document.createElement("div");
        host.innerHTML = `<div role="${role}" tabindex="0">Go</div>`;

        expect(run(host)).toEqual([]);
    }

    const other = document.createElement("div");
    other.innerHTML = '<div role="x button" tabindex="0">Go</div>';

    expect(run(other).map((item) => item.code)).toEqual(["wrong-role"]);
});

test("true and false states are read in any ASCII case, as Chromium reads them", () => {
    for (const value of ["TRUE", "True", "FALSE"]) {
        const host = document.createElement("div");
        host.innerHTML = `<button aria-disabled="${value}" tabindex="-1">Go</button>`;
        const expected = value === "FALSE" ? ["not-keyboard"] : [];

        expect(run(host).map((item) => item.code)).toEqual(expected);
    }

    const junk = document.createElement("div");
    junk.innerHTML = '<button aria-disabled="truee">Go</button>';

    expect(run(junk).map((item) => item.code)).toEqual(["bad-state"]);
});

test("the control search looks inside open shadow roots", () => {
    const host = document.createElement("div");
    host.attachShadow({ mode: "open" }).innerHTML = `<button>go</button>`;
    const outer = document.createElement("section");
    const inner = document.createElement("div");
    const nested = document.createElement("div");
    nested.attachShadow({ mode: "open" }).innerHTML = `<button>go</button>`;
    inner.attachShadow({ mode: "open" }).append(nested);
    outer.append(inner);
    const closed = document.createElement("div");
    closed.attachShadow({ mode: "closed" }).innerHTML = `<button>go</button>`;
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

test("a link or a summary with the button role is in the tab order", () => {
    const link = document.createElement("div");
    link.innerHTML = '<a href="/x" role="button">Go</a>';
    const summary = document.createElement("details");
    summary.innerHTML = '<summary role="button">Go</summary>';

    expect(run(link)).toEqual([]);
    expect(run(summary)).toEqual([]);

    link.innerHTML = '<a role="button">Go</a>';
    expect(run(link)[0]?.code).toBe("not-keyboard");
});
