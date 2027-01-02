import { expect, test } from "vitest";
import { createPageDocument, pageCatalog } from "linen-ui";
import {
    sidebarClassName,
    sidebarDefinition,
    sidebarPanelClassName,
    sidebarPartClassName,
} from "../sidebar-definition.js";
import fixture from "./sidebar.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(sidebarDefinition.schema).toEqual(fixture.schema);
});

test("a page takes a shortcut, or an empty text for none", () => {
    const catalog = pageCatalog([sidebarDefinition]);
    /** The shortcut of a new page that is a Sidebar. */
    const stored = (shortcut: string): unknown => {
        const { root, nodes } = createPageDocument({
            type: "Sidebar",
            props: { links: ["Home"], shortcut },
            catalog,
        });

        return nodes[root]?.props["shortcut"];
    };

    expect(stored("")).toBe("");
    expect(stored("Ctrl+B")).toBe("Ctrl+B");
    expect(() => stored("Cmd+B")).toThrow('Sidebar.shortcut expects a shortcut, such as "mod+k"');
});

test("the variant and side set the column, the line and the width folded", () => {
    const end = sidebarClassName({ side: "end", variant: "floating" });
    expect(end).toContain("order-last");
    expect(end).toContain("data-[collapsed=offcanvas]:w-0");
    expect(end).not.toContain("data-[collapsed=icon]:w-(--sidebar-collapsed-width)");
    expect(
        sidebarPanelClassName({ side: "end", variant: "sidebar" }).split(" "),
    ).toContain("border-s");
    expect(sidebarPartClassName("menuButton")).toContain("data-active:");
});
