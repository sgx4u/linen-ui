import { expect, test } from "vitest";
import {
    stickyBoxDefinition,
    stickyBoxClassName,
} from "../sticky-box-definition.js";
import fixture from "./sticky-box.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(stickyBoxDefinition.schema).toEqual(fixture.schema);
});

test("the class-name helpers return the classes", () => {
    expect(stickyBoxClassName("top")).toBe("sticky z-10 max-w-full top-0");
    expect(stickyBoxClassName("bottom")).toBe("sticky z-10 max-w-full bottom-0");
});
