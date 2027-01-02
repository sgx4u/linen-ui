import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
    applyBatch,
    createPageDocument,
    createPageHistory,
    pageComponent,
    undoBatch,
} from "@linen-ui/core";
import type { PageCatalogType, PageDocumentType } from "@linen-ui/core";
import { expect, test } from "vitest";
import { Button } from "@linen-ui/components/elements/button/react/button";
import type { ButtonPropsType } from "@linen-ui/components/elements/button/react/button";
import { buttonDefinition, dialogDefinition } from "@linen-ui/components/core";
import { DialogModule } from "@linen-ui/components/modules/dialog-module/react/dialog-module";
import type { DialogModulePropsType } from "@linen-ui/components/modules/dialog-module/react/dialog-module";
import { Dialog } from "@linen-ui/components/elements/dialog/react/dialog";
import {
    DialogClose,
    DialogContent,
    DialogTitle,
    DialogTrigger,
} from "@linen-ui/components/elements/dialog/react/dialog-parts";
import { renderPage } from "../render-page.js";
import type { PageRegistryType } from "../render-page.js";

const registry: PageRegistryType = {
    Button(props) {
        return createElement(Button, props as ButtonPropsType);
    },
    Dialog(props) {
        return createElement(DialogModule, props as DialogModulePropsType);
    },
};

const catalog: PageCatalogType = {
    components: {
        Button: pageComponent(buttonDefinition),
        Dialog: pageComponent(dialogDefinition),
    },
    children: {
        Button: [],
        Dialog: ["Button", "Dialog"],
    },
};

test("a page matches the hand-written Button and Dialog", () => {
    const page = documentWithButton();

    const rendered = renderToStaticMarkup(
        renderPage({ document: page, registry: registry }).element,
    );

    const root = page.nodes[page.root];
    const child = page.nodes["n2"];
    expect(root).toBeDefined();
    expect(child).toBeDefined();

    const written = renderToStaticMarkup(
        createElement(
            "div",
            { "data-ui-node": page.root, style: { display: "contents" } },
            createElement(
                DialogModule,
                root?.props as DialogModulePropsType,
                createElement(
                    "div",
                    { "data-ui-node": "n2", style: { display: "contents" } },
                    createElement(Button, child?.props as ButtonPropsType),
                ),
            ),
        ),
    );

    expect(rendered).toBe(written);
    expect(rendered).toContain('data-ui-node="n1"');
    expect(rendered).toContain('data-ui-node="n2"');
    expect(rendered).toContain(">Save</button>");
    expect(page).toEqual(documentWithButton());
});

test("a Dialog Node renders the same markup as the hand-composed Parts", () => {
    const page = documentWithButton({ triggerLabel: "Review" });
    const rendered = markup(page);

    const composed = renderToStaticMarkup(
        createElement(
            "div",
            { "data-ui-node": page.root, style: { display: "contents" } },
            createElement(
                Dialog,
                { defaultOpen: true },
                createElement(DialogTrigger, null, "Review"),
                createElement(
                    DialogContent,
                    null,
                    createElement(
                        DialogTitle,
                        { className: "pe-10" },
                        "Confirm",
                    ),
                    createElement(
                        "div",
                        {
                            "data-ui-node": "n2",
                            style: { display: "contents" },
                        },
                        createElement(
                            Button,
                            { variant: "outline", size: "lg" },
                            "Save",
                        ),
                    ),
                    createElement(DialogClose, {
                        variant: "ghost",
                        size: "icon-sm",
                        className: "absolute inset-e-4 top-4",
                    }),
                ),
            ),
        ),
    );

    expect(rendered).toBe(composed);
    expect(rendered).toMatch(/<dialog[^>]*>.*data-ui-node="n2".*<\/dialog>/);
});

test("a Dialog Node without a title is rejected, and so is an unknown Prop", () => {
    const page = documentWithButton();

    const untitled = applyBatch({
        document: page,
        batch: [
            {
                op: "add",
                parent: page.root,
                index: 1,
                type: "Dialog",
                props: { triggerLabel: "More" },
                id: "n3",
            },
        ],
        catalog,
    });

    expect(untitled.result.ok).toBe(false);
    expect(untitled.document).toEqual(page);

    const unknown = applyBatch({
        document: page,
        batch: [
            {
                op: "update",
                id: page.root,
                props: { subtitle: "Details" },
            },
        ],
        catalog,
    });

    expect(unknown.result.ok).toBe(false);
});

test("undo after a Batch renders the earlier page", () => {
    const page = documentWithButton();
    const history = createPageHistory(4);

    const edited = applyBatch({
        document: page,
        batch: [{ op: "update", id: "n2", props: { label: "Later" } }],
        catalog,
        history,
        origin: "user",
    });

    expect(edited.result.ok).toBe(true);
    expect(markup(edited.document)).toContain(">Later</button>");

    const restored = undoBatch({
        document: edited.document,
        history: edited.history ?? history,
    });

    expect(restored.result.ok).toBe(true);
    expect(markup(restored.document)).toBe(markup(page));
});

test("an unknown type and a missing child are placeholders", () => {
    const page: PageDocumentType = {
        root: "n1",
        nodes: {
            n1: {
                id: "n1",
                type: "Widget",
                props: {},
                children: ["n9", "n2"],
            },
            n2: { id: "n2", type: "Widget", props: {}, children: [] },
        },
    };

    const result = renderPage({ document: page, registry: registry });
    const html = renderToStaticMarkup(result.element);
    expect(html).toContain("Unknown component: Widget");
    expect(html).toContain("Unknown component: n9");
    expect(html).toContain('data-ui-node="n1"');
    expect(html).toContain('data-ui-node="n9"');
    expect(result.unknown).toEqual(["Widget", "n9", "Widget"]);
});

test("a cyclic document throws a clear Error instead of hanging", () => {
    const loop: PageDocumentType = {
        root: "n1",
        nodes: {
            n1: { id: "n1", type: "Button", props: {}, children: ["n2"] },
            n2: { id: "n2", type: "Button", props: {}, children: ["n1"] },
        },
    };
    const self: PageDocumentType = {
        root: "n1",
        nodes: {
            n1: { id: "n1", type: "Button", props: {}, children: ["n1"] },
        },
    };

    expect(() => renderPage({ document: loop, registry })).toThrow('The Page document has a cycle at node "n1".');
    expect(() => renderPage({ document: self, registry })).toThrow("has a cycle");
});

/**
 * A Dialog page titled Confirm and open, with `props` merged over, holding
 * a large outline Save Button (`n2`).
 */
function documentWithButton(
    props: Readonly<Record<string, unknown>> = {},
): PageDocumentType {
    const page = createPageDocument({
        type: "Dialog",
        props: { title: "Confirm", defaultOpen: true, ...props },
        catalog,
    });
    const added = applyBatch({
        document: page,
        batch: [
            {
                op: "add",
                parent: page.root,
                index: 0,
                type: "Button",
                props: { label: "Save", variant: "outline", size: "lg" },
                id: "n2",
            },
        ],
        catalog,
    });

    expect(added.result.ok).toBe(true);

    return added.document;
}

/** The server markup of `document`, drawn with the test registry. */
function markup(document: PageDocumentType): string {
    return renderToStaticMarkup(
        renderPage({ document: document, registry: registry }).element,
    );
}

test("a document that carries lastId renders the same, and a no-op Batch keeps the document", () => {
    const page = createPageDocument({
        type: "Dialog",
        props: { title: "Confirm", defaultOpen: true },
        catalog,
    });
    // A default id makes the document keep `lastId` next to `root` and `nodes`.
    const added = applyBatch({
        document: page,
        batch: [
            {
                op: "add",
                parent: page.root,
                index: 0,
                type: "Button",
                props: { label: "Save" },
            },
        ],
        catalog,
    });

    expect(added.result.ok).toBe(true);
    expect(typeof added.document.lastId).toBe("number");
    const { lastId: dropped, ...bare } = added.document;
    expect(dropped).toBeDefined();
    expect(markup(added.document)).toBe(markup(bare));

    const same = applyBatch({
        document: added.document,
        batch: [{ op: "update", id: page.root, props: { title: "Confirm" } }],
        catalog,
    });

    expect(same.result.ok).toBe(true);
    expect(same.document).toBe(added.document);
    expect(same.result.ok ? same.result.changed : undefined).toEqual({});
});

test("undo with a catalog checks the document it would leave", () => {
    const page = documentWithButton();
    const history = createPageHistory(4);
    const edited = applyBatch({
        document: page,
        batch: [{ op: "update", id: "n2", props: { label: "Later" } }],
        catalog,
        history,
        origin: "user",
    });

    const restored = undoBatch({
        document: edited.document,
        history: edited.history ?? history,
        catalog,
    });

    expect(restored.result.ok).toBe(true);
    expect(markup(restored.document)).toBe(markup(page));
});

test("a type or an id that is a name every object has is unknown, not a crash", () => {
    /** A Node of `type` with no Props. */
    const node = (id: string, type: string, children: string[] = []) => ({
        id,
        type,
        props: {},
        children,
    });
    const document = {
        root: "a",
        nodes: {
            a: node("a", "constructor", ["b", "toString"]),
            b: node("b", "__proto__"),
        },
    } as unknown as PageDocumentType;

    const drawn = renderPage({ document, registry });

    expect(drawn.unknown).toEqual(["constructor", "__proto__", "toString"]);
    expect(renderToStaticMarkup(drawn.element)).toContain("Unknown component: constructor");
});

test("a document that is not a tree, or is too deep, throws by name", () => {
    /** A Button Node whose label is its id. */
    const node = (id: string, children: string[] = []) => ({
        id,
        type: "Button",
        props: { label: id },
        children,
    });
    const twice = {
        root: "a",
        nodes: { a: node("a", ["b", "b"]), b: node("b") },
    } as unknown as PageDocumentType;
    const shared = {
        root: "a",
        nodes: {
            a: node("a", ["b", "c"]),
            b: node("b", ["d"]),
            c: node("c", ["d"]),
            d: node("d"),
        },
    } as unknown as PageDocumentType;

    expect(() => renderPage({ document: twice, registry })).toThrow('The Page document lists node "b" twice.');
    expect(() => renderPage({ document: shared, registry })).toThrow('The Page document lists node "d" twice.');

    const nodes: Record<string, ReturnType<typeof node>> = {};
    for (let at = 0; at < 300; at += 1) {
        nodes[`n${at}`] = node(`n${at}`, at < 299 ? [`n${at + 1}`] : []);
    }
    const deep = { root: "n0", nodes } as unknown as PageDocumentType;

    expect(() => renderPage({ document: deep, registry })).toThrow("The Page document is deeper than 256 levels.");

    // `n44` is 256 levels above the last Node, and `n43` one more.
    const allowed = { root: "n44", nodes } as unknown as PageDocumentType;
    const past = { root: "n43", nodes } as unknown as PageDocumentType;
    expect(() => renderPage({ document: allowed, registry })).not.toThrow();
    expect(() => renderPage({ document: past, registry })).toThrow("The Page document is deeper than 256 levels.");
});

/** A page of one Button with `style`. */
function styledButton(style: Record<string, string>): PageDocumentType {
    return {
        root: "n1",
        nodes: {
            n1: {
                id: "n1",
                type: "Button",
                props: { label: "Save" },
                children: [],
                style,
            },
        },
    };
}

test("a style is in the server markup as the CSS variables of its Tokens", () => {
    const html = markup(
        styledButton({ backgroundColor: "color.tone.1", gap: "space.4" }),
    );
    const css = "background-color:var(--tone-1);gap:var(--space-4)";

    expect(html).toContain(
        `data-ui-node="n1" style="display:contents" data-ui-style="${css}"`,
    );
    expect(html).toContain(
        `<style>[data-ui-style="${css}"] > :not(style) { ${css} }</style>`,
    );
});

test.each([
    ["borderRadius", "radius", "border-radius:var(--radius)"],
    ["padding", "2xl", "padding:var(--2xl)"],
    ["padding", "_gap.2", "padding:var(--_gap-2)"],
    ["color", "color.text.on-dark", "color:var(--text-on-dark)"],
    ["color", "brand.color.1", "color:var(--brand-color-1)"],
    ["fontFamily", "font.sans", "font-family:var(--font-sans)"],
    ["border-top-color", "color.line", "border-top-color:var(--line)"],
    ["borderTopColor", "color.line", "border-top-color:var(--line)"],
])("the style %s of the Token %s is %s", (key, token, css) => {
    expect(markup(styledButton({ [key]: token }))).toContain(`{ ${css} }`);
});

test("a Node with no style, or with an empty one, gets no style element", () => {
    expect(markup(styledButton({}))).toBe(
        '<div data-ui-node="n1" style="display:contents">' +
            renderToStaticMarkup(createElement(Button, { label: "Save" })) +
            "</div>",
    );
});

test("a style of a stored document that is not a key and a Token name is not drawn", () => {
    const html = markup(
        styledButton({
            color: "red; } body { display: none",
            'gap:0"] {} body': "space.4",
            opacity: "calc(1)",
        }),
    );

    expect(html).not.toContain("<style>");
    expect(html).not.toContain("body");
});
