import { expect, test } from "vitest";
import { carouselDefinition } from "../carousel-definition.js";
import fixture from "./carousel.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(carouselDefinition.schema).toEqual(fixture.schema);
});
