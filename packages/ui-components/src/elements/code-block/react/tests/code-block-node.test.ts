import { createElement } from "react";
import { prerender } from "react-dom/static";
import { expect, test } from "vitest";
import { renderWithoutSlots } from "../../../../tests/render-without-slots.js";
import { CodeBlock } from "../code-block.js";

test("the code is colored by its language, and escaped", () => {
    const html = renderWithoutSlots(
        createElement(CodeBlock, { code: "if (a < 1)", language: "ts" }),
    );

    expect(html).toContain('<span class="code-keyword">if</span>');
    expect(html).toContain("&lt;");
    expect(
        renderWithoutSlots(
            createElement(CodeBlock, { code: "<b>1</b>", language: "none" }),
        ),
    ).toContain(">&lt;b&gt;1&lt;/b&gt;</span></code>");
});

test("a page made on the server has the colors of each theme once", async () => {
    const block = createElement(CodeBlock, { code: "let a" });
    const { prelude } = await prerender(
        createElement(
            "html",
            null,
            createElement("head"),
            createElement("body", null, block, block),
        ),
    );
    const html = await new Response(prelude).text();

    for (const theme of ["light", "dark"]) {
        expect(
            html.split(`@layer components{[data-code-theme=${theme}]`),
        ).toHaveLength(2);
    }
    expect(html.indexOf("@layer components{")).toBeLessThan(
        html.indexOf("</head>"),
    );
});

test("the font of the theme is on the page once, and only for a block without its own", async () => {
    const pageOf = async (font?: string): Promise<string> => {
        const block = createElement(CodeBlock, { code: "let a", font });
        const { prelude } = await prerender(
            createElement(
                "html",
                null,
                createElement("body", null, block, block),
            ),
        );

        return new Response(prelude).text();
    };

    expect((await pageOf()).split("U+0000-00FF")).toHaveLength(2);
    const html = await pageOf("Code Mono");
    expect(html).toContain('style="--code-font:Code Mono"');
    expect(html).not.toContain("@font-face");
});

test("each marked line is a mark, and the break that ends a file is no line", () => {
    const html = renderWithoutSlots(
        createElement(CodeBlock, {
            code: "a\nb\n\nc\n",
            language: "none",
            markedLines: "2-3",
        }),
    );

    expect(html.replaceAll(/<(\w+)[^>]*>/g, "<$1>")).toContain("<code><span>a\n</span><mark>b\n</mark><mark>\n</mark><span>c</span></code>");
});
