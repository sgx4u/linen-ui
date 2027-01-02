import { messageBubbleClassName } from "../../../../elements/message/core/message-definition.js";
import { expect, test } from "vitest";
import {
    inlineCitationDefinition,
    inlineCitationPartClassName,
} from "../inline-citation-definition.js";
import fixture from "./inline-citation.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(inlineCitationDefinition.schema).toEqual(fixture.schema);
});

test("the pill keeps its own text color in the bubble of a Message", () => {
    const pill = inlineCitationPartClassName("pill").split(" ");
    const bubble = messageBubbleClassName({
        align: "end",
        variant: "auto",
        radius: "lg",
    });

    expect(pill).toContain("bg-muted-accent");
    expect(bubble).toContain(":not(.bg-muted,.bg-muted-accent)");
});
