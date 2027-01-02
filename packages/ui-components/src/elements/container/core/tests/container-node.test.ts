import { expect, test } from "vitest";
import {
    containerDefinition,
    containerClassName,
} from "../container-definition.js";
import fixture from "./container.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(containerDefinition.schema).toEqual(fixture.schema);
});

test("the class-name helpers return the classes", () => {
    expect(containerClassName("mobile")).toBe("mx-auto w-full px-4 max-w-xl");
    expect(containerClassName("tablet")).toBe("mx-auto w-full px-4 max-w-3xl");
    expect(containerClassName("laptop")).toBe("mx-auto w-full px-4 max-w-5xl");
    expect(containerClassName("desktop")).toBe("mx-auto w-full px-4 max-w-7xl");
    expect(containerClassName("wide")).toBe("mx-auto w-full px-4 max-w-wide");
});
