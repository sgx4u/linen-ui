import { expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { TreeView } from "../../../../elements/tree-view/react/tree-view.js";
import { TreeItemModule } from "../tree-item-module.js";
import { TreeViewModule } from "../tree-view-module.js";

const selected = (): NodeListOf<Element> =>
    document.querySelectorAll("[aria-selected=true]");

test("an item whose label is not words gets a value of its own", async () => {
    mount(
        <TreeView label="Files">
            <TreeItemModule label={<em>Sent</em>} />
        </TreeView>,
    );

    await userEvent.click(page.getByText("Sent"));

    expect(selected()).toHaveLength(1);
});

test("items nest, come before the children, and take Props for their Parts", () => {
    const { host } = mount(
        <TreeViewModule
            label="Files"
            defaultExpanded={["src"]}
            items={[
                {
                    value: "src",
                    label: "src",
                    triggerProps: { id: "row" },
                    contentProps: { id: "inside" },
                    items: [{ value: "main", label: "main.ts" }],
                },
                { value: "empty", label: "empty", items: [] },
            ]}
        >
            <TreeItemModule label="README.md" />
        </TreeViewModule>,
    );

    expect(host.querySelector("#row")?.textContent).toBe("src");
    expect(host.querySelector("#inside")?.textContent).toBe("main.ts");
    expect(host.querySelectorAll("[role=treeitem]")).toHaveLength(4);
    // The words of a label are the value of an item without one.
    expect(host.querySelector("[data-value='README.md']")).not.toBeNull();
    expect(host.querySelectorAll("[aria-expanded]")).toHaveLength(1);
});
