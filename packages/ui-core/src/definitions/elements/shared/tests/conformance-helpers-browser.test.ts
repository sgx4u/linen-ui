import { expect, test } from "vitest";
import {
    elementsIn,
    isTabbable,
    missingControlFinding,
    missingNameFinding,
    explicitRoleOf,
    wrongRoleFinding,
} from "../conformance-helpers.js";

/** Parses `markup` into a detached element. */
function html(markup: string): Element {
    const host = document.createElement("div");
    host.innerHTML = markup;

    return host.firstElementChild as Element;
}

test("the findings carry the component name and the expected role", () => {
    expect(missingNameFinding("Button")).toEqual({
        code: "missing-name",
        message: "Button: an accessible name is required.",
    });
    expect(wrongRoleFinding("Button", "menu", "button")).toEqual({
        code: "wrong-role",
        message: 'Button: role is "menu", not "button".',
    });

    const expected = "button";

    expect(
        missingControlFinding("Button", html('<i role="menu"></i>'), expected),
    ).toEqual(wrongRoleFinding("Button", "menu", "button"));
    expect(
        missingControlFinding(
            "Button",
            html('<div role=" "><b role="menu"></b><b role="tab"></b></div>'),
            expected,
        ),
    ).toEqual(wrongRoleFinding("Button", "menu", "button"));
    expect(missingControlFinding("Button", html("<i></i>"), expected)).toEqual({
        code: "missing-control",
        message: "Button: no button Part was found.",
    });
});

test("a valid tabindex decides, and otherwise the element's own nature does", () => {
    /** Whether the first element of `markup` is in the tab order. */
    const isIn = (markup: string) => {
        const host = document.createElement("div");
        host.innerHTML = markup;

        return isTabbable(host.firstElementChild as Element);
    };

    expect(isIn('<div tabindex="0"></div>')).toBe(true);
    expect(isIn('<div tabindex="3"></div>')).toBe(true);
    expect(isIn('<button tabindex="-1"></button>')).toBe(false);
    expect(isIn('<button tabindex="soon"></button>')).toBe(true);
    expect(isIn('<div tabindex="soon"></div>')).toBe(false);
    expect(isIn("<div></div>")).toBe(false);
    expect(isIn('<button tabindex="0" disabled></button>')).toBe(false);
    expect(isIn('<input type="HIDDEN">')).toBe(false);
    expect(isIn("<textarea></textarea>")).toBe(true);
});

test("a role is its first token in lower case, and a blank one is none", () => {
    expect(explicitRoleOf(html('<i role="Button tab"></i>'))).toBe("button");
    expect(explicitRoleOf(html('<i role="  link "></i>'))).toBe("link");
    expect(explicitRoleOf(html('<i role=""></i>'))).toBeNull();
    expect(explicitRoleOf(html('<i role="  "></i>'))).toBeNull();
    expect(explicitRoleOf(html("<i></i>"))).toBeNull();
});

test("elementsIn lists the root, then its elements with open shadow trees first", () => {
    const root = html("<section><p></p><b></b></section>");
    const host = root.querySelector("p") as Element;
    host.innerHTML = "<i></i>";
    host.attachShadow({ mode: "open" }).innerHTML = "<em></em><u></u>";
    (root.querySelector("b") as Element).append(document.createElement("div"));
    (root.querySelector("div") as Element).attachShadow({
        mode: "closed",
    }).innerHTML = "<hr>";
    /** The tag names of what `elementsIn` lists. */
    const tags = (node: ParentNode) =>
        elementsIn(node).map((element) => element.localName);

    expect(tags(root)).toEqual(["section", "p", "em", "u", "i", "b", "div"]);
    expect(tags(host)).toEqual(["p", "em", "u", "i"]);
    expect(tags(host.shadowRoot as ShadowRoot)).toEqual(["em", "u"]);
});

test("an element from another window counts", () => {
    const frame = document.createElement("iframe");
    document.body.append(frame);
    const inner = frame.contentDocument as Document;
    const element = inner.createElement("div");

    try {
        expect(element instanceof Element).toBe(false);
        expect(elementsIn(element)).toEqual([element]);
        expect(elementsIn(inner)[0]).toBe(inner.documentElement);
    } finally {
        frame.remove();
    }
});

test("the role is the first word of the attribute, over any line breaks", () => {
    expect(explicitRoleOf(html('<i role="Tab\nmenu\nlist"></i>'))).toBe("tab");
});
