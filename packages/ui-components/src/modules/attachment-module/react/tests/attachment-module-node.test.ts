import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test, vi } from "vitest";
import { AttachmentModule } from "../attachment-module.js";

/** The markup of an Attachment named report.pdf, with `props` on top. */
const html = (props: Partial<Parameters<typeof AttachmentModule>[0]> = {}) =>
    renderToStaticMarkup(
        createElement(AttachmentModule, { title: "report.pdf", ...props }),
    );

test("a file has a mark, its name and its actions", () => {
    const drawn = html({ description: "2 MB", children: "Open" });
    expect(drawn).toMatch(
        /<svg.*report\.pdf.*2 MB.*Open<span[^>]*><\/span><\/div>$/,
    );
    expect(html()).not.toContain("<img");
    // Only the name: no empty line, and no word about a state.
    expect(html().match(/<p\b/g)).toHaveLength(1);
});

test("a picture of the file takes the place of the mark, and has no name of its own", () => {
    expect(html({ src: "/report.png" })).toMatch(
        /<img[^>]*src="\/report\.png" alt=""/,
    );
});

test("an address that is empty or can run script leaves the mark", () => {
    vi.spyOn(console, "warn").mockReturnValue();
    for (const src of ["", "javascript:alert(1)"]) {
        const drawn = html({ src });
        expect(drawn).toContain("<svg");
        expect(drawn).not.toContain("<img");
    }
    vi.restoreAllMocks();
});

test("the Props of each Part reach it", () => {
    const drawn = html({
        description: "2 MB",
        mediaProps: { id: "preview" },
        titleProps: { id: "name" },
        descriptionProps: { id: "size" },
    });

    for (const id of ["preview", "name", "size"])
        expect(drawn).toContain(`id="${id}"`);
});
