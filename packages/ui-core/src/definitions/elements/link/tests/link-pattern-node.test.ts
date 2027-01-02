import { expect, test } from "vitest";
import { applyBatch } from "../../../../page/batch.js";
import { pageCatalog } from "../../../../page/page-catalog.js";
import { createPageDocument } from "../../../../page/page-document.js";
import { defineComponent } from "../../../define-component.js";
import {
    badgeInput,
    buttonInput,
    defineWith,
    linkInput,
} from "../../../tests/definition-inputs.js";

/** Link and Button hold each other, and Link also holds a Badge. */
const catalog = pageCatalog([
    defineWith(linkInput(), { children: ["Button", "Link", "Badge"] }),
    defineWith(buttonInput(), { children: ["Link", "Button"] }),
    defineComponent(badgeInput()),
]);

test("a link Node needs its name", () => {
    expect(() =>
        createPageDocument({
            type: "Link",
            props: { label: " ", href: "/docs" },
            catalog,
        }),
    ).toThrow("Link needs an accessible name");
});

test("a link and a button cannot hold each other, nor a link a link", () => {
    for (const [parent, child, props] of [
        ["Link", "Button", { label: "Go" }],
        ["Button", "Link", { label: "Go", href: "/" }],
        ["Link", "Link", { label: "Go", href: "/" }],
    ] as const) {
        const page = createPageDocument({
            type: parent,
            props:
                parent === "Link"
                    ? { label: "Outer", href: "/" }
                    : { label: "Outer" },
            catalog,
        });

        const added = applyBatch({
            document: page,
            batch: [
                { op: "add", parent: page.root, index: 0, type: child, props },
            ],
            catalog,
        });

        expect(added.result.ok).toBe(false);
        expect(JSON.stringify(added.result)).toContain("interactive Nodes cannot be nested");
    }
});

test("a static Node may sit inside a link", () => {
    const page = createPageDocument({
        type: "Link",
        props: { label: "Inbox", href: "/inbox" },
        catalog,
    });

    const added = applyBatch({
        document: page,
        batch: [
            {
                op: "add",
                parent: page.root,
                index: 0,
                type: "Badge",
                props: { label: "New" },
            },
        ],
        catalog,
    });

    expect(added.result.ok).toBe(true);
});
