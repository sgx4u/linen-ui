import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { readsFromLeft } from "../../../../tests/reads-from-left.js";
import { stylePage } from "../../../../tests/style-page.js";
import { CodeBlockModule } from "../code-block-module.js";

test("each file has a tab, and the chosen one shows its code", async () => {
    const { host } = mount(
        <CodeBlockModule
            files={[
                { name: "a.ts", code: "let a;", markedLines: "1" },
                { name: "b.css", code: "a {}", language: "css" },
            ]}
            codeProps={{ controls: false, className: "own" }}
        />,
    );

    await expect
        .element(page.getByRole("tablist", { name: "Files" }))
        .toBeVisible();
    const first = page.getByRole("region", { name: "a.ts" });
    await expect.element(first).toHaveTextContent("let a;");
    await expect.element(first).toHaveClass("own");
    expect(host.querySelectorAll("mark")).toHaveLength(1);
    expect(host.querySelector('[data-slot="code-block-controls"]')).toBeNull();

    await userEvent.click(page.getByRole("tab", { name: "b.css" }));
    await expect
        .element(page.getByRole("region", { name: "b.css" }))
        .toHaveTextContent("a {}");
    await expect.element(first).not.toBeInTheDocument();
});

test("code alone is one block with no tab", () => {
    const { host } = mount(<CodeBlockModule code="let a;" language="ts" />);

    expect(host.querySelector("code")?.textContent).toBe("let a;");
    expect(host.querySelector("[role=tab]")).toBeNull();
});

test("the buttons in the header are for the chosen file, and keep their choice", async () => {
    const writeText = vi
        .spyOn(navigator.clipboard, "writeText")
        .mockResolvedValue();
    const onValueChange = vi.fn();
    const { host } = mount(
        <CodeBlockModule
            files={[
                { name: "a.ts", code: "let a;" },
                { name: "b.sh", code: "ls", language: "bash", icon: null },
            ]}
            onValueChange={onValueChange}
        />,
    );
    const header = host.querySelector('[data-slot="code-block-header"]');
    expect(header?.querySelectorAll("[role=tab] svg")).toHaveLength(1);

    await userEvent.click(page.getByRole("button", { name: "Wrap" }));
    await userEvent.click(page.getByRole("tab", { name: "b.sh" }));
    expect(onValueChange).toHaveBeenCalledWith("b.sh");
    expect(host.querySelector("pre")?.classList).toContain("whitespace-pre-wrap");
    await userEvent.click(page.getByRole("button", { name: "Copy" }));
    expect(writeText).toHaveBeenCalledWith("ls");
    writeText.mockRestore();
});

test("with controls of copy, the copy button is the only one", () => {
    const { host } = mount(
        <CodeBlockModule
            files={[{ name: "pnpm", code: "pnpm i", language: "bash" }]}
            codeProps={{ controls: "copy", defaultWrapped: true }}
        />,
    );

    expect(host.querySelectorAll("button[aria-label]")).toHaveLength(1);
    expect(host.querySelector("pre")?.classList).toContain("whitespace-pre-wrap");
});

test("the header has the font of the code", async () => {
    const { host } = mount(
        <CodeBlockModule
            files={[{ name: "a.ts", code: "let a;" }]}
            codeProps={{ font: "Georgia, serif" }}
            style={{ margin: 3 }}
        />,
    );
    const fontOf = (selector: string): string =>
        getComputedStyle(host.querySelector(selector) as Element).fontFamily;

    await expect.poll(() => fontOf("code")).toBe("Georgia, serif");
    expect(fontOf(".code-block")).toBe("Georgia, serif");
    expect((host.firstElementChild as HTMLElement).style.margin).toBe("3px");
});

test("no file, or a chosen name that no file has, leaves nothing to copy", async () => {
    const writeText = vi
        .spyOn(navigator.clipboard, "writeText")
        .mockResolvedValue();
    const { host, redraw } = mount(<CodeBlockModule files={[]} />);
    expect(host.querySelector("[role=tab]")).toBeNull();

    redraw(
        <CodeBlockModule
            key="gone"
            files={[{ name: "a.ts", code: "let a;" }]}
            value="gone.ts"
        />,
    );
    await userEvent.click(page.getByRole("button", { name: "Copy" }));

    expect(writeText).toHaveBeenCalledWith("");
    writeText.mockRestore();
});

test("files that come or change later leave the first one chosen", async () => {
    const onValueChange = vi.fn();
    const draw = (...names: string[]) => (
        <CodeBlockModule
            files={names.map((name) => ({ name, code: `// ${name}` }))}
            onValueChange={onValueChange}
        />
    );
    const { host, redraw } = mount(draw());
    const shown = (): (string | null | undefined)[] => [
        host.querySelector("[role=tab][aria-selected=true]")?.textContent,
        host.querySelector("code")?.textContent,
    ];

    redraw(draw("a.ts", "b.ts"));
    expect(shown()).toEqual(["a.ts", "// a.ts"]);
    await userEvent.click(page.getByRole("tab", { name: "b.ts" }));
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("b.ts");
    redraw(draw("c.ts", "b.ts"));
    expect(shown()).toEqual(["b.ts", "// b.ts"]);
    redraw(draw("c.ts"));
    expect(shown()).toEqual(["c.ts", "// c.ts"]);
});

test("another file can start chosen, and the row can have another name", async () => {
    const { host } = mount(
        <CodeBlockModule
            files={[
                { name: "a.ts", code: "let a;" },
                { name: "b.ts", code: "let b;" },
            ]}
            defaultValue="b.ts"
            filesLabel="Fichiers"
        />,
    );

    await expect
        .element(page.getByRole("tablist", { name: "Fichiers" }))
        .toBeVisible();
    expect(host.querySelector("code")?.textContent).toBe("let b;");
});

test("in a page read right to left the name of a file starts with its dot", async () => {
    const { host } = mount(
        <div dir="rtl">
            <CodeBlockModule files={[{ name: ".env", code: "A=1" }]} />
        </div>,
    );
    await stylePage();

    expect(
        readsFromLeft(host.querySelector("[role=tab]") as Element, ".env"),
    ).toBe(true);
});

test("the icon of a file is for its own language, or the one of all the files", () => {
    const { host } = mount(
        <CodeBlockModule
            codeProps={{ language: "bash" }}
            files={[
                { name: "install", code: "pnpm i" },
                { name: "theme", code: "", language: "css" },
            ]}
        />,
    );

    expect(host.querySelector("[role=tab] .lucide-terminal")).not.toBeNull();
    expect(host.querySelectorAll("[role=tab] .lucide-terminal")).toHaveLength(
        1,
    );
});

test("a file that leaves its language or its marks undefined has those of all the files", () => {
    const { host } = mount(
        <CodeBlockModule
            codeProps={{ language: "bash", markedLines: "1" }}
            files={[
                {
                    name: "install",
                    code: "# pnpm i",
                    language: undefined,
                    markedLines: undefined,
                },
            ]}
        />,
    );

    expect(host.querySelector("mark .code-comment")?.textContent).toBe("# pnpm i");
});

test.each([
    ["terminal", ["bash", "sh", "shell", "zsh"]],
    ["terminal", ["powershell", "ps1", "pwsh", "ps", "psm1"]],
    ["braces", ["json", "jsonc", "json5", "yaml", "yml", "JSON"]],
    ["code-xml", ["html", "htm", "xml", "svg"]],
    ["paintbrush", ["css", "scss"]],
])("the icon is the %s for every name of the languages %j", (icon, names) => {
    const { host } = mount(
        <CodeBlockModule
            files={names.map((name) => ({ name, code: "", language: name }))}
        />,
    );

    expect(
        names.filter(
            (_, index) =>
                host
                    .querySelectorAll("[role=tab]")
                    [index]?.querySelector(`.lucide-${icon}`) === null,
        ),
    ).toEqual([]);
});
