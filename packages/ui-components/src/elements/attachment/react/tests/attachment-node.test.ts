import { createElement } from "react";
import { renderWithoutSlots } from "../../../../tests/render-without-slots.js";
import { expect, test } from "vitest";
import { AttachmentModule } from "../../../../modules/attachment-module/react/attachment-module.js";
import {
    AttachmentActions,
    AttachmentContent,
    AttachmentDescription,
    AttachmentMedia,
    Attachment,
    AttachmentTitle,
} from "../attachment.js";

/** The markup of an Attachment named report.pdf, with `props` on top. */
const html = (props: Partial<Parameters<typeof AttachmentModule>[0]> = {}) =>
    renderWithoutSlots(
        createElement(AttachmentModule, { title: "report.pdf", ...props }),
    );

test("the state is said in words", () => {
    const uploading = html({ state: "uploading", src: "/report.png" });
    expect(uploading).toMatch(/role="status"[^>]*>Uploading<\/span>/);
    expect(uploading).not.toContain("<img");
    expect(html({ state: "failed" })).toMatch(
        /role="status"[^>]*>Failed<\/span>/,
    );
    // The words are there to be heard, and drawn once more to be seen.
    expect(html({ state: "failed" })).toMatch(
        /aria-hidden="true">Failed<\/span><\/p>/,
    );
    expect(html({ labels: { failed: "Lost" }, state: "failed" })).toContain(">Lost</span>");
});

test("a file that waits or is processed says so", () => {
    const waiting = html({ state: "waiting" });
    expect(waiting).toMatch(/aria-hidden="true">Waiting<\/span><\/p>/);
    expect(html({ state: "waiting", description: "2 MB" })).toMatch(
        /aria-hidden="true">Waiting: <\/span>2 MB<\/p>/,
    );

    const processing = html({ state: "processing" });
    expect(processing).toMatch(/role="status"[^>]*>Processing<\/span>/);
});

test("the Parts compose by hand, with a class and a native Prop", () => {
    const drawn = renderWithoutSlots(
        createElement(
            Attachment,
            { state: "failed", id: "file", className: "w-80" },
            createElement(AttachmentMedia, { className: "bg-muted" }, "PDF"),
            createElement(
                AttachmentContent,
                { className: "a" },
                createElement(AttachmentTitle, { id: "name" }, "report.pdf"),
                createElement(
                    AttachmentDescription,
                    { className: "b" },
                    "2 MB",
                ),
            ),
            createElement(AttachmentActions, { className: "ms-auto" }, "Open"),
        ),
    );

    expect(drawn).toMatch(
        /^<div data-status="failed" class="[^"]* w-80" id="file">/,
    );
    expect(drawn).toMatch(/bg-muted">PDF<\/div>/);
    expect(drawn).toMatch(/<p id="name"[^>]*><bdi>report\.pdf<\/bdi><\/p>/);
    expect(drawn).toMatch(/<span[^>]*>Failed: <\/span>2 MB<\/p><\/div>/);
    expect(drawn).toMatch(
        /ms-auto">Open<\/div><span[^>]*>Failed<\/span><\/div>$/,
    );
});

test("a Part that needs the root says so", () => {
    for (const Part of [AttachmentMedia, AttachmentContent]) {
        expect(() => renderWithoutSlots(createElement(Part))).toThrow("must be inside an Attachment.");
    }
});

test("a line about the file is drawn only when it says something", () => {
    expect(html().match(/<p /g)).toHaveLength(1);
    expect(
        renderWithoutSlots(createElement(AttachmentDescription, null, "2 MB")),
    ).toMatch(/^<p[^>]*>2 MB<\/p>$/);
});
