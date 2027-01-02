import { expect, test } from "vitest";
import { mentionDefinition } from "../mention-definition.js";
import { goesOn, mentionAt } from "../mention-match.js";
import fixture from "./mention.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(mentionDefinition.schema).toEqual(fixture.schema);
});

test("a word counts only at the start of a word", () => {
    expect(mentionAt("@", 1, ["@"])).toEqual({
        character: "@",
        start: 0,
        query: "",
    });
    expect(mentionAt("hi\n#in more", 6, ["@", "#"])).toEqual({
        character: "#",
        start: 3,
        query: "in",
    });
    expect(mentionAt("a@b", 3, ["@"])).toBeUndefined();
});

test("a query goes on over spaces, from the nearest character to the caret", () => {
    expect(mentionAt("Ask @Ada Lo", 11, ["@"])).toEqual({
        character: "@",
        start: 4,
        query: "Ada Lo",
    });
    expect(mentionAt("@Ada and @Al", 12, ["@"])?.query).toBe("Al");
    expect(mentionAt("@ 5", 3, ["@"])).toBeUndefined();
    expect(mentionAt("@Ada\nand", 8, ["@"])).toBeUndefined();
    const options = [{ label: "Ada" }, { label: "Ada Lovelace" }];
    expect(goesOn(options, "ada ")).toEqual([options[1]]);
    expect(goesOn(options, "ada is")).toEqual([]);
});

test("a query ends after forty characters", () => {
    expect(mentionAt(`@${"a".repeat(40)}`, 41, ["@"])?.query).toHaveLength(40);
    expect(mentionAt(`@${"a".repeat(41)}`, 42, ["@"])).toBeUndefined();
});
