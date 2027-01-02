import { expect, test } from "vitest";
import {
    autoScrollerButtonClassName,
    autoScrollerDefinition,
} from "../auto-scroller-definition.js";
import fixture from "./auto-scroller.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(autoScrollerDefinition.schema).toEqual(fixture.schema);
});

test("the button comes and goes at the speed and the curve of the theme", () => {
    expect(autoScrollerButtonClassName(true).split(" ")).toEqual(
        expect.arrayContaining(["duration-normal", "ease-appear"]),
    );
});
