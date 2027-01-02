import { expect, test } from "vitest";
import { galleryDefinition } from "../gallery-definition.js";
import fixture from "./gallery.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(galleryDefinition.schema).toEqual(fixture.schema);
});
