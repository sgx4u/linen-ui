import { expect, test } from "vitest";
import { applyBatch } from "../../../../page/batch.js";
import { pageCatalog } from "../../../../page/page-catalog.js";
import { createPageDocument } from "../../../../page/page-document.js";
import { defineComponent } from "../../../define-component.js";
import type { ComponentSpecType } from "../../../definition.type.js";
import { buttonInput, defineWith } from "../../../tests/definition-inputs.js";

/** Returns a spec of a static Badge with an enum Variant Prop. */
function badgeInput(): ComponentSpecType {
    return {
        name: "Badge",
        description: "Marks a state in a word or two.",
        pattern: "static",
        parts: { root: { element: "span" } },
        props: {
            label: { type: "text", required: true },
            variant: {
                type: "enum",
                values: ["neutral", "success", "danger"],
                default: "neutral",
            },
        },
        classes: {
            base: "inline-flex",
            variants: {
                variant: {
                    neutral: "bg-muted",
                    success: "bg-success",
                    danger: "bg-danger",
                },
            },
        },
    };
}

/** Returns a spec of a static image Component whose Part requires a name. */
function imageInput(): ComponentSpecType {
    return {
        name: "Picture",
        description: "Shows an image.",
        pattern: "static",
        parts: { root: { element: "img", role: "img", nameRequired: true } },
        props: {
            source: { type: "text", required: true },
            alt: { type: "text", required: true },
        },
        classes: {},
    };
}

/** A Button holds the static Components, and a Badge holds a Button. */
const catalog = pageCatalog([
    defineWith(buttonInput(), { children: ["Badge", "Picture"] }),
    defineWith(badgeInput(), { children: ["Button"] }),
    defineComponent(imageInput()),
]);

test("a Batch adds a static Node inside a Button, and it needs no name", () => {
    const page = createPageDocument({
        type: "Button",
        props: { label: "Inbox" },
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
                id: "n2",
            },
        ],
        catalog,
    });

    expect(added.result.ok).toBe(true);
    expect(added.document.nodes["n2"]?.props).toEqual({
        label: "New",
        variant: "neutral",
    });
});

test("a static Node can hold an interactive Node", () => {
    const page = createPageDocument({
        type: "Badge",
        props: { label: "Plan" },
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
                props: { label: "Upgrade" },
            },
        ],
        catalog,
    });

    expect(added.result.ok).toBe(true);
});

test("a static Node whose Part requires a name is named by its first required text Prop", () => {
    const page = createPageDocument({
        type: "Button",
        props: { label: "Profile" },
        catalog,
    });

    const unnamed = applyBatch({
        document: page,
        batch: [
            {
                op: "add",
                parent: page.root,
                index: 0,
                type: "Picture",
                props: { source: " ", alt: "A face" },
            },
        ],
        catalog,
    });

    expect(unnamed.result.ok).toBe(false);
    expect(JSON.stringify(unnamed.result)).toContain("Picture needs an accessible name");
});
