import { expect, test } from "vitest";
import {
    selectionAreaDefinition,
    selectionAreaClassName,
    selectionAreaItemClassName,
} from "../selection-area-definition.js";
import fixture from "./selection-area.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(selectionAreaDefinition.schema).toEqual(fixture.schema);
});

test("the class-name helpers return the classes", () => {
    expect(selectionAreaClassName()).toBe("relative flex min-h-24 flex-wrap content-start gap-2 rounded-xl border bg-background p-2 select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary aria-disabled:opacity-50");
    expect(selectionAreaItemClassName()).toBe("rounded-md border bg-background px-3 py-2 text-sm wrap-anywhere text-foreground aria-selected:border-primary aria-selected:bg-muted-accent in-focus:data-current:outline-2 in-focus:data-current:outline-offset-2 in-focus:data-current:outline-primary in-data-pointer-input:data-current:outline-none forced-colors:aria-selected:bg-[Highlight] forced-colors:aria-selected:text-[HighlightText]");
});
