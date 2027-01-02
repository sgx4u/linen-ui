import { expect, test } from "vitest";
import {
    resizableDefinition,
    resizableClassName,
    resizableGripClassName,
    resizableHandleClassName,
} from "../resizable-definition.js";
import fixture from "./resizable.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(resizableDefinition.schema).toEqual(fixture.schema);
});

test("the class-name helpers return the classes", () => {
    expect(resizableClassName("row")).toBe("flex size-full min-h-0 min-w-0 flex-row");
    expect(resizableClassName("column")).toBe("flex size-full min-h-0 min-w-0 flex-col");
    expect(resizableHandleClassName("row")).toBe("peer relative z-1 shrink-0 touch-none bg-border transition-colors after:absolute hover:bg-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:bg-muted-foreground has-[span:active]:cursor-grabbing forced-colors:bg-[ButtonText] w-px cursor-col-resize after:-inset-x-2 after:inset-y-0");
    expect(resizableHandleClassName("column")).toBe("peer relative z-1 shrink-0 touch-none bg-border transition-colors after:absolute hover:bg-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:bg-muted-foreground has-[span:active]:cursor-grabbing forced-colors:bg-[ButtonText] h-px cursor-row-resize after:inset-x-0 after:-inset-y-2");
    expect(resizableGripClassName("row")).toBe("absolute top-1/2 left-1/2 z-1 flex -translate-1/2 cursor-grab items-center justify-center rounded-md border bg-background text-muted-foreground active:cursor-grabbing [&_svg]:size-3 [&_svg]:shrink-0 h-5 w-3.5");
    expect(resizableGripClassName("column")).toBe("absolute top-1/2 left-1/2 z-1 flex -translate-1/2 cursor-grab items-center justify-center rounded-md border bg-background text-muted-foreground active:cursor-grabbing [&_svg]:size-3 [&_svg]:shrink-0 h-3.5 w-5");
});
