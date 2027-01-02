import { createRef } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import { draw, host } from "../../../../tests/core/draw.js";
import { mount } from "../../../../tests/mount.js";
import { Link } from "../../../link/react/link.js";
import { AspectRatio } from "../aspect-ratio.js";

test.each([
    ["square", 1],
    ["video", 16 / 9],
    ["wide", 21 / 9],
    ["portrait", 3 / 4],
] as const)(
    "a %s box is as wide as its container and keeps its proportions around tall content",
    (ratio, proportion) => {
        draw(
            renderToStaticMarkup(
                <AspectRatio ratio={ratio}>
                    <div style={{ height: 2000 }} />
                </AspectRatio>,
            ),
        );
        const box = host.firstElementChild!;
        const { width, height } = box.getBoundingClientRect();

        expect(width).toBe(320);
        expect(width / height).toBeCloseTo(proportion, 1);
        // What does not fit is cut off.
        expect(getComputedStyle(box).overflow).toBe("hidden");
    },
);

test("the focus ring of a Link is drawn inside the box, which would cut it off", async () => {
    draw(
        renderToStaticMarkup(
            <AspectRatio>
                <Link href="#there">There</Link>
            </AspectRatio>,
        ),
    );
    await userEvent.tab();
    const link = host.querySelector("a")!;

    expect(document.activeElement).toBe(link);
    expect(getComputedStyle(link).outlineOffset).toBe("-2px");
});

test("a className wins over the classes of the box, and a ref and other Props reach it", () => {
    const ref = createRef<HTMLDivElement>();
    const { host: page } = mount(
        <AspectRatio
            ref={ref}
            id="map"
            data-slot="map"
            ratio="square"
            className="w-1/2 aspect-3/2"
        />,
    );
    const box = page.firstElementChild!;

    expect(ref.current).toBe(box);
    expect(box.id).toBe("map");
    expect(box.getAttribute("data-slot")).toBe("map");
    expect([...box.classList]).toEqual(
        expect.arrayContaining(["w-1/2", "aspect-3/2", "overflow-hidden"]),
    );
    expect([...box.classList]).not.toContain("w-full");
    expect([...box.classList]).not.toContain("aspect-square");
});
