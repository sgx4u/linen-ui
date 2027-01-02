import { expect, test } from "vitest";
import {
    timelineConnectorClassName,
    timelineContentClassName,
    timelineItemClassName,
    timelineItemDefinition,
    timelineStepClassName,
} from "../timeline-item-definition.js";
import fixture from "./timeline-item.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(timelineItemDefinition.schema).toEqual(fixture.schema);
});

test("a filled marker is a disc, an outline one has a dot, and a content one has neither", () => {
    const filled = timelineStepClassName({
        status: "failed",
        variant: "filled",
    });
    const outline = timelineStepClassName({
        status: "failed",
        variant: "outline",
    });
    const content = timelineStepClassName({
        status: "failed",
        variant: "content",
    });

    expect(filled).toContain("bg-danger text-danger-foreground");
    expect(filled).not.toContain("border-2");
    for (const ring of [outline, content])
        expect(ring).toContain("border-danger text-danger");
    expect(outline).toContain("before:absolute");
    expect(content).not.toContain("before:absolute");
});

test("the orientation gives the side of the marker, the line and the words", () => {
    expect(timelineItemClassName("vertical-reverse")).toContain("flex-row-reverse");
    expect(timelineItemClassName("horizontal")).toContain("flex-col-reverse");
    expect(timelineConnectorClassName("vertical")).toContain("inset-s-");
    expect(timelineConnectorClassName("vertical-reverse")).toContain("inset-e-");
    expect(timelineContentClassName("vertical")).toContain("text-start");
    expect(timelineContentClassName("horizontal")).toContain("text-center");
});
