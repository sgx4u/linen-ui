import { act } from "react";
import { expect, test, vi } from "vitest";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import { ScrollHint, type ScrollHintPropsType } from "../scroll-hint.js";

/** Mounts one of 400 by 400 pixels of content in a region of 100. */
function drawn(props: Partial<ScrollHintPropsType> = {}) {
    const { host } = mount(
        <ScrollHint
            label="Releases"
            // The tests have no CSS of the classes.
            style={{ overflow: "auto", width: 100, height: 100 }}
            {...props}
        >
            <div style={{ width: 400, height: 400 }} />
        </ScrollHint>,
    );

    return {
        box: host.querySelector("[data-slot=scroll-hint]") as HTMLElement,
        region: host.querySelector("[role=region]") as HTMLElement,
        hints: () => [
            ...host.querySelectorAll<HTMLElement>("[data-slot=scroll-area-hint]"),
        ],
    };
}

test("the box has the class, and the region the name and the ref", () => {
    const ref = { current: null };
    const { box, region } = drawn({ ref, className: "h-48", id: "releases" });

    expect(box.className).toContain("h-48");
    expect(region.className).not.toContain("h-48");
    expect(region.className).toContain("scrollbar-none");
    expect(region.getAttribute("aria-label")).toBe("Releases");
    expect(region.id).toBe("releases");
    expect(region.tabIndex).toBe(0);
    expect(ref.current).toBe(region);
});

test.each([
    { orientation: undefined, atStart: 1, inside: 2 },
    { orientation: "horizontal", atStart: 1, inside: 2 },
    { orientation: "both", atStart: 2, inside: 4 },
] as const)(
    "with orientation $orientation only the edges that hide content fade",
    async ({ orientation, atStart, inside }) => {
        const { region, hints } = drawn({ orientation });
        await vi.waitFor(() => {
            expect(hints().length).toBe(atStart);
        });

        act(() => {
            region.scrollTo({ left: 50, top: 50, behavior: "instant" });
        });

        await vi.waitFor(() => {
            expect(hints().length).toBe(inside);
        });
    },
);

test("a press on a fade scrolls toward it", async () => {
    const { region, hints } = drawn();
    await vi.waitFor(() => {
        expect(hints().length).toBe(1);
    });

    act(() => {
        hints()[0]?.click();
    });

    await vi.waitFor(() => {
        expect(region.scrollTop).toBeCloseTo(region.clientHeight * 0.8, 0);
    });
});

test("a max-h class is its limit, also with a height", async () => {
    const { host } = mount(
        <div style={{ height: 500 }}>
            <ScrollHint label="Releases" className="max-h-40" height={300}>
                <div style={{ height: 900 }} />
            </ScrollHint>
        </div>,
    );
    await stylePage();

    expect(
        host.querySelector("[data-slot=scroll-hint]")?.getBoundingClientRect()
            .height,
    ).toBe(160);
});

test.each([
    { height: 200, content: 900, box: 202, region: 200 },
    { height: 200, content: 50, box: 202, region: 200 },
    { height: undefined, content: 50, box: 500, region: 498 },
])(
    "with height $height and content of $content it is $box pixels high in a place of 500",
    async ({ height, content, box, region }) => {
        const { host } = mount(
            <div style={{ height: 500 }}>
                <ScrollHint label="Releases" className="border" height={height}>
                    <div style={{ height: content }} />
                </ScrollHint>
            </div>,
        );
        await stylePage();
        const heights = ["scroll-hint", "scroll-area"].map(
            (slot) =>
                host
                    .querySelector(`[data-slot=${slot}]`)
                    ?.getBoundingClientRect().height,
        );

        expect(heights).toEqual([box, region]);
    },
);
