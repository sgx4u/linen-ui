import { expect, test } from "vitest";
import {
    messageClassName,
    messageBubbleClassName,
    messageDefinition,
} from "../message-definition.js";
import fixture from "./message.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(messageDefinition.schema).toEqual(fixture.schema);
});

test("the class-name helpers return the classes", () => {
    expect(messageClassName("start")).toBe("flex gap-2 wrap-anywhere flex-row");
    expect(messageClassName("end")).toBe("flex gap-2 wrap-anywhere flex-row-reverse");
    expect(
        messageBubbleClassName({
            align: "start",
            variant: "auto",
            radius: "lg",
        }),
    ).toBe("w-fit max-w-sm px-3 py-2 text-sm whitespace-pre-wrap [&_.text-muted-foreground:not(.bg-muted,.bg-muted-accent)]:text-inherit [&_a]:text-inherit [&_a]:underline [&_a:focus-visible]:outline-current bg-muted text-foreground rounded-lg");
    expect(
        messageBubbleClassName({ align: "end", variant: "auto", radius: "lg" }),
    ).toBe("w-fit max-w-sm px-3 py-2 text-sm whitespace-pre-wrap [&_.text-muted-foreground:not(.bg-muted,.bg-muted-accent)]:text-inherit [&_a]:text-inherit [&_a]:underline [&_a:focus-visible]:outline-current ms-auto bg-primary text-primary-foreground rounded-lg");
});

test("a Variant takes the place of the color of the side", () => {
    const classes = messageBubbleClassName({
        align: "end",
        variant: "danger",
        radius: "none",
    }).split(" ");

    expect(classes).toEqual(
        expect.arrayContaining(["ms-auto", "bg-danger", "rounded-none"]),
    );
    expect(classes).not.toContain("bg-primary");
});
