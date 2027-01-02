import { createElement } from "react";
import { renderWithoutSlots } from "../../../../tests/render-without-slots.js";
import { expect, test } from "vitest";
import { Skeleton } from "../skeleton.js";
import { skeletonClassName } from "../../core/skeleton-definition.js";

test("a Skeleton is hidden from a screen reader and has its shape", () => {
    expect(renderWithoutSlots(createElement(Skeleton))).toBe(
        `<div class="${skeletonClassName({ shape: "line", animation: "pulse" })}" aria-hidden="true"></div>`,
    );

    expect(
        renderWithoutSlots(createElement(Skeleton, { shape: "circle" })),
    ).toContain("size-10 shrink-0 rounded-full");
});
