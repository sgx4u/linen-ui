import { expect, test } from "vitest";
import { accordionDefinition } from "../accordion-definition.js";
import { accordionItemDefinition } from "../accordion-item-definition.js";
import itemFixture from "./accordion-item.fixture.json" with { type: "json" };
import fixture from "./accordion.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(accordionDefinition.schema).toEqual(fixture.schema);
});

test("the generated schema matches the Definition of an AccordionItem", () => {
    expect(accordionItemDefinition.schema).toEqual(itemFixture.schema);
});
