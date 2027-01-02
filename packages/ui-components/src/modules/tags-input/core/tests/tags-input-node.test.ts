import { expect, test } from "vitest";
import {
    tagsInputClassName,
    tagsInputDefinition,
    tagsInputPartClassName,
    tagsInputTagClassName,
} from "../tags-input-definition.js";
import { addTags, splitTags } from "../tags.js";
import fixture from "./tags-input.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(tagsInputDefinition.schema).toEqual(fixture.schema);
    expect(tagsInputClassName("sm")).toContain("p-0.75");
    expect(tagsInputTagClassName("md")).toContain("h-7");
    expect(tagsInputPartClassName("remove")).toContain("min-w-6");
});

test("text splits at delimiters, new lines and tabs", () => {
    expect(splitTags(" a, b\r\nc\td ,, ", [",", "Enter"])).toEqual([
        "a",
        "b",
        "c",
        "d",
    ]);
    expect(splitTags("a-b]c", ["-", "]"])).toEqual(["a", "b", "c"]);
});

test("a tag is refused for its reason", () => {
    const tags = ["RTL"];
    expect(addTags({ tags, texts: ["rtl", "Theme"] })).toMatchObject({
        tags: ["RTL", "Theme"],
        refused: ["rtl"],
        refusal: { reason: "duplicate" },
    });
    expect(addTags({ tags, texts: ["a"], maximum: 1 }).refusal).toEqual({
        reason: "maximum",
    });
    expect(
        addTags({ tags, texts: ["b", "theme"], options: ["Theme"] }),
    ).toMatchObject({ added: ["Theme"], refusal: { reason: "option" } });
    expect(
        addTags({ tags, texts: ["x"], validate: () => "No" }).refusal,
    ).toEqual({ reason: "invalid", message: "No" });
});
