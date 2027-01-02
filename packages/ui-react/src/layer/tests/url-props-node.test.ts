import { createElement, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterAll, beforeAll, expect, test, vi } from "vitest";
import { AvatarModule } from "@linen-ui/components/modules/avatar-module/react/avatar-module";
import { Image } from "@linen-ui/components/elements/image/react/image";
import { Link } from "@linen-ui/components/elements/link/react/link";

const script = "javascript:alert(1)";
const page = "data:text/html,<script></script>";
const picture = "data:image/png;base64,AAAA";

beforeAll(() => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
});

afterAll(() => {
    vi.restoreAllMocks();
});

/** The server markup of `node`. */
const html = (node: ReactElement): string => renderToStaticMarkup(node);

test("a Link with an unsafe href draws an a without href", () => {
    const markup = html(createElement(Link, { href: script }, "Run"));

    expect(markup).toMatch(/^<a [^>]*>Run<\/a>$/);
    expect(markup).not.toContain("href");
});

test("an Image draws no unsafe source and no unsafe placeholder", () => {
    const placeholder = html(
        createElement(Image, { src: "/a.jpg", alt: "A", placeholder: page }),
    );

    expect(placeholder).toContain('src="/a.jpg"');
    expect(placeholder).not.toContain("background-image");
    expect(placeholder).not.toContain("blur-lg");

    const source = html(
        createElement(Image, { src: page, alt: "A", placeholder: "/t.jpg" }),
    );

    expect(source).not.toContain("src=");
    expect(source).not.toContain("blur-lg");
    // A source that is refused is one that failed, so nothing is loading.
    expect(source).not.toContain("/t.jpg");
});

test("an Avatar drops an unsafe src", () => {
    const markup = html(
        createElement(AvatarModule, { name: "Ada Byron", src: script }),
    );

    expect(markup).not.toContain("<img");
    expect(markup).toContain("AB");
});

test("safe and image data URLs render unchanged", () => {
    for (const url of ["https://example.com/a.png", "a.png", picture]) {
        for (const node of [
            createElement(Image, { src: url, alt: "A", placeholder: url }),
            createElement(AvatarModule, { name: "Ada", src: url }),
        ]) {
            expect(html(node)).toContain(`src="${url}"`);
        }

        expect(html(createElement(Link, { href: url }, "a"))).toContain(
            `href="${url}"`,
        );
    }
});
