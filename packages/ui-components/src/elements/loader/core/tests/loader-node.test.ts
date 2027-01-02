import { expect, test } from "vitest";
import {
    loaderClassName,
    loaderDefinition,
    loaderPieceClassName,
} from "../loader-definition.js";
import fixture from "./loader.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(loaderDefinition.schema).toEqual(fixture.schema);
});

test("the class-name helpers return the classes", () => {
    expect(loaderClassName("spin")).toBe("inline-flex size-[1em] shrink-0 animate-spin motion-reduce:animate-none");
});

test("the spokes and the dots move, and the mark around them does not", () => {
    for (const variant of ["spokes", "dots"] as const) {
        expect(loaderClassName(variant)).not.toContain("animate-");
        expect(loaderPieceClassName(variant)).toContain("motion-reduce:animate-none");
    }
    expect(loaderPieceClassName("dots")).not.toBe(
        loaderPieceClassName("spokes"),
    );
});
