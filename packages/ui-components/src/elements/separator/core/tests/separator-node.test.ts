import { expect, test } from "vitest";
import {
    separatorDefinition,
    separatorClassName,
} from "../separator-definition.js";
import fixture from "./separator.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(separatorDefinition.schema).toEqual(fixture.schema);
});

test("the class-name helpers return the classes", () => {
    expect(
        separatorClassName({
            orientation: "horizontal",
            variant: "solid",
            size: "sm",
        }),
    ).toBe("shrink-0 forced-colors:bg-[CanvasText] w-full bg-border h-px");
    expect(
        separatorClassName({
            orientation: "vertical",
            variant: "gradient",
            size: "lg",
        }),
    ).toBe("shrink-0 forced-colors:bg-[CanvasText] min-h-full self-stretch from-transparent via-border to-transparent w-1 bg-linear-to-b");
});
