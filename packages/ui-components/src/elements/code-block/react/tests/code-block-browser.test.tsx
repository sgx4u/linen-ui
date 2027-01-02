import { act, type CSSProperties, type ReactNode } from "react";
import { loadCodeTheme } from "@sgx4u/code";
import { conformanceOf } from "linen-ui";
import { afterEach, expect, onTestFinished, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import { codeBlockDefinition } from "../../core/code-block-definition.js";
import { CodeBlock } from "../code-block.js";

const code = "const a = 1;\n// two";

// The real themes, with a way to make one fail to load.
vi.mock("@sgx4u/code", { spy: true });

/** Draws a block, and waits for its colors. */
async function drawn(node: ReactNode): Promise<HTMLElement> {
    let host: HTMLElement | undefined;
    // Only a draw that is waited for goes on once the themes are there.
    await act(async () => {
        ({ host } = mount(node));
        await Promise.resolve();
    });

    return host as unknown as HTMLElement;
}

afterEach(() => {
    vi.restoreAllMocks();
});

test("it shows the code as it is written, in the colors of the theme", async () => {
    const host = await drawn(<CodeBlock code={code} label="Example" />);
    const region = page.getByRole("region", { name: "Example" });

    await expect.element(region).toBeVisible();
    expect(host.querySelector("code")?.textContent).toBe(code);
    expect(
        conformanceOf(codeBlockDefinition).run({
            root: region.element() as HTMLElement,
        }),
    ).toEqual([]);

    const colorOf = (selector: string): string =>
        getComputedStyle(host.querySelector(selector) as Element).color;
    await expect.poll(() => colorOf(".code-keyword")).not.toBe(colorOf("code"));
    const light = colorOf(".code-keyword");
    host.classList.add("dark");
    expect(colorOf(".code-keyword")).not.toBe(light);
});

test("the code has the font of the theme, which the browser knows", async () => {
    const host = await drawn(<CodeBlock code={code} />);
    const fontOf = (selector: string): string =>
        getComputedStyle(host.querySelector(selector) as Element).fontFamily;

    await expect.poll(() => fontOf("code")).toBe('"Fira Code", monospace');
    expect(fontOf("pre")).toBe(fontOf("code"));
    expect([...document.fonts].map(({ family }) => family)).toContain("Fira Code");
});

test("a block with a `font` has it, beside one with the font of the theme", async () => {
    const host = await drawn(
        <>
            <CodeBlock
                code={code}
                font="Georgia, serif"
                style={{ margin: 3 }}
            />
            <CodeBlock code={code} />
        </>,
    );
    const fonts = (): string[] =>
        [...host.querySelectorAll("code")].map(
            (element) => getComputedStyle(element).fontFamily,
        );

    await expect
        .poll(fonts)
        .toEqual(["Georgia, serif", '"Fira Code", monospace']);
    expect((host.firstElementChild as HTMLElement).style.margin).toBe("3px");
});

test("each block has its own theme, in dark mode too unless it has another", async () => {
    const host = await drawn(
        <>
            <CodeBlock code={code} />
            <CodeBlock code={code} theme="midnight" />
            <CodeBlock code={code} theme="paper" darkTheme="forest" />
            <CodeBlock code={code} theme="dark" />
        </>,
    );
    const colors = (): string[] =>
        [...host.querySelectorAll("pre")].map(
            (pre) => getComputedStyle(pre).backgroundColor,
        );
    /** The colors that are there. A theme that is still loading gives none. */
    const loaded = (): string[] =>
        colors().filter((color) => color !== "rgba(0, 0, 0, 0)");
    // Each theme is a file of its own, and a busy computer loads them slowly.
    await expect.poll(() => new Set(loaded()).size, { timeout: 5000 }).toBe(4);
    const [light, midnight, paper, dark] = colors();

    // The usual dark theme takes the color of a card.
    const card = "rgb(28, 28, 28)";
    host.style.setProperty("--card", card);
    host.classList.add("dark");
    await expect.poll(loaded, { timeout: 5000 }).toHaveLength(4);
    const inDark = colors();
    expect(inDark.slice(0, 2)).toEqual([card, midnight]);
    expect([light, midnight, paper, dark]).not.toContain(inDark[2]);
    expect(inDark[3]).toBe(card);
});

test("line numbers line up, and are not in what the reader copies", async () => {
    const long = Array.from({ length: 12 }, (_, line) => `line${line}`);
    long[3] = "";
    const host = await drawn(
        <CodeBlock
            code={long.join("\n")}
            language="none"
            lineNumbers
            markedLines="2"
        />,
    );
    const element = host.querySelector("code") as HTMLElement;
    const lines = [...element.children] as HTMLElement[];

    expect(element.textContent).toBe(long.join("\n"));
    expect(element.style.getPropertyValue("--digits")).toBe("2");
    expect(new Set(lines.map((line) => line.offsetHeight)).size).toBe(1);

    getSelection()?.selectAllChildren(element);
    expect(getSelection()?.toString().trimEnd()).toBe(long.join("\n"));
});

test("an empty line at the end is as high as the others", async () => {
    const host = await drawn(
        <CodeBlock code={"a\n\n"} language="none" lineNumbers />,
    );
    await stylePage();
    const [first, last] = host.querySelector("code")
        ?.children as unknown as HTMLElement[];

    expect(last?.textContent).toBe("");
    expect(first?.offsetHeight).toBeGreaterThan(0);
    expect(last?.offsetHeight).toBe(first?.offsetHeight);
});

test("the names of its buttons can be in another language", async () => {
    vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue();
    await drawn(
        <CodeBlock
            code={code}
            expandLabel="Déplier"
            wrapLabel="Couper"
            copyLabel="Copier"
            copiedLabel="Copié"
        />,
    );

    for (const name of ["Déplier", "Couper", "Copier"]) {
        await userEvent.click(page.getByRole("button", { name }));
    }
    await expect.element(page.getByRole("status")).toHaveTextContent("Copié");
});

test("its buttons open the code in full, wrap it and copy it", async () => {
    const writeText = vi
        .spyOn(navigator.clipboard, "writeText")
        .mockResolvedValue();
    const host = await drawn(<CodeBlock code={code} />);
    const region = page.getByRole("region", { name: "Code" });

    await expect.element(region).toHaveClass("max-h-96");
    await userEvent.click(page.getByRole("button", { name: "Expand" }));
    await expect.element(region).not.toHaveClass("max-h-96");

    await userEvent.click(page.getByRole("button", { name: "Wrap" }));
    expect(host.querySelector("pre")?.classList).toContain("whitespace-pre-wrap");

    await userEvent.click(page.getByRole("button", { name: "Copy" }));
    expect(writeText).toHaveBeenCalledWith(code);
    await expect.element(page.getByRole("status")).toHaveTextContent("Copied");
    await expect.element(page.getByRole("status")).toHaveTextContent("");
});

test("without controls it has no button", async () => {
    const host = await drawn(<CodeBlock code={code} controls={false} />);

    expect(host.querySelector("button")).toBeNull();
});

test("with controls of copy, the copy button is the only one, and lines can start wrapped", async () => {
    const host = await drawn(
        <CodeBlock code={code} controls="copy" defaultWrapped />,
    );

    expect(
        [...host.querySelectorAll("button")].map(({ ariaLabel }) => ariaLabel),
    ).toEqual(["Copy"]);
    expect(host.querySelector("pre")?.classList).toContain("whitespace-pre-wrap");
});

test("code whose theme cannot be loaded stays plain", async () => {
    vi.mocked(loadCodeTheme).mockRejectedValueOnce(new Error("offline"));
    // A theme that no other test here has asked for.
    const host = await drawn(<CodeBlock code={code} theme="sage" />);

    await expect
        .poll(() =>
            document.querySelector('style[data-href~="linen-code-theme-sage"]'),
        )
        .not.toBeNull();
    expect(
        document.querySelector('style[data-href~="linen-code-theme-sage"]')
            ?.textContent,
    ).toBe("");
    expect(host.querySelector("code")?.textContent).toBe(code);
});

test("`--code-font` of the page is the font of a block without `font`", async () => {
    const root = document.documentElement.style;
    root.setProperty("--code-font", "Georgia, serif");
    onTestFinished(() => {
        root.removeProperty("--code-font");
    });
    const host = await drawn(
        <>
            <CodeBlock code={code} />
            <CodeBlock code={code} font="Verdana" />
        </>,
    );

    await expect
        .poll(() =>
            [...host.querySelectorAll("code")].map(
                (element) => getComputedStyle(element).fontFamily,
            ),
        )
        .toEqual(["Georgia, serif", "Verdana"]);
});

test("the buttons stay in view while the code scrolls, and under a header in full", async () => {
    const host = await drawn(
        <CodeBlock
            code={"a\n".repeat(100)}
            language="none"
            style={{ "--code-block-top": "70px" } as CSSProperties}
        />,
    );
    await stylePage();
    const region = page.getByRole("region", { name: "Code" }).element();
    /** How far the buttons are from the top of the window. */
    const top = (): number =>
        (
            host.querySelector("[data-slot=code-block-controls]") as Element
        ).getBoundingClientRect().top;
    const before = top();

    region.scrollTop = 500;
    expect(region.scrollTop).toBe(500);
    expect(top()).toBeCloseTo(before);

    await userEvent.click(page.getByRole("button", { name: "Expand" }));
    // The classes of the open block came after the style of the page.
    await stylePage();
    scrollTo(0, 400);
    onTestFinished(() => {
        scrollTo(0, 0);
    });
    expect(top()).toBeCloseTo(70);
});
