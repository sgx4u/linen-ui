import { expect, test } from "vitest";
import {
    breadcrumbClassName,
    breadcrumbDefinition,
    breadcrumbHiddenCount,
    breadcrumbPartClassName,
} from "../breadcrumb-definition.js";
import fixture from "./breadcrumb.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(breadcrumbDefinition.schema).toEqual(fixture.schema);
});

test("the class-name helpers return the classes", () => {
    expect(breadcrumbClassName()).toBe("m-0 flex list-none flex-wrap items-center gap-2 ps-0 text-sm text-foreground");
    expect(breadcrumbPartClassName("item")).toBe("flex gap-2");
    expect(breadcrumbPartClassName("link")).toBe("text-muted-foreground no-underline hover:text-foreground aria-[current=page]:text-foreground aria-[current=page]:no-underline");
    expect(breadcrumbPartClassName("current")).toBe("font-semibold");
});

test.each([
    { room: 400, count: 0 },
    { room: 399, count: 1 },
    { room: 350, count: 1 },
    { room: 349, count: 2 },
    // There is no more to take away.
    { room: 10, count: 2 },
])("$count steps leave a trail of 400 in $room pixels", ({ room, count }) => {
    expect(
        breadcrumbHiddenCount({
            total: 400,
            middle: [80, 100],
            gap: 8,
            more: 30,
            room,
        }),
    ).toBe(count);
});
