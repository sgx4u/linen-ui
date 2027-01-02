import { expect, test } from "vitest";
import {
    attachmentDefinition,
    attachmentClassName,
} from "../attachment-definition.js";
import fixture from "./attachment.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(attachmentDefinition.schema).toEqual(fixture.schema);
});

test("the class-name helpers return the classes", () => {
    expect(attachmentClassName({ state: "ready", layout: "row" })).toBe("flex max-w-full flex-wrap items-center gap-2 rounded-md border bg-card p-3 text-sm wrap-anywhere text-foreground [--button-corner:calc(var(--radius-md)/2)]");
    expect(attachmentClassName({ state: "uploading", layout: "row" })).toBe("flex max-w-full flex-wrap items-center gap-2 rounded-md border bg-card p-3 text-sm wrap-anywhere text-foreground [--button-corner:calc(var(--radius-md)/2)] border-primary");
    expect(attachmentClassName({ state: "failed", layout: "row" })).toBe("flex max-w-full flex-wrap items-center gap-2 rounded-md border bg-card p-3 text-sm wrap-anywhere text-foreground [--button-corner:calc(var(--radius-md)/2)] border-danger");
});
