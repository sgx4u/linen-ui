import { createElement, createRef } from "react";
import type { CSSProperties, ReactElement, ReactNode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { flushSync } from "react-dom";
import {
    conformanceOf,
    applyBatch,
    createPageDocument,
    createPageHistory,
    pageCatalog,
    pageComponent,
    undoBatch,
} from "@linen-ui/core";
import type { PageCatalogType, PageDocumentType } from "@linen-ui/core";
import { expect, test, vi } from "vitest";
import { Button } from "@linen-ui/components/elements/button/react/button";
import type { ButtonPropsType } from "@linen-ui/components/elements/button/react/button";
import {
    buttonDefinition,
    dialogDefinition,
    stackDefinition,
} from "@linen-ui/components/core";
import { DialogModule } from "@linen-ui/components/modules/dialog-module/react/dialog-module";
import type { DialogModulePropsType } from "@linen-ui/components/modules/dialog-module/react/dialog-module";
import type { DialogHandleType } from "@linen-ui/components/elements/dialog/react/dialog";
import { Dialog } from "@linen-ui/components/elements/dialog/react/dialog";
import {
    DialogClose,
    DialogContent,
    DialogTitle,
    DialogTrigger,
} from "@linen-ui/components/elements/dialog/react/dialog-parts";
import { Stack } from "@linen-ui/components/elements/stack/react/stack";
import { renderPage } from "../render-page.js";
import type { PageRegistryType } from "../render-page.js";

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

test("a Batch updates the changed Node and leaves the other in place", () => {
    const page = pageWithButtons();
    const handle = createRef<DialogHandleType>();
    const registry = registryWith(handle);

    const view = mount(
        renderPage({ document: page, registry: registry }).element,
    );

    try {
        const kept = view.host.querySelector("[data-ui-node='n2'] button");
        expect(kept?.textContent).toBe("Stay");
        const edited = applyBatch({
            document: page,
            batch: [{ op: "update", id: "n3", props: { label: "Next" } }],
            catalog,
        });

        expect(edited.result.ok).toBe(true);

        flushSync(() => {
            view.root.render(
                renderPage({ document: edited.document, registry: registry })
                    .element,
            );
        });

        expect(view.host.querySelector("[data-ui-node='n2'] button")).toBe(
            kept,
        );
        expect(
            view.host.querySelector("[data-ui-node='n3'] button")?.textContent,
        ).toBe("Next");

        const opener = handle.current?.opener ?? null;
        expect(opener).not.toBeNull();

        expect(
            conformanceOf(dialogDefinition).run({
                root: view.host,
                dialog: {
                    pipeline: handle.current?.pipeline ?? missingPipeline(),
                    opener: opener ?? document.body,
                },
            }),
        ).toEqual([]);
    } finally {
        view.unmount();
    }
});

test("a moved Node and the one it passes keep their elements", () => {
    const page = pageWithButtons();
    const registry = registryWith(createRef<DialogHandleType>());
    const view = mount(renderPage({ document: page, registry }).element);

    try {
        const [stay, go] = view.host.querySelectorAll("dialog [data-ui-node] button");
        const moved = applyBatch({
            document: page,
            batch: [{ op: "move", id: "n3", parent: page.root, index: 0 }],
            catalog,
        });
        expect(moved.result.ok).toBe(true);

        flushSync(() => {
            view.root.render(
                renderPage({ document: moved.document, registry }).element,
            );
        });

        const after = view.host.querySelectorAll("dialog [data-ui-node] button");
        expect([...after].map((button) => button.textContent)).toEqual([
            "Go",
            "Stay",
        ]);
        expect(after[0]).toBe(go);
        expect(after[1]).toBe(stay);
    } finally {
        view.unmount();
    }
});

test("a Dialog Node in the browser matches the hand-composed Parts", () => {
    const page = pageWithButtons();
    const registry = registryWith(createRef<DialogHandleType>());
    // One at a time: a second open Dialog would take focus from the
    // first and dismiss it.
    const rendered = mount(
        renderPage({ document: page, registry: registry }).element,
    );
    let fromPage: string;

    try {
        const body = rendered.host.querySelectorAll("dialog [data-ui-node]");
        expect([...body].map((node) => node.textContent)).toEqual([
            "Stay",
            "Go",
        ]);
        expect(rendered.host.querySelector("dialog")?.open).toBe(true);
        fromPage = withoutIds(rendered.host);
    } finally {
        rendered.unmount();
    }

    const composed = mount(
        createElement(
            "div",
            { "data-ui-node": page.root, style: { display: "contents" } },
            createElement(
                Dialog,
                { defaultOpen: true },
                createElement(DialogTrigger, null, "Open"),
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
                        createElement(Button, null, "Stay"),
                    ),
                    createElement(
                        "div",
                        {
                            "data-ui-node": "n3",
                            style: { display: "contents" },
                        },
                        createElement(Button, null, "Go"),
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

    try {
        expect(composed.host.querySelector("dialog")?.open).toBe(true);
        expect(withoutIds(composed.host)).toBe(fromPage);
    } finally {
        composed.unmount();
    }
});

test("a Batch sets the description that describes the dialog", () => {
    const page = pageWithButtons();
    const edited = applyBatch({
        document: page,
        batch: [{ op: "update", id: page.root, props: { description: "Why" } }],
        catalog,
    });

    expect(edited.result.ok).toBe(true);

    const view = mount(
        renderPage({
            document: edited.document,
            registry: registryWith(createRef<DialogHandleType>()),
        }).element,
    );

    try {
        const dialog = view.host.querySelector("dialog");
        const id = dialog?.getAttribute("aria-describedby") ?? "";
        expect(document.getElementById(id)?.textContent).toBe("Why");
    } finally {
        view.unmount();
    }
});

/**
 * The inner HTML of `host` with `id`, `aria-labelledby` and
 * `aria-describedby` emptied, so generated ids do not tell two renders
 * apart.
 */
function withoutIds(host: HTMLElement): string {
    return host.innerHTML.replace(
        /(id|aria-labelledby|aria-describedby)="[^"]*"/g,
        '$1=""',
    );
}

/** An open Dialog page holding the Buttons Stay (`n2`) and Go (`n3`). */
function pageWithButtons(): PageDocumentType {
    const page = createPageDocument({
        type: "Dialog",
        props: { title: "Confirm", defaultOpen: true },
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
                props: { label: "Stay" },
                id: "n2",
            },
            {
                op: "add",
                parent: page.root,
                index: 1,
                type: "Button",
                props: { label: "Go" },
                id: "n3",
            },
        ],
        catalog,
    });

    expect(added.result.ok).toBe(true);

    return added.document;
}

/** A registry of Button and Dialog whose Dialog fills `handle`. */
function registryWith(handle: {
    current: DialogHandleType | null;
}): PageRegistryType {
    return {
        Button(props) {
            return createElement(Button, props as ButtonPropsType);
        },
        Dialog(props) {
            return createElement(DialogModule, {
                ...(props as DialogModulePropsType),
                ref: handle,
            });
        },
    };
}

/** Draws `node` into a new host in the body; `unmount` takes both away. */
function mount(node: ReactElement): {
    host: HTMLElement;
    root: ReturnType<typeof createRoot>;
    unmount: () => void;
} {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);

    flushSync(() => {
        root.render(node);
    });

    return {
        host,
        root,
        unmount() {
            root.unmount();
            host.remove();
        },
    };
}

/** Throws, where the handle of the Dialog has no pipeline to give. */
function missingPipeline(): DialogHandleType["pipeline"] {
    throw new Error("the dialog pipeline was missing");
}

test("a document at the deepest allowed level renders, with every id on a host element", () => {
    const depth = 256;
    const nodes: Record<string, PageDocumentType["nodes"][string]> = {};

    for (let level = 1; level <= depth; level += 1) {
        const id = `n${String(level)}`;
        nodes[id] = {
            id,
            type: "Box",
            props: {},
            children: level === depth ? [] : [`n${String(level + 1)}`],
        };
    }

    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    flushSync(() => {
        root.render(
            renderPage({
                document: { root: "n1", nodes },
                registry: {
                    Box: (props) =>
                        createElement("div", null, props["children"] as never),
                },
            }).element,
        );
    });

    try {
        expect(host.querySelectorAll("[data-ui-node]").length).toBe(depth);
        expect(host.querySelector('[data-ui-node="n256"]')).not.toBeNull();
    } finally {
        root.unmount();
        host.remove();
    }
});

test("setStyle reaches the element of the Component, over its own classes, and follows the Theme", () => {
    const sheet = document.createElement("style");
    // Tailwind CSS writes its classes in this layer.
    sheet.textContent = `:root { --ink-dark: rgb(0 0 0); --space-4: 16px }
        .dark { --ink-dark: rgb(255 255 255) }
        @layer utilities { .flex { display: flex } .gap-4 { gap: 1px } }`;
    document.head.append(sheet);

    const styled = pageCatalog([stackDefinition, buttonDefinition], {
        styles: { Stack: ["gap", "backgroundColor"] },
        tokens: ["space.4", "color.ink-dark"],
    });
    const registry: PageRegistryType = {
        Stack: (props) => createElement(Stack, props),
        Button: (props) => createElement(Button, props as ButtonPropsType),
    };
    const page = applyBatch({
        document: createPageDocument({ type: "Stack", catalog: styled }),
        catalog: styled,
        batch: [
            {
                op: "add",
                parent: "n1",
                index: 0,
                type: "Button",
                props: { label: "Save" },
            },
        ],
    }).document;
    const history = createPageHistory(4);
    const edited = applyBatch({
        document: page,
        catalog: styled,
        history,
        origin: "user",
        batch: [
            {
                op: "setStyle",
                id: "n1",
                styles: { gap: "space.4", backgroundColor: "color.ink-dark" },
            },
        ],
    });
    expect(edited.result.ok).toBe(true);

    const view = mount(renderPage({ document: page, registry }).element);
    /** Draws `next` in the same root. */
    const draw = (next: PageDocumentType): void => {
        flushSync(() => {
            view.root.render(renderPage({ document: next, registry }).element);
        });
    };

    try {
        const stack = view.host.querySelector(".flex") as HTMLElement;
        const button = view.host.querySelector("button") as HTMLElement;
        const look = getComputedStyle(stack);
        const buttonColor = getComputedStyle(button).backgroundColor;
        expect(look.gap).toBe("1px");

        draw(edited.document);

        // The same element: a style does not mount the Component again.
        expect(view.host.querySelector(".flex")).toBe(stack);
        expect(look.gap).toBe("16px");
        expect(look.backgroundColor).toBe("rgb(0, 0, 0)");
        expect(getComputedStyle(button).backgroundColor).toBe(buttonColor);

        document.documentElement.classList.add("dark");
        expect(look.backgroundColor).toBe("rgb(255, 255, 255)");

        draw(
            undoBatch({
                document: edited.document,
                history: edited.history ?? history,
            }).document,
        );
        expect(look.gap).toBe("1px");
        expect(view.host.querySelector("style")).toBeNull();
    } finally {
        document.documentElement.classList.remove("dark");
        view.unmount();
        sheet.remove();
    }
});

test("a Node is laid out by its parent, as the same component is in JSX", () => {
    /** A Component of one element with this style. */
    const box = (style: CSSProperties) => (props: Record<string, unknown>) =>
        createElement("div", { style }, props["children"] as ReactNode);
    const { element } = renderPage({
        document: {
            root: "n1",
            nodes: {
                n1: { id: "n1", type: "Row", props: {}, children: ["n2"] },
                n2: { id: "n2", type: "Bar", props: {}, children: [] },
            },
        },
        registry: {
            Row: box({ display: "flex", width: 400, height: 50 }),
            Bar: box({ width: "100%", height: "100%" }),
        },
    });
    const { host, unmount } = mount(element);
    const bar = host.querySelector('[data-ui-node="n2"] > div') as HTMLElement;

    expect([bar.offsetWidth, bar.offsetHeight]).toEqual([400, 50]);
    unmount();
});

test("a styled server page comes alive in place, without a complaint", async () => {
    const complain = vi
        .spyOn(console, "error")
        .mockImplementation(() => undefined);
    const onRecoverableError = vi.fn();
    const page = pageWithButtons();
    const save = page.nodes["n2"] as PageDocumentType["nodes"][string];
    const { element, unknown } = renderPage({
        document: {
            ...page,
            nodes: {
                ...page.nodes,
                n2: {
                    ...save,
                    style: { gap: "space.4" },
                    children: ["n4"],
                },
                n4: { id: "n4", type: "Widget", props: {}, children: [] },
            },
        },
        registry: {
            ...registryWith(createRef<DialogHandleType>()),
            Button: (props) =>
                createElement("section", null, props["children"] as ReactNode),
        },
    });
    const host = document.createElement("div");
    host.innerHTML = renderToString(element);
    document.body.append(host);
    const drawn = host.querySelector("section") as HTMLElement;
    const root = hydrateRoot(host, element, { onRecoverableError });

    try {
        await expect.poll(() => host.querySelector("dialog")?.open).toBe(true);
        expect(unknown).toEqual(["Widget"]);
        expect(host.querySelector("section")).toBe(drawn);
        expect(onRecoverableError).not.toHaveBeenCalled();
        expect(complain).not.toHaveBeenCalled();
    } finally {
        root.unmount();
        host.remove();
        complain.mockRestore();
    }
});

test("a Token the theme does not have leaves the property without a value", () => {
    const { host, unmount } = mount(
        renderPage({
            document: {
                root: "n1",
                nodes: {
                    n1: {
                        id: "n1",
                        type: "Box",
                        props: {},
                        children: [],
                        style: { paddingTop: "space.missing" },
                    },
                },
            },
            registry: {
                Box: () => createElement("section", { className: "padded" }),
            },
        }).element,
    );
    const sheet = document.createElement("style");
    sheet.textContent = "@layer utilities { .padded { padding: 8px } }";
    document.head.append(sheet);

    try {
        const box = host.querySelector("section") as HTMLElement;
        expect(getComputedStyle(box).paddingTop).toBe("0px");
        expect(getComputedStyle(box).paddingBottom).toBe("8px");
    } finally {
        unmount();
        sheet.remove();
    }
});
