import { expect, test } from "vitest";
import { createPageDocument, pageComponent } from "linen-ui";
import {
    progressDefinition,
    progressClassName,
    progressFillClassName,
    clampProgress,
    progressTrackClassName,
} from "../progress-definition.js";
import fixture from "./progress.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(progressDefinition.schema).toEqual(fixture.schema);
});

test("the Page document checks the label as the accessible name", () => {
    const catalog = {
        components: { Progress: pageComponent(progressDefinition) },
        children: {},
    };
    /**
     * Returns a call that creates a Page document with these Progress Props.
     */
    const create = (props: Record<string, unknown>) => () =>
        createPageDocument({ type: "Progress", catalog, props });

    expect(create({})).not.toThrow();
    expect(create({ label: " " })).toThrow("Progress needs an accessible name");
    expect(progressDefinition.nameProp).toBe("label");
});

test("the class-name helpers return the classes", () => {
    expect(
        progressClassName({ shape: "bar", variant: "primary", size: "md" }),
    ).toBe("block w-full overflow-hidden rounded-full border bg-muted-accent before:block before:w-24 [&[data-indeterminate]>*]:animate-pulse motion-reduce:[&[data-indeterminate]>*]:animate-none text-primary h-2");
    expect(
        progressClassName({ shape: "ring", variant: "success", size: "md" }),
    ).toBe("inline-block shrink-0 [&[data-indeterminate]>*]:animate-spin motion-reduce:[&[data-indeterminate]>*]:animate-none text-success size-[1.5em]");
    expect(
        progressClassName({ shape: "bar", variant: "warn", size: "md" }),
    ).toBe("block w-full overflow-hidden rounded-full border bg-muted-accent before:block before:w-24 [&[data-indeterminate]>*]:animate-pulse motion-reduce:[&[data-indeterminate]>*]:animate-none text-warn h-2");
    expect(
        progressClassName({ shape: "ring", variant: "danger", size: "md" }),
    ).toBe("inline-block shrink-0 [&[data-indeterminate]>*]:animate-spin motion-reduce:[&[data-indeterminate]>*]:animate-none text-danger size-[1.5em]");
});

test("the ring's track is a soft border color", () => {
    expect(progressTrackClassName()).toBe("stroke-muted-light");
});

test("a Progress range falls back and is held to the maximum", () => {
    expect(clampProgress(30, 60)).toEqual({ value: 30, max: 60 });
    expect(clampProgress(10, 0)).toEqual({ value: 10, max: 100 });
    expect(clampProgress(10, -5)).toEqual({ value: 10, max: 100 });
    expect(clampProgress(-4, 10)).toEqual({ value: 0, max: 10 });
    expect(clampProgress(80, 10)).toEqual({ value: 10, max: 10 });
    expect(clampProgress(Number.NaN, Number.NaN)).toEqual({
        value: 0,
        max: 100,
    });
});

test("only a gradient fill has a second color, which is not the first", () => {
    /** The classes of one fill. */
    const fillOf = (
        fill: "solid" | "gradient" | "striped" | "shine" | "slide",
        variant: "warn" | "secondary" = "warn",
    ) => progressFillClassName({ fill, variant });

    expect(fillOf("solid")).toBe("me-auto h-full rounded-full bg-current transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none forced-colors:bg-[Highlight]");
    expect(fillOf("gradient")).toContain("from-current to-secondary");
    expect(fillOf("gradient", "secondary")).toContain("from-current to-primary");
    expect(fillOf("striped")).toContain("animate-stripes");
    expect(fillOf("shine")).toContain("after:animate-shine");
    expect(fillOf("slide")).toContain("animate-slide");
});

test("the size is the height of a bar and the width of a ring", () => {
    const sizes = (["sm", "lg"] as const).map((size) => [
        progressClassName({ shape: "bar", variant: "primary", size })
            .split(" ")
            .filter((name) => name.startsWith("h-")),
        progressClassName({ shape: "ring", variant: "primary", size })
            .split(" ")
            .filter((name) => name.startsWith("size-")),
    ]);

    expect(sizes).toEqual([
        [["h-1.5"], ["size-[1em]"]],
        [["h-3"], ["size-[2em]"]],
    ]);
});
