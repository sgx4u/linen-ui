import { expect, test } from "vitest";
import { fileInputDefinition } from "../file-input-definition.js";
import fixture from "./file-input.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(fileInputDefinition.schema).toEqual(fixture.schema);
});

test("the description says that the files are uploaded", () => {
    expect(fileInputDefinition.description).toBe("Takes files from the user, to upload.");
});
