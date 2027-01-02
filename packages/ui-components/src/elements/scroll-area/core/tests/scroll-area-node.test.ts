import { expect, test } from "vitest";
import {
    scrollAreaClassName,
    scrollAreaDefinition,
    scrollAreaHintClassName,
} from "../scroll-area-definition.js";
import fixture from "./scroll-area.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(scrollAreaDefinition.schema).toEqual(fixture.schema);
});

test("a smooth area scrolls smoothly, except under reduced motion", () => {
    const plain = scrollAreaClassName({
        orientation: "vertical",
        smooth: false,
    });
    expect(plain).not.toContain("scroll-smooth");
    expect(scrollAreaClassName({ orientation: "vertical", smooth: true })).toBe(
        `${plain} scroll-smooth motion-reduce:scroll-auto`,
    );
});

test.each([
    { orientation: "vertical", gap: "pe-3" },
    { orientation: "horizontal", gap: "pb-3" },
    { orientation: "both", gap: "pe-3 pb-3" },
] as const)(
    "a $orientation area can keep its content off its scrollbar",
    ({ orientation, gap }) => {
        const plain = scrollAreaClassName({ orientation, smooth: false });

        expect(
            scrollAreaClassName({
                orientation,
                smooth: false,
                scrollbarGap: "md",
            }),
        ).toBe(`${plain} ${gap}`);
    },
);

test("the class-name helpers return the classes", () => {
    expect(
        scrollAreaClassName({ orientation: "vertical", smooth: false }),
    ).toBe("peer relative size-full min-h-0 min-w-0 scrollbar-thin focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary overflow-x-hidden overflow-y-auto");
    expect(
        scrollAreaClassName({ orientation: "horizontal", smooth: false }),
    ).toBe("peer relative size-full min-h-0 min-w-0 scrollbar-thin focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary overflow-x-auto overflow-y-hidden");
    expect(scrollAreaClassName({ orientation: "both", smooth: false })).toBe("peer relative size-full min-h-0 min-w-0 scrollbar-thin focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary overflow-auto");
    for (const [edge, place] of [
        [
            "top",
            "inset-x-0 top-0 h-(--hint-size,2.5rem) bg-[linear-gradient(to_bottom,var(--hint-fade))]",
        ],
        [
            "right",
            "inset-y-0 right-0 w-(--hint-size,2.5rem) bg-[linear-gradient(to_left,var(--hint-fade))]",
        ],
        [
            "bottom",
            "inset-x-0 bottom-0 h-(--hint-size,2.5rem) bg-[linear-gradient(to_top,var(--hint-fade))]",
        ],
        [
            "left",
            "inset-y-0 left-0 w-(--hint-size,2.5rem) bg-[linear-gradient(to_right,var(--hint-fade))]",
        ],
    ] as const) {
        expect(scrollAreaHintClassName(edge)).toContain(place);
        // It starts solid at the edge.
        expect(scrollAreaHintClassName(edge)).toContain("[--hint-fade:var(--hint-from)_");
    }
});
