import { expect, test } from "vitest";
import { conformanceOf } from "../../../conformance-of.js";
import { defineComponent } from "../../../define-component.js";
import type { PartType } from "../../../definition.type.js";

/** Runs the conformance suite of a static Component with these Parts. */
function run(parts: readonly PartType[], root: ParentNode) {
    return conformanceOf(
        defineComponent({
            name: "Card",
            description: "Groups related content.",
            pattern: "static",
            parts: Object.fromEntries(
                parts.map(({ name, ...part }) => [name, part]),
            ),
            props: { label: { type: "text", required: true } },
            classes: {},
        }),
    ).run({ root });
}

/** Returns a detached `div` that holds `markup`. */
function html(markup: string): HTMLElement {
    const host = document.createElement("div");
    host.innerHTML = markup;

    return host;
}

test("plain markup passes, with or without Parts that declare a role", () => {
    const plain: PartType[] = [
        { name: "root", element: "div" },
        { name: "title", element: "h3" },
    ];

    expect(run(plain, html("<div><h3>Plan</h3></div>"))).toEqual([]);
    expect(run(plain, html(""))).toEqual([]);
    expect(run(plain, document.createDocumentFragment())).toEqual([]);
});

test("a Part with a role is found by the attribute or by its element", () => {
    const rule: PartType[] = [
        { name: "root", element: "div", role: "separator" },
    ];

    expect(run(rule, html('<div role="separator"></div>'))).toEqual([]);
    expect(run(rule, html("<hr>"))).toEqual([]);

    const attribute = document.createElement("div");
    attribute.setAttribute("role", "separator");
    expect(run(rule, attribute)).toEqual([]);

    expect(run(rule, html("<div></div>"))).toEqual([
        {
            code: "wrong-role",
            message: 'Card: Part "root" needs role "separator".',
        },
    ]);
    expect(run(rule, html('<hr role="presentation">'))).toEqual([
        {
            code: "wrong-role",
            message: 'Card: Part "root" needs role "separator".',
        },
    ]);
});

test("a Part that requires a name is reported without one", () => {
    const picture: PartType[] = [
        { name: "root", element: "img", role: "img", nameRequired: true },
    ];
    const missing = [
        {
            code: "missing-name",
            message: 'Card: Part "root" needs an accessible name.',
        },
    ];

    expect(run(picture, html('<img alt="A face">'))).toEqual([]);
    expect(run(picture, html('<img alt="  " aria-label="A face">'))).toEqual(
        [],
    );
    expect(run(picture, html('<span role="img">A face</span>'))).toEqual(
        missing,
    );
    expect(
        run(picture, html('<svg role="img"><title>A face</title></svg>')),
    ).toEqual([]);
    expect(run(picture, html('<img alt=" ">'))).toEqual(missing);
    expect(run(picture, html("<img>"))).toEqual(missing);
    expect(run(picture, html('<img alt="&#8203;">'))).toEqual(missing);
    expect(run(picture, html('<span role="img" alt="A face"></span>'))).toEqual(
        missing,
    );
});

test("a container is named by its label, not by what it holds", () => {
    const group: PartType[] = [
        { name: "root", element: "div", role: "group", nameRequired: true },
    ];
    const codes = (markup: string) =>
        run(group, html(markup)).map((finding) => finding.code);

    expect(codes('<div role="group"><button>Save</button></div>')).toEqual([
        "missing-name",
    ]);
    expect(
        codes('<div role="group" aria-label="Actions"><button>Save</button></div>'),
    ).toEqual([]);
    expect(codes("<fieldset><legend>Address</legend></fieldset>")).toEqual([]);
    expect(codes("<fieldset><label>Street</label></fieldset>")).toEqual([
        "missing-name",
    ]);

    const table: PartType[] = [
        { name: "root", element: "table", nameRequired: true },
    ];
    const cells = "<tbody><tr><td>1</td></tr></tbody>";
    expect(run(table, html(`<table>${cells}</table>`))[0]?.code).toBe("missing-name");
    expect(
        run(table, html(`<table><caption>Sales</caption>${cells}</table>`)),
    ).toEqual([]);
});

test.each([
    ["<select><option>Red</option></select>", "select", false],
    ["<textarea>typed</textarea>", "textarea", false],
    ['<span role="slider">5</span>', "span", false],
    ['<span role="menu">Copy</span>', "span", false],
    ["<article>Text</article>", "article", false],
    ["<figure><figcaption>Sales</figcaption></figure>", "figure", false],
    ["<label for=t>Email</label><input id=t>", "input", true],
    ["<label for=t> </label><input id=t>", "input", false],
    ["<label><select><option>A</option></select></label>", "select", false],
    [
        "<fieldset><fieldset><legend>In</legend></fieldset></fieldset>",
        "fieldset",
        false,
    ],
    ["<fieldset><legend> </legend></fieldset>", "fieldset", false],
    ...[
        "alert",
        "button",
        "cell",
        "checkbox",
        "columnheader",
        "gridcell",
        "menuitem",
        "menuitemcheckbox",
        "menuitemradio",
        "option",
        "radio",
        "row",
        "rowheader",
        "switch",
        "tab",
        "tooltip",
        "treeitem",
    ].map((role): [string, string, boolean] => [
        `<span role="${role}">Text</span>`,
        "span",
        true,
    ]),
    ["<label><input type=checkbox> Agree</label>", "input", true],
    ["<label><textarea>typed</textarea></label>", "textarea", false],
    ['<span role="status">Loading</span>', "span", true],
])("in %s the <%s> is named: %s", (markup, element, named) => {
    const part: PartType[] = [{ name: "root", element, nameRequired: true }];

    const host = html(markup);
    // A control has `labels` only in a document.
    document.body.append(host);

    try {
        expect(run(part, host).map((finding) => finding.code)).toEqual(
            named ? [] : ["missing-name"],
        );
    } finally {
        host.remove();
    }
});

test("a Part of an element with no role is named by its text", () => {
    const text: PartType[] = [
        { name: "root", element: "span", nameRequired: true },
    ];

    expect(run(text, html("<span>Total</span>"))).toEqual([]);
    expect(run(text, html("<span> </span>"))[0]?.code).toBe("missing-name");
});

test.each([
    ["section", "<section>x</section>"],
    ["form", "<form>x</form>"],
    ["header", "<article><header>x</header></article>"],
    ["footer", "<article><footer>x</footer></article>"],
    ["aside", "<article><aside>x</aside></article>"],
])("a %s with no role is not named by its text", (element, markup) => {
    const parts: PartType[] = [{ name: "root", element, nameRequired: true }];

    expect(run(parts, html(markup))[0]?.code).toBe("missing-name");
    const labelled = markup.replace(
        `<${element}>`,
        `<${element} aria-label="Plans">`,
    );
    expect(run(parts, html(labelled))).toEqual([]);
});

test("an iframe is named by its title", () => {
    const frame: PartType[] = [
        { name: "root", element: "iframe", nameRequired: true },
    ];

    expect(run(frame, html('<iframe title="Map"></iframe>'))).toEqual([]);
    expect(run(frame, html("<iframe></iframe>"))[0]?.code).toBe("missing-name");
});

test("the area of an image map is named by its alt", () => {
    const area: PartType[] = [
        { name: "root", element: "area", role: "link", nameRequired: true },
    ];

    expect(run(area, html('<area href="/" alt="Go">'))).toEqual([]);
    expect(run(area, html('<area href="/">'))[0]?.code).toBe("missing-name");
});

test("a Part with no role that requires a name is found by its element", () => {
    const figure: PartType[] = [
        { name: "root", element: "figure", nameRequired: true },
    ];

    expect(
        run(figure, html('<figure aria-label="Sales by month"></figure>')),
    ).toEqual([]);
    expect(run(figure, html("<div></div>"))).toEqual([
        {
            code: "missing-control",
            message: 'Card: Part "root" was not found as <figure>.',
        },
    ]);
});

test.each([
    ["heading", "h1", "<h1>Title</h1>"],
    ["heading", "h2", "<h2>Title</h2>"],
    ["heading", "h3", "<h3>Title</h3>"],
    ["heading", "h4", "<h4>Title</h4>"],
    ["heading", "h5", "<h5>Title</h5>"],
    ["heading", "h6", "<h6>Title</h6>"],
    ["button", "button", "<button>Go</button>"],
    ["link", "a", '<a href="/">Go</a>'],
    ["link", "area", '<map><area href="/" alt="Go"></map>'],
    ["article", "article", "<article>x</article>"],
    ["complementary", "aside", "<aside>x</aside>"],
    ["main", "main", "<main>x</main>"],
    ["navigation", "nav", "<nav>x</nav>"],
    ["region", "section", '<section aria-label="Plans">x</section>'],
    ["form", "form", '<form aria-label="Sign in">x</form>'],
    ["banner", "header", "<header>x</header>"],
    ["contentinfo", "footer", "<footer>x</footer>"],
    ["list", "ul", "<ul><li>x</li></ul>"],
    ["list", "ol", "<ol><li>x</li></ol>"],
    ["list", "menu", "<menu><li>x</li></menu>"],
    ["listitem", "li", "<ul><li>x</li></ul>"],
    ["table", "table", "<table><tr><td>x</td></tr></table>"],
    ["row", "tr", "<table><tr><td>x</td></tr></table>"],
    ["cell", "td", "<table><tr><td>x</td></tr></table>"],
    ["columnheader", "th", "<table><tr><th>x</th></tr></table>"],
    ["rowheader", "th", '<table><tr><th scope="row">x</th></tr></table>'],
    ["rowgroup", "thead", "<table><thead><tr><th>x</th></tr></thead></table>"],
    ["rowgroup", "tbody", "<table><tbody><tr><td>x</td></tr></tbody></table>"],
    ["rowgroup", "tfoot", "<table><tfoot><tr><td>x</td></tr></tfoot></table>"],
    ["caption", "caption", "<table><caption>x</caption></table>"],
    ["img", "img", '<img alt="Chart">'],
    ["img", "img", "<img>"],
    ["presentation", "img", '<img alt="">'],
    ["separator", "hr", "<hr>"],
    ["progressbar", "progress", "<progress></progress>"],
    ["meter", "meter", "<meter></meter>"],
    ["status", "output", "<output>x</output>"],
    ["paragraph", "p", "<p>x</p>"],
    ["blockquote", "blockquote", "<blockquote>x</blockquote>"],
    ["figure", "figure", "<figure>x</figure>"],
    ["dialog", "dialog", "<dialog></dialog>"],
    ["group", "fieldset", "<fieldset>x</fieldset>"],
    ["group", "details", "<details>x</details>"],
    ["option", "option", "<select><option>x</option></select>"],
    ["combobox", "select", "<select><option>x</option></select>"],
    ["listbox", "select", "<select multiple><option>x</option></select>"],
    ["listbox", "select", '<select size="3"><option>x</option></select>'],
    ["textbox", "textarea", "<textarea></textarea>"],
    ["button", "input", '<input type="button">'],
    ["button", "input", '<input type="submit">'],
    ["button", "input", '<input type="reset">'],
    ["button", "input", '<input type="IMAGE" alt="Go">'],
    ["checkbox", "input", '<input type="checkbox">'],
    ["radio", "input", '<input type="radio">'],
    ["slider", "input", '<input type="range">'],
    ["spinbutton", "input", '<input type="number">'],
    ["searchbox", "input", '<input type="search">'],
    ["textbox", "input", '<input type="email">'],
    ["textbox", "input", "<input>"],
    ["search", "search", "<search>x</search>"],
    ["code", "code", "<code>x</code>"],
    ["emphasis", "em", "<em>x</em>"],
    ["strong", "strong", "<strong>x</strong>"],
    ["deletion", "del", "<del>x</del>"],
    ["insertion", "ins", "<ins>x</ins>"],
    ["subscript", "sub", "<sub>x</sub>"],
    ["superscript", "sup", "<sup>x</sup>"],
    ["time", "time", "<time>x</time>"],
    ["mark", "mark", "<mark>x</mark>"],
    ["math", "math", "<math><mi>x</mi></math>"],
    ["deletion", "s", "<s>x</s>"],
    ["term", "dfn", "<dfn>x</dfn>"],
    ["term", "dt", "<dl><dt>x</dt><dd>y</dd></dl>"],
    ["definition", "dd", "<dl><dt>x</dt><dd>y</dd></dl>"],
    ["group", "address", "<address>x</address>"],
    ["group", "hgroup", "<hgroup><p>x</p></hgroup>"],
    [
        "group",
        "optgroup",
        '<select><optgroup label="x"><option>y</option></optgroup></select>',
    ],
    ["rowheader", "th", "<table><tr><th>x</th><td>y</td></tr></table>"],
    ["columnheader", "th", "<table><tr><td></td><th>x</th></tr></table>"],
    ["rowheader", "th", '<table><tr><th scope="ROW">x</th></tr></table>'],
    ["rowheader", "th", '<table><tr><th scope="rowgroup">x</th></tr></table>'],
    ["img", "img", '<img alt="" aria-label="Chart">'],
    [
        "complementary",
        "aside",
        '<article><aside aria-label="Notes">x</aside></article>',
    ],
])(
    "a Part with role %s drawn as <%s> needs no role attribute (%s)",
    (role, element, markup) => {
        const parts: PartType[] = [{ name: "root", element, role }];
        const host = html(markup);
        document.body.append(host);

        try {
            expect(run(parts, host)).toEqual([]);
        } finally {
            host.remove();
        }
    },
);

test("a tag with no role of its own, or one that needs a name, does not give a role", () => {
    /**
     * Returns the finding codes for a root Part with `role`, with `markup` in
     * the document.
     */
    const needs = (role: string, markup: string) => {
        const host = html(markup);
        document.body.append(host);

        try {
            return run([{ name: "root", element: "div", role }], host).map(
                (item) => item.code,
            );
        } finally {
            host.remove();
        }
    };

    expect(needs("region", "<section>x</section>")).toEqual(["wrong-role"]);
    expect(needs("form", "<form>x</form>")).toEqual(["wrong-role"]);
    expect(needs("link", "<a>x</a>")).toEqual(["wrong-role"]);
    expect(needs("link", "<area>")).toEqual(["wrong-role"]);
    expect(needs("textbox", '<input type="hidden">')).toEqual(["wrong-role"]);
    expect(needs("group", "<div>x</div>")).toEqual(["wrong-role"]);
    expect(needs("banner", "<article><header>x</header></article>")).toEqual([
        "wrong-role",
    ]);
    expect(needs("contentinfo", "<main><footer>x</footer></main>")).toEqual([
        "wrong-role",
    ]);
    expect(
        needs("banner", "<article><div><header>x</header></div></article>"),
    ).toEqual(["wrong-role"]);
    expect(
        needs("rowheader", '<table><tr><th scope="col">x</th></tr></table>'),
    ).toEqual(["wrong-role"]);
    expect(
        needs(
            "combobox",
            '<input type="range" list="l"><datalist id="l"></datalist>',
        ),
    ).toEqual(["wrong-role"]);
    expect(
        needs("complementary", "<article><aside>x</aside></article>"),
    ).toEqual(["wrong-role"]);
    expect(
        needs(
            "rowheader",
            '<table><tr><th scope="colgroup">x</th><td>y</td></tr></table>',
        ),
    ).toEqual(["wrong-role"]);
    expect(needs("heading", '<h2 role="presentation">x</h2>')).toEqual([
        "wrong-role",
    ]);
    expect(needs("heading", '<div role="heading">x</div>')).toEqual([]);
});

test("an input of an unknown type is a textbox", () => {
    const part: PartType[] = [
        { name: "root", element: "input", role: "textbox" },
    ];

    expect(run(part, html('<input type="foo">'))).toEqual([]);
    expect(run(part, html('<input type="TEXT">'))).toEqual([]);
    expect(run(part, html('<input type="hidden">'))[0]?.code).toBe("wrong-role");
});

test("a text-like input whose list names a datalist is a combobox", () => {
    const combo: PartType[] = [
        { name: "root", element: "input", role: "combobox" },
    ];
    const box: PartType[] = [
        { name: "root", element: "input", role: "textbox" },
    ];

    for (const type of ["text", "search", "tel", "url", "email", "foo", ""]) {
        const markup = `<input type="${type}" list="l"><datalist id="l"></datalist>`;

        expect(run(combo, html(markup))).toEqual([]);
    }

    expect(
        run(box, html('<input list="l"><datalist id="l"></datalist>'))[0]?.code,
    ).toBe("wrong-role");
    expect(run(box, html('<input list="nope">'))).toEqual([]);
    expect(run(box, html('<input list="l"><div id="l"></div>'))).toEqual([]);
    expect(
        run(
            [{ name: "root", element: "input", role: "checkbox" }],
            html('<input type="checkbox" list="l"><datalist id="l"></datalist>'),
        ),
    ).toEqual([]);

    const shadow = html("");
    shadow.attachShadow({ mode: "open" }).innerHTML = '<input list="l"><datalist id="l"></datalist>';
    const inner = shadow.shadowRoot as ShadowRoot;
    expect(run(combo, inner)).toEqual([]);

    const outside = html('<datalist id="l"></datalist>');
    document.body.append(outside);
    const lone = document.createElement("div");
    lone.attachShadow({ mode: "open" }).innerHTML = '<input list="l">';
    try {
        expect(run(box, lone.shadowRoot as ShadowRoot)).toEqual([]);
    } finally {
        outside.remove();
    }
});

test("a select size is read the way HTML reads an integer", () => {
    /** Returns a single `select` Part with `role`. */
    const part = (role: string): PartType[] => [
        { name: "root", element: "select", role },
    ];
    /** Whether `markup` passes the check for a `select` Part with `role`. */
    const found = (role: string, markup: string) =>
        run(part(role), html(markup)).length === 0;

    expect(found("listbox", '<select size="2abc"></select>')).toBe(true);
    expect(found("listbox", '<select size=" 3"></select>')).toBe(true);
    expect(found("listbox", '<select size="+2"></select>')).toBe(true);
    expect(found("combobox", '<select size="abc"></select>')).toBe(true);
    expect(found("combobox", '<select size="1x"></select>')).toBe(true);
    expect(found("combobox", '<select size="0"></select>')).toBe(true);
    expect(found("combobox", '<select size="-3"></select>')).toBe(true);
    expect(found("combobox", "<select></select>")).toBe(true);
    expect(found("listbox", '<select size="2" multiple></select>')).toBe(true);
});

test("a hyphenated role is compared as written", () => {
    const part: PartType[] = [
        { name: "root", element: "div", role: "doc-abstract" },
    ];

    expect(run(part, html('<div role="DOC-abstract"></div>'))).toEqual([]);
    expect(run(part, html('<div role="doc-credit"></div>'))).toHaveLength(1);
});

test("a Part is found inside an open shadow root, also the root's own", () => {
    const heading: PartType[] = [
        { name: "root", element: "div" },
        { name: "title", element: "h3", role: "heading", nameRequired: true },
    ];
    const host = document.createElement("div");
    host.attachShadow({ mode: "open" }).innerHTML = "<div><h3>Plan</h3></div>";

    expect(run(heading, host)).toEqual([]);

    const outer = document.createElement("section");
    outer.append(host);
    expect(run(heading, outer)).toEqual([]);

    const empty = document.createElement("div");
    empty.attachShadow({ mode: "open" }).innerHTML = "<div><h3></h3></div>";
    expect(run(heading, empty).map((finding) => finding.code)).toEqual([
        "missing-name",
    ]);
});

test("a Part with no role is not found by a longer tag", () => {
    const part: PartType[] = [
        { name: "root", element: "p", nameRequired: true },
    ];

    expect(run(part, html("<pre>x</pre>"))[0]?.code).toBe("missing-control");
});
