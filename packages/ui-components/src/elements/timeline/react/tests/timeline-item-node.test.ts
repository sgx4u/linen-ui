import { createElement } from "react";
import { renderWithoutSlots } from "../../../../tests/render-without-slots.js";
import { expect, test } from "vitest";
import { TimelineItemModule } from "../../../../modules/timeline-module/react/timeline-item-module.js";
import {
    TimelineConnector,
    TimelineContent,
    TimelineItem,
    TimelineStep,
} from "../timeline-item.js";
import { Timeline } from "../timeline.js";

/** The server markup of a TimelineItem with these props. */
const html = (props: Parameters<typeof TimelineItemModule>[0]) =>
    renderWithoutSlots(createElement(TimelineItemModule, props));

test("the active item is the current step, and only that one", () => {
    expect(html({ text: "Pack", status: "active" })).toContain('aria-current="step"');
    expect(html({ text: "Pack" })).not.toContain("aria-current");
});

test("a completed and a failed item say so in words", () => {
    expect(html({ text: "Pack", status: "completed" })).toContain("Completed");
    expect(html({ text: "Pack", status: "failed" })).toContain("Failed");
    expect(html({ text: "Pack" })).toMatch(/>Pack<\/div><\/li>$/);
});

test("Parts composed by hand take native props, and a marker needs its root", () => {
    const html = renderWithoutSlots(
        createElement(
            TimelineItem,
            { status: "active", id: "now", className: "p-9" },
            createElement(TimelineStep, { className: "size-9" }, "1"),
            createElement(TimelineConnector, { className: "bg-info" }),
            createElement(TimelineContent, { id: "words" }, "Packing"),
        ),
    );

    expect(html).toMatch(/^<li data-status="active" id="now" class="[^"]*p-9/);
    expect(html).toContain('aria-current="step"');
    expect(html).toMatch(/<span data-status="active" class="[^"]*size-9/);
    expect(html).toContain(">Packing</div></li>");
    expect(html).toMatch(/<span aria-hidden="true" class="[^"]*bg-info/);
    expect(html).toContain('<div id="words"');
    expect(() => renderWithoutSlots(createElement(TimelineStep))).toThrow("TimelineStep must be inside a TimelineItem.");
});

test("only a content Timeline shows a number or a mark, and children take its place", () => {
    const step = (
        variant: "filled" | "outline" | "content",
        status: "pending" | "active" | "completed" | "failed",
        children?: string,
    ) =>
        renderWithoutSlots(
            createElement(
                Timeline,
                { variant },
                createElement(
                    TimelineItem,
                    { status },
                    createElement(TimelineStep, null, children),
                ),
            ),
        );

    expect(step("content", "pending")).toContain("counter(timeline-step)");
    for (const status of ["active", "completed", "failed"] as const) {
        expect(step("content", status)).toContain("<svg");
        expect(step("outline", status)).not.toContain("<svg");
        expect(step("filled", status)).not.toContain("<svg");
    }
    expect(step("content", "completed", "7")).toContain('aria-hidden="true">7</span>');
    expect(step("content", "completed", "7")).not.toContain("<svg");
});

test("a step of false leaves the marker its own dot or number", () => {
    /** The markup of a step of a Timeline. */
    const drawn = (variant: "filled" | "content", step?: false) =>
        renderWithoutSlots(
            createElement(
                Timeline,
                { variant },
                createElement(TimelineItemModule, { text: "Pay", step }),
            ),
        );

    expect(drawn("filled", false)).toBe(drawn("filled"));
    expect(drawn("content", false)).toBe(drawn("content"));
});

test("the words for a status can be those of the app", () => {
    const done = html({
        text: "Pack",
        status: "completed",
        statusLabel: "Terminé",
    });

    expect(done).toContain(">Terminé</span>");
    expect(done).not.toContain("Completed");
    expect(html({ status: "active", statusLabel: "En cours" })).toContain(">En cours</span>");
});
