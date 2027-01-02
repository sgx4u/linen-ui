import { expect, test } from "vitest";
import {
    floatingActionButtonDefinition,
    floatingActionButtonClassName,
} from "../floating-action-button-definition.js";
import fixture from "./floating-action-button.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(floatingActionButtonDefinition.schema).toEqual(fixture.schema);
});

test("the class-name helpers return the classes", () => {
    expect(floatingActionButtonClassName("bottom-end")).toBe("fixed z-40 *:min-h-14 *:min-w-14 *:rounded-full *:shadow-md inset-e-6 bottom-6");
    expect(floatingActionButtonClassName("bottom-start")).toBe("fixed z-40 *:min-h-14 *:min-w-14 *:rounded-full *:shadow-md inset-s-6 bottom-6");
    expect(floatingActionButtonClassName("bottom-center")).toBe("fixed z-40 *:min-h-14 *:min-w-14 *:rounded-full *:shadow-md bottom-6 left-1/2 w-max max-w-[calc(100%-3rem)] -translate-x-1/2");
    expect(floatingActionButtonClassName("top-end")).toBe("fixed z-40 *:min-h-14 *:min-w-14 *:rounded-full *:shadow-md inset-e-6 top-6");
    expect(floatingActionButtonClassName("top-start")).toBe("fixed z-40 *:min-h-14 *:min-w-14 *:rounded-full *:shadow-md inset-s-6 top-6");
});
