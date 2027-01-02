import { expect, test } from "vitest";
import {
    descriptionListClassName,
    descriptionListDefinition,
} from "../description-list-definition.js";
import fixture from "./description-list.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(descriptionListDefinition.schema).toEqual(fixture.schema);
});

test("lines are drawn only when divided, and not over the first row", () => {
    const input = { orientation: "vertical", columns: 2, size: "md" } as const;

    const plain = descriptionListClassName({ ...input, divided: false });
    const divided = descriptionListClassName({ ...input, divided: true });

    expect(plain).not.toContain("border-t");
    expect(divided).toContain("@md:[&>:nth-child(2)]:border-t-0");
    expect(divided).toContain("gap-y-0");
    expect(divided).not.toContain("gap-y-4");
});
