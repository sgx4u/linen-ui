import { expect, test } from "vitest";
import { draw, host } from "../../../../tests/core/draw.js";
import {
    attachmentClassName,
    attachmentContentClassName,
    attachmentMediaClassName,
    type AttachmentLayoutType,
} from "../attachment-definition.js";

/** The size of the preview, and the space between what it holds and the words. */
function measured(
    preview: string,
    layout: AttachmentLayoutType = "row",
): readonly number[] {
    draw(
        `<div class="${attachmentClassName({ state: "ready", layout })}"><div data-media class="${attachmentMediaClassName(layout)}">${preview}</div><div data-words class="${attachmentContentClassName(layout)}">report.pdf</div></div>`,
    );
    const [media, words] = ["[data-media]", "[data-words]"].map((selector) =>
        host.querySelector(selector)!.getBoundingClientRect(),
    ) as [DOMRect, DOMRect];
    const held = host.querySelector("svg, img")!.getBoundingClientRect();

    return [media.width, media.height, words.left - held.right];
}

test("the words start near an icon, and beside the whole of a picture", () => {
    expect(measured(`<svg class="size-5"></svg>`)).toEqual([28, 40, 12]);
    expect(measured(`<svg class="size-6"></svg>`)).toEqual([28, 40, 10]);
    expect(
        measured(
            `<img alt="" src="data:image/gif;base64,R0lGODlhAQABAAAAACwAAAAAAQABAAA=">`,
        ),
    ).toEqual([40, 40, 8]);
});

test("the words of a compact file are nearer to its icon", () => {
    expect(measured("<svg></svg>", "compact")).toEqual([18, 24, 6]);
});

test("the words under a picture are as near to it as its edges are", () => {
    draw(
        `<div class="${attachmentClassName({ state: "ready", layout: "picture" })}"><div class="${attachmentMediaClassName("picture")}"></div><div class="${attachmentContentClassName("picture")}">report.pdf</div></div>`,
    );
    const [media, words] = [...host.firstElementChild!.children].map((part) =>
        part.getBoundingClientRect(),
    ) as [DOMRect, DOMRect];

    expect(words.top - media.bottom).toBe(8);
});
