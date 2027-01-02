import { expect, test } from "vitest";
import {
    backgroundCircleClassName,
    backgroundClassName,
    backgroundDefinition,
    backgroundGradientClassName,
    backgroundPatternImage,
    backgroundPatterns,
} from "../background-definition.js";
import fixture from "./background.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(backgroundDefinition.schema).toEqual(fixture.schema);
});

test("the class-name helpers return the classes, which stand still under reduced motion", () => {
    const root = "pointer-events-none relative size-full min-h-40 overflow-hidden";

    expect(backgroundClassName("pulse")).toBe(root);
    expect(backgroundClassName("bg-gradient")).toBe(root);
    expect(backgroundGradientClassName("start")).toContain("motion-reduce:transition-none");
    expect(backgroundCircleClassName().split(" ")).toEqual(
        expect.arrayContaining([
            "animate-pulse",
            "motion-reduce:animate-none",
            "motion-reduce:transition-none",
        ]),
    );
});

const sizes = ["xs", "sm", "md", "lg", "xl"] as const;

/** The SVG inside a CSS `url()` of a pattern. */
const svgOf = (image: string): string =>
    decodeURIComponent(image.slice(image.indexOf(",") + 1, -2));

test("each pattern is a tile of its own, which grows with the size and keeps thin lines", () => {
    const medium = backgroundPatterns.map((pattern) =>
        backgroundPatternImage(pattern, "md"),
    );
    expect(new Set(medium).size).toBe(backgroundPatterns.length);

    for (const pattern of backgroundPatterns) {
        const images = sizes.map((size) =>
            backgroundPatternImage(pattern, size),
        );
        const svgs = images.map(svgOf);
        expect(new Set(images).size, pattern).toBe(sizes.length);
        for (const svg of svgs) {
            // A stroke without a width is one pixel wide.
            expect(svg).not.toContain('stroke-width="');
        }
        // The noise has one tile for every size, and its grains grow in it.
        if (pattern === "noise") continue;

        const widths = svgs.map((svg) =>
            Number(/width="([\d.]+)"/.exec(svg)![1]),
        );
        expect(widths, pattern).toEqual([...widths].sort((a, b) => a - b));
        expect(new Set(widths).size, pattern).toBe(sizes.length);
    }
});
