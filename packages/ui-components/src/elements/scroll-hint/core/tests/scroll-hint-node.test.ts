import { expect, test } from "vitest";
import {
    scrollHintClassName,
    scrollHintDefinition,
} from "../scroll-hint-definition.js";
import fixture from "./scroll-hint.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(scrollHintDefinition.schema).toEqual(fixture.schema);
});

test("the box gives the fades their color and size", () => {
    const classes = scrollHintClassName({ fadeColor: "card", fadeSize: "xl" });

    expect(classes).toContain("[--hint-color:var(--color-card)]");
    expect(classes).toContain("[--hint-size:5rem]");
});
