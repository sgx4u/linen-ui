import { conformanceOf } from "linen-ui";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { readsFromLeft } from "../../../../tests/reads-from-left.js";
import { mount } from "../../../../tests/mount.js";
import { fileTreeDefinition } from "../../core/file-tree-definition.js";
import { FileTree } from "../file-tree.js";

/** The words of every row that is drawn, in order. */
const rows = (): string[] =>
    [...document.querySelectorAll("[data-slot=tree-item-label]")].map(
        (row) => row.textContent,
    );

const row = (name: RegExp | string) => page.getByRole("treeitem", { name });

test("paths are folders first, then files by name with numbers in order", () => {
    const { host } = mount(
        <FileTree
            label="Files"
            files={[
                "b10.TS",
                "b2.png",
                "package.json",
                "LICENSE",
                "src/app/docs/page.md",
                "lib/a.ts",
            ]}
        />,
    );

    expect(rows()).toEqual([
        "lib",
        "a.ts",
        "src/app/docs",
        "page.md",
        "b2.png",
        "b10.TS",
        "LICENSE",
        "package.json",
    ]);
    expect(conformanceOf(fileTreeDefinition).run({ root: host })).toEqual([]);
});

test("a press on a folder opens or closes it, and on a file chooses it", async () => {
    const onSelect = vi.fn();
    mount(
        <FileTree
            label="Files"
            defaultSelected="src/a.ts"
            files={["src/a.ts", "src/b.ts"]}
            onSelect={onSelect}
        />,
    );
    const folder = row(/^src/);

    await expect.element(row("a.ts")).toHaveAttribute("aria-selected", "true");
    await userEvent.click(page.getByText("src"));
    await expect.element(folder).toHaveAttribute("aria-expanded", "false");
    // By the keys, too.
    (folder.element() as HTMLElement).focus();
    await userEvent.keyboard("{Enter}");
    await expect.element(folder).toHaveAttribute("aria-expanded", "true");
    await userEvent.keyboard("{ArrowLeft}");
    await expect.element(folder).toHaveAttribute("aria-expanded", "false");
    await userEvent.keyboard("{ArrowRight}");
    expect(onSelect).not.toHaveBeenCalled();

    await userEvent.click(page.getByText("b.ts"));
    expect(onSelect.mock.calls).toEqual([["src/b.ts"]]);
    await expect.element(row("b.ts")).toHaveAttribute("aria-selected", "true");
});

test("a controlled choice, and folders that start closed or each on its row", () => {
    const files = ["src/app/page.tsx", "docs/a.md"];
    const { redraw } = mount(
        <FileTree
            label="Files"
            files={files}
            selected="docs/a.md"
            defaultOpen="none"
        />,
    );
    expect(rows()).toEqual(["docs", "src/app"]);

    redraw(
        <FileTree
            key="some"
            label="Files"
            files={files}
            selected="docs/a.md"
            collapseSingle={false}
            defaultOpen={["docs", "src"]}
        />,
    );
    expect(rows()).toEqual(["docs", "a.md", "src", "app"]);
});

test("a changed file says what happened to it and how many lines", async () => {
    mount(
        <FileTree
            label="Changed files"
            files={[
                { path: "a.ts", status: "added", additions: 12 },
                { path: "b.ts", status: "deleted", deletions: 3 },
                { path: "c.ts" },
            ]}
        />,
    );

    await expect.element(row(/a\.ts.*\+12.*added/)).toBeVisible();
    await expect.element(row(/b\.ts.*−3.*deleted/)).toBeVisible();
    await expect.element(row("c.ts")).toBeVisible();
    const name = page.getByText("b.ts").element();
    expect(name.className).toContain("line-through");
});

test.each([
    { held: "its own", props: { defaultSelected: "a.ts" } },
    { held: "the parent's", props: { selected: "a.ts" } },
])(
    "a press on the chosen file tells its path again, when the choice is $held",
    async ({ props }) => {
        const onSelect = vi.fn();
        mount(
            <FileTree
                label="Files"
                files={["a.ts", "b.ts"]}
                onSelect={onSelect}
                {...props}
            />,
        );

        await userEvent.click(page.getByText("a.ts"));
        await userEvent.click(page.getByText("a.ts"));
        expect(onSelect.mock.calls).toEqual([["a.ts"], ["a.ts"]]);
        await userEvent.keyboard("{Enter}[Space]");
        expect(onSelect).toHaveBeenCalledTimes(4);
        await expect
            .element(row("a.ts"))
            .toHaveAttribute("aria-selected", "true");
    },
);

test("statusLabels are what a screen reader reads, and one left out is the status", async () => {
    mount(
        <FileTree
            label="Files"
            statusLabels={{ added: "nuevo" }}
            files={[
                { path: "a.ts", status: "added" },
                { path: "b.ts", status: "renamed" },
            ]}
        />,
    );

    await expect.element(row(/a\.ts.*nuevo/)).toBeVisible();
    await expect.element(row(/b\.ts.*renamed/)).toBeVisible();
});

test("a closed folder that was away comes back closed, whatever was pressed meanwhile", async () => {
    const draw = (files: readonly string[]) => (
        <FileTree label="Files" files={files} />
    );
    const { redraw } = mount(draw(["app/a.ts", "docs/b.md"]));
    await userEvent.click(page.getByText("docs"));
    redraw(draw(["app/a.ts"]));
    await userEvent.click(page.getByText("app"));
    redraw(draw(["app/a.ts", "docs/b.md"]));

    expect(rows()).toEqual(["app", "docs"]);
});

test("in a page read right to left a name starts with its dot", () => {
    const { host } = mount(
        <div dir="rtl">
            <FileTree
                label="Files"
                files={[
                    ".github/a.yml",
                    { path: ".gitignore" },
                    { path: ".env", status: "deleted" },
                ]}
            />
        </div>,
    );

    for (const name of [".github", ".gitignore", ".env"]) {
        expect(readsFromLeft(host, name)).toBe(true);
    }
});
