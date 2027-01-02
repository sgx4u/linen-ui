import { expect, test } from "vitest";
import {
    tableDefinition,
    tableClassName,
    tablePartClassName,
} from "../table-definition.js";
import fixture from "./table.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(tableDefinition.schema).toEqual(fixture.schema);
});

test("the class-name helpers return the classes", () => {
    expect(tableClassName("comfortable")).toBe("relative w-full overflow-x-auto text-foreground text-sm");
    expect(tableClassName("compact")).toBe("relative w-full overflow-x-auto text-foreground text-xs");
    expect(tablePartClassName("caption", "comfortable")).toBe("mt-2 caption-bottom text-sm text-muted-foreground");
    expect(tablePartClassName("header", "comfortable")).toBe("border-b");
    expect(tablePartClassName("body", "compact")).toBe("align-middle");
    expect(tablePartClassName("footer", "compact")).toBe("border-t font-medium");
    expect(tablePartClassName("row", "comfortable")).toBe("border-b");
    expect(tablePartClassName("head", "comfortable")).toBe("text-start font-medium max-w-56 wrap-break-word px-3 py-2");
    expect(tablePartClassName("head", "compact")).toBe("text-start font-medium max-w-56 wrap-break-word px-2 py-1");
    expect(tablePartClassName("cell", "comfortable")).toBe("text-start max-w-56 wrap-break-word px-3 py-2");
    expect(tablePartClassName("cell", "compact")).toBe("text-start max-w-56 wrap-break-word px-2 py-1");
});
