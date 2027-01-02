import { expect, test } from "vitest";
import { dialogClassName, dialogDefinition } from "../dialog-definition.js";
import fixture from "./dialog.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(dialogDefinition.schema).toEqual(fixture.schema);
});

test("the class-name helper returns the classes of a size and a padding", () => {
    const classes = dialogClassName({ size: "md", padding: "md" }).split(" ");

    expect(classes.slice(-2)).toEqual(["max-w-lg", "p-6"]);
    expect(classes).toEqual(
        expect.arrayContaining([
            "bg-background",
            "backdrop:bg-overlay",
            "backdrop:backdrop-blur-sm",
        ]),
    );
});

test("a Dialog that fits its content is not as wide as the window", () => {
    const classes = dialogClassName({ size: "fit", padding: "none" }).split(" ");

    expect(classes).toEqual(expect.arrayContaining(["w-fit", "p-0"]));
    expect(classes).not.toContain("w-[calc(100%-2rem)]");
});
