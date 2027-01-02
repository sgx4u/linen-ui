import { expect, test } from "vitest";
import { tabPanelDefinition } from "../tab-panel-definition.js";
import fixture from "./tab-panel.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(tabPanelDefinition.schema).toEqual(fixture.schema);
});
