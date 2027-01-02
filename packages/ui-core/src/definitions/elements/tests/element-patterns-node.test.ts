import { expect, test } from "vitest";
import { applyBatch } from "../../../page/batch.js";
import { pageCatalog } from "../../../page/page-catalog.js";
import { createPageDocument } from "../../../page/page-document.js";
import { defineComponent } from "../../define-component.js";
import {
    badgeInput,
    buttonInput,
    defineWith,
    dialogInput,
} from "../../tests/definition-inputs.js";
import { elementPatterns, rejectsNested } from "../element-patterns.js";

const names = ["button", "dialog", "link", "static"] as const;

test("each pattern says whether it is interactive and what it rejects", () => {
    const interactive = Object.fromEntries(
        names.map((name) => [name, elementPatterns[name].interactive]),
    );

    expect(interactive).toEqual({
        button: true,
        dialog: true,
        link: true,
        static: false,
    });

    /** Lists the patterns that `parent` does not let a Node hold. */
    const rejected = (parent: (typeof names)[number]) =>
        names.filter((child) => rejectsNested(parent, child));

    expect(rejected("button")).toEqual(["button", "dialog", "link"]);
    expect(rejected("link")).toEqual(["button", "dialog", "link"]);
    expect(rejected("dialog")).toEqual([]);
    expect(rejected("static")).toEqual([]);
});

const catalog = pageCatalog([
    defineWith(buttonInput(), { children: ["Dialog", "Badge"] }),
    defineWith(dialogInput(), { children: ["Button", "Badge"] }),
    defineComponent(badgeInput()),
]);

/** Whether a Batch that adds `child` to a `parent` root Node is accepted. */
function addTo(
    parent: string,
    child: string,
    props: Record<string, unknown>,
): boolean {
    const page = createPageDocument({
        type: parent,
        props: parent === "Dialog" ? { title: "Sure?" } : { label: "Outer" },
        catalog,
    });

    return applyBatch({
        document: page,
        batch: [{ op: "add", parent: page.root, index: 0, type: child, props }],
        catalog,
    }).result.ok;
}

test("a button holds no dialog, and a dialog holds a button", () => {
    expect(addTo("Button", "Dialog", { title: "Sure?" })).toBe(false);
    expect(addTo("Button", "Badge", { label: "New" })).toBe(true);
    expect(addTo("Dialog", "Button", { label: "Yes" })).toBe(true);
});
