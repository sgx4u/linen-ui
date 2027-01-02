import { expect, test } from "vitest";
import { kanbanDefinition } from "../kanban-definition.js";
import fixture from "./kanban.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(kanbanDefinition.schema).toEqual(fixture.schema);
});
