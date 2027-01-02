import { expect, test } from "vitest";
import { stackDefinition, stackClassName } from "../stack-definition.js";
import fixture from "./stack.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(stackDefinition.schema).toEqual(fixture.schema);
});

test("the class-name helpers return the classes", () => {
    expect(
        stackClassName({
            direction: "column",
            gap: "md",
            align: "stretch",
            justify: "start",
        }),
    ).toBe("flex max-w-full flex-col gap-4 items-stretch justify-start");
    expect(
        stackClassName({
            direction: "row",
            gap: "md",
            align: "stretch",
            justify: "start",
        }),
    ).toBe("flex max-w-full flex-row flex-wrap gap-4 items-stretch justify-start");
    expect(
        stackClassName({
            direction: "column",
            gap: "none",
            align: "stretch",
            justify: "start",
        }),
    ).toBe("flex max-w-full flex-col gap-0 items-stretch justify-start");
    expect(
        stackClassName({
            direction: "column",
            gap: "xs",
            align: "stretch",
            justify: "start",
        }),
    ).toBe("flex max-w-full flex-col gap-1 items-stretch justify-start");
    expect(
        stackClassName({
            direction: "column",
            gap: "sm",
            align: "stretch",
            justify: "start",
        }),
    ).toBe("flex max-w-full flex-col gap-2 items-stretch justify-start");
    expect(
        stackClassName({
            direction: "column",
            gap: "lg",
            align: "stretch",
            justify: "start",
        }),
    ).toBe("flex max-w-full flex-col gap-6 items-stretch justify-start");
    expect(
        stackClassName({
            direction: "column",
            gap: "xl",
            align: "stretch",
            justify: "start",
        }),
    ).toBe("flex max-w-full flex-col gap-8 items-stretch justify-start");
    expect(
        stackClassName({
            direction: "column",
            gap: "md",
            align: "start",
            justify: "start",
        }),
    ).toBe("flex max-w-full flex-col gap-4 items-start justify-start");
    expect(
        stackClassName({
            direction: "column",
            gap: "md",
            align: "center",
            justify: "start",
        }),
    ).toBe("flex max-w-full flex-col gap-4 items-center justify-start");
    expect(
        stackClassName({
            direction: "column",
            gap: "md",
            align: "end",
            justify: "start",
        }),
    ).toBe("flex max-w-full flex-col gap-4 items-end justify-start");
    expect(
        stackClassName({
            direction: "column",
            gap: "md",
            align: "stretch",
            justify: "center",
        }),
    ).toBe("flex max-w-full flex-col gap-4 items-stretch justify-center");
    expect(
        stackClassName({
            direction: "column",
            gap: "md",
            align: "stretch",
            justify: "end",
        }),
    ).toBe("flex max-w-full flex-col gap-4 items-stretch justify-end");
    expect(
        stackClassName({
            direction: "column",
            gap: "md",
            align: "stretch",
            justify: "between",
        }),
    ).toBe("flex max-w-full flex-col gap-4 items-stretch justify-between");
});
