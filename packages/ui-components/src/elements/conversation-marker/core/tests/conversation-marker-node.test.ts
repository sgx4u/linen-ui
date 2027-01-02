import { expect, test } from "vitest";
import {
    conversationMarkerDefinition,
    conversationMarkerClassName,
} from "../conversation-marker-definition.js";
import fixture from "./conversation-marker.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(conversationMarkerDefinition.schema).toEqual(fixture.schema);
});

test("the class-name helpers return the classes", () => {
    expect(conversationMarkerClassName("note")).toBe("flex items-center gap-2 text-sm wrap-anywhere justify-center text-muted-foreground");
    expect(conversationMarkerClassName("row")).toBe("flex items-center gap-2 text-sm wrap-anywhere rounded-md border p-3 text-foreground");
    expect(conversationMarkerClassName("divider")).toBe("flex items-center gap-2 text-sm wrap-anywhere text-center text-muted-foreground before:h-px before:min-w-6 before:flex-1 before:bg-border after:h-px after:min-w-6 after:flex-1 after:bg-border forced-colors:before:bg-[CanvasText] forced-colors:after:bg-[CanvasText]");
});
