import { expect, test } from "vitest";
import {
    questionnaireClassName,
    questionnaireDefinition,
    questionnairePartClassName,
} from "../questionnaire-definition.js";
import fixture from "./questionnaire.fixture.json" with { type: "json" };
import { questionnaireItemDefinition } from "../questionnaire-item-definition.js";
import itemFixture from "./questionnaire-item.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(questionnaireDefinition.schema).toEqual(fixture.schema);
});

test("a chosen option has a primary border, and the next question slides", () => {
    expect(questionnaireClassName()).toContain("w-full");
    expect(questionnairePartClassName("option")).toContain("has-[>input:checked,>[data-slot=checkbox-wrapper]>input:checked]:border-primary");
    expect(questionnairePartClassName("option").split(" ")).toContain("border");
    expect(questionnairePartClassName("item")).toContain("motion-reduce:transition-none");
});

test("the generated schema of the questionnaire item matches its Definition", () => {
    expect(questionnaireItemDefinition.schema).toEqual(itemFixture.schema);
});
