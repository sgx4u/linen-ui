import { expect, test } from "vitest";
import { sheetDefinition } from "../sheet-definition.js";
import fixture from "./sheet.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(sheetDefinition.schema).toEqual(fixture.schema);
});
