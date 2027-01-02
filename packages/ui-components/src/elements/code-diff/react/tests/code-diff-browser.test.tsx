import { act, type ReactNode } from "react";
import { conformanceOf } from "linen-ui";
import { afterEach, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import { codeDiffDefinition } from "../../core/code-diff-definition.js";
import { CodeDiff } from "../code-diff.js";

const lines = Array.from(
    { length: 12 },
    (_, line) => `line${String(line + 1)}`,
);
const before = lines.join("\n");
const after = lines
    .map((line) => (line === "line6" ? "const six = 6;" : line))
    .join("\n");

/** Draws a diff, and waits for its colors. */
async function drawn(node: ReactNode): Promise<HTMLElement> {
    let host: HTMLElement | undefined;
    // Only a draw that is waited for goes on once the themes are there.
    await act(async () => {
        ({ host } = mount(node));
        await Promise.resolve();
    });

    return host as unknown as HTMLElement;
}

/** The text of each element of a slot. */
const textsOf = (host: HTMLElement, slot: string): string[] =>
    [...host.querySelectorAll(`[data-slot=${slot}]`)].map(
        (element) => element.textContent,
    );

/** The mark and the numbers of each line. */
const guttersOf = (host: HTMLElement): (string | undefined)[] =>
    [...host.querySelectorAll<HTMLElement>("[data-slot=code-diff-line]")].map(
        (line) => line.dataset["gutter"],
    );

afterEach(() => {
    vi.restoreAllMocks();
});

test("one column shows the removed line, the added one and how many there are", async () => {
    const host = await drawn(
        <CodeDiff
            before={before}
            after={after}
            fileName="x.ts"
            language="ts"
            contextLines={1}
        />,
    );

    expect(
        conformanceOf(codeDiffDefinition).run({
            root: host.firstElementChild as HTMLElement,
        }),
    ).toEqual([]);
    expect(textsOf(host, "code-diff-header")[0]).toContain("x.ts");
    await expect
        .element(page.getByRole("img", { name: "1 added" }))
        .toBeVisible();
    await expect
        .element(page.getByRole("img", { name: "1 removed" }))
        .toBeVisible();
    expect(textsOf(host, "code-diff-line")).toEqual([
        "line5\n",
        "line6\n",
        "const six = 6;\n",
        "line7\n",
    ]);
    expect(guttersOf(host)).toEqual([
        " 5  5  ",
        " 6    -",
        "    6 +",
        " 7  7  ",
    ]);
    expect(host.querySelector("del")?.textContent).toBe("line6\n");
    expect(host.querySelector("ins .code-keyword")?.textContent).toBe("const");
});

test("a gap opens its lines, and the focus goes to the code", async () => {
    const host = await drawn(
        <CodeDiff before={before} after={after} contextLines={1} />,
    );
    expect(textsOf(host, "code-diff-gap")).toEqual([
        "4 unchanged lines",
        "5 unchanged lines",
    ]);

    await userEvent.click(
        page.getByRole("button", { name: "4 unchanged lines" }),
    );
    expect(textsOf(host, "code-diff-gap")).toEqual(["5 unchanged lines"]);
    expect(textsOf(host, "code-diff-line").slice(0, 2)).toEqual([
        "line1\n",
        "line2\n",
    ]);
    expect(document.activeElement).toBe(
        page.getByRole("region", { name: "Code changes" }).element(),
    );
});

test("a split view has the code before beside the code after", async () => {
    const host = await drawn(
        <CodeDiff
            before={"same\nold\ngone"}
            after={"same\nnew"}
            view="split"
        />,
    );
    const code = host.querySelector("code") as HTMLElement;

    expect(
        [...code.children].map((cell) => [
            cell.getAttribute("data-kind"),
            cell.textContent,
        ]),
    ).toEqual([
        ["equal", "same\n"],
        ["equal", "same\n"],
        ["delete", "old\n"],
        ["insert", "new\n"],
        ["delete", "gone\n"],
        [null, ""],
    ]);
    expect(guttersOf(host)).toEqual(["1  ", "1  ", "2 -", "2 +", "3 -"]);
});

test("a new file and a removed one need one text only", async () => {
    const added = await drawn(<CodeDiff after="a" />);
    const removed = await drawn(<CodeDiff before="a" />);

    expect(guttersOf(added)).toEqual(["  1 +"]);
    expect(guttersOf(removed)).toEqual(["1   -"]);
});

test("the lines a patch leaves out are words and no button, and the patch is copied", async () => {
    const writeText = vi
        .spyOn(navigator.clipboard, "writeText")
        .mockResolvedValue();
    const patch = "--- a/x\n+++ b/x\n@@ -2 +2 @@\n-a\n+b";
    const host = await drawn(<CodeDiff patch={patch} />);

    expect(textsOf(host, "code-diff-gap")).toEqual(["1 unchanged line"]);
    expect(host.querySelector("[data-slot=code-diff-gap]")?.tagName).toBe("SPAN");
    await userEvent.click(page.getByRole("button", { name: "Copy" }));
    expect(writeText).toHaveBeenCalledWith(patch);
});

test("its buttons open the code in full, wrap it and copy the code after the change", async () => {
    const writeText = vi
        .spyOn(navigator.clipboard, "writeText")
        .mockResolvedValue();
    const host = await drawn(
        <CodeDiff before={before} after={after} view="split" />,
    );
    const region = page.getByRole("region", { name: "Code changes" });
    const pre = host.querySelector("pre") as HTMLElement;

    await expect.element(region).toHaveClass("max-h-96");
    await userEvent.click(page.getByRole("button", { name: "Expand" }));
    await expect.element(region).not.toHaveClass("max-h-96");
    expect(pre.classList).not.toContain("min-w-160");

    await userEvent.click(page.getByRole("button", { name: "Wrap" }));
    expect(pre.classList).toContain("whitespace-pre-wrap");
    expect(pre.classList).toContain("min-w-160");

    await userEvent.click(page.getByRole("button", { name: "Copy" }));
    expect(writeText).toHaveBeenCalledWith(after);
});

test("its actions are beside its buttons, or stand alone without them", async () => {
    const both = await drawn(
        <CodeDiff after="a" actions={<button type="button">Accept</button>} />,
    );
    const alone = await drawn(
        <CodeDiff
            after="a"
            controls={false}
            actions={<button type="button">Drop</button>}
        />,
    );
    const none = await drawn(<CodeDiff after="a" controls={false} />);

    expect(textsOf(both, "code-diff-header")[0]).toContain("Accept");
    expect(both.querySelectorAll("button").length).toBeGreaterThan(1);
    expect(alone.querySelectorAll("button")).toHaveLength(1);
    expect(none.querySelectorAll("button")).toHaveLength(0);
});

test("it takes its theme, its font, its name and the words of a gap", async () => {
    const host = await drawn(
        <CodeDiff
            before={before}
            after={after}
            theme="midnight"
            font="Georgia, serif"
            label="Edit"
            defaultWrapped
            ignoreWhitespace
            gapLabel={(count) => `${String(count)} hidden`}
            style={{ margin: 3 }}
        />,
    );
    const root = host.firstElementChild as HTMLElement;

    await expect
        .element(page.getByRole("region", { name: "Edit" }))
        .toBeVisible();
    expect(root.dataset["codeTheme"]).toBe("midnight");
    expect(root.dataset["codeDarkTheme"]).toBe("midnight");
    expect(root.style.getPropertyValue("--code-font")).toBe("Georgia, serif");
    expect(root.style.margin).toBe("3px");
    expect(textsOf(host, "code-diff-gap")).toEqual(["2 hidden", "3 hidden"]);
    expect(host.querySelector("pre")?.classList).toContain("whitespace-pre-wrap");
});

test("without a theme it is light, and dark in dark mode", async () => {
    const host = await drawn(<CodeDiff after="a" />);
    const root = host.firstElementChild as HTMLElement;

    expect(root.dataset["codeTheme"]).toBe("light");
    expect(root.dataset["codeDarkTheme"]).toBe("dark");
});

test("the words of the counts can be in another language", async () => {
    await drawn(
        <CodeDiff
            before="a"
            after={"b\nc"}
            addedLabel={(count) => `${String(count)} de plus`}
            removedLabel={(count) => `${String(count)} de moins`}
        />,
    );

    for (const name of ["2 de plus", "1 de moins"]) {
        await expect.element(page.getByRole("img", { name })).toBeVisible();
    }
});

test("in a page read right to left the sign of a count is before its number", async () => {
    const host = await drawn(
        <div dir="rtl">
            <CodeDiff before="a" after={"b\nc"} />
        </div>,
    );
    await stylePage();
    /** The signs and digits of a count, from the left. */
    const seen = [...host.querySelectorAll("[role=img]")].map((count) =>
        [...count.childNodes]
            .map((node) => {
                const range = document.createRange();
                range.selectNode(node);

                return {
                    text: node.textContent,
                    left: range.getBoundingClientRect().left,
                };
            })
            .sort((one, other) => one.left - other.left)
            .map(({ text }) => text)
            .join(""),
    );

    expect(seen).toEqual(["+2", "−1"]);
});

test("in a page read right to left the name of a file starts with its dot", async () => {
    const host = await drawn(
        <div dir="rtl">
            <CodeDiff after="a" fileName=".gitignore" />
        </div>,
    );
    await stylePage();
    const name = host.querySelector("[data-slot=code-diff-header]")
        ?.firstElementChild?.firstChild as Text;
    /** The left edge of one character. */
    const leftOf = (index: number): number => {
        const range = document.createRange();
        range.setStart(name, index);
        range.setEnd(name, index + 1);

        return range.getBoundingClientRect().left;
    };

    expect(name.data).toBe(".gitignore");
    expect(leftOf(0)).toBeLessThan(leftOf(1));
});

test("the dark mode can have a theme of its own, and its buttons other words", async () => {
    const host = await drawn(
        <CodeDiff
            after="a"
            theme="paper"
            darkTheme="forest"
            expandLabel="Déplier"
            wrapLabel="Couper"
            copyLabel="Copier"
        />,
    );
    const root = host.firstElementChild as HTMLElement;

    expect(root.dataset["codeTheme"]).toBe("paper");
    expect(root.dataset["codeDarkTheme"]).toBe("forest");
    expect(
        [...host.querySelectorAll("button")].map(({ ariaLabel }) => ariaLabel),
    ).toEqual(["Déplier", "Couper", "Copier"]);
});

test("a patch of several files shows the first one", async () => {
    const host = await drawn(
        <CodeDiff
            patch={[
                "--- a/x",
                "+++ b/x",
                "@@ -1 +1 @@",
                "-a",
                "+b",
                "--- a/y",
                "+++ b/y",
                "@@ -1 +1 @@",
                "-c",
                "+d",
            ].join("\n")}
        />,
    );

    expect(textsOf(host, "code-diff-line")).toEqual(["a\n", "b\n"]);
});

test("an opened gap stays open while its lines stay, and another text starts closed", async () => {
    let show: (next: ReactNode) => void = () => undefined;
    let host = document.body;
    await act(async () => {
        ({ host, redraw: show } = mount(
            <CodeDiff before={before} after={after} contextLines={1} />,
        ));
        await Promise.resolve();
    });
    await userEvent.click(
        page.getByRole("button", { name: "5 unchanged lines" }),
    );
    expect(textsOf(host, "code-diff-gap")).toEqual(["4 unchanged lines"]);

    // A change before it is one gap less, and it is still line 8 to 12.
    show(
        <CodeDiff
            before={before}
            after={after.replace("line2", "two")}
            contextLines={1}
        />,
    );
    expect(textsOf(host, "code-diff-gap")).toEqual([]);

    // As many lines at the same place, in another file.
    show(
        <CodeDiff
            before={before.replaceAll("line", "row")}
            after={after.replaceAll("line", "row")}
            contextLines={1}
        />,
    );
    expect(textsOf(host, "code-diff-gap")).toEqual([
        "4 unchanged lines",
        "5 unchanged lines",
    ]);
});
