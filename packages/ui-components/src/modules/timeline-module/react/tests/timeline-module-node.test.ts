import { createElement } from "react";
import { renderWithoutSlots } from "../../../../tests/render-without-slots.js";
import { expect, test } from "vitest";
import { Timeline } from "../../../../elements/timeline/react/timeline.js";
import { TimelineItemModule } from "../timeline-item-module.js";
import { TimelineModule } from "../timeline-module.js";

const html = (props: Parameters<typeof TimelineItemModule>[0]) =>
    renderWithoutSlots(createElement(TimelineItemModule, props));

test("the children come after the text", () => {
    expect(html({ text: "Pack", children: "Ship" })).toMatch(
        />Pack Ship<\/div><\/li>$/,
    );
});

test("a step of your own takes the place of the mark, and the state is still said", () => {
    const html = renderWithoutSlots(
        createElement(
            Timeline,
            { variant: "content" },
            createElement(TimelineItemModule, {
                status: "completed",
                step: "7",
                text: "Paid",
            }),
        ),
    );

    expect(html).toContain('aria-hidden="true">7</span>');
    expect(html).not.toContain("<svg");
    expect(html).toContain("Completed");
});

test("a step without words has no box for them", () => {
    expect(html({ status: "active" })).not.toContain("<div");
});

test("items are the steps, before the children, with Props for each Part", () => {
    const list = renderWithoutSlots(
        createElement(
            TimelineModule,
            {
                items: [
                    {
                        text: "Ordered",
                        content: "Today",
                        stepProps: { id: "first" },
                        connectorProps: { id: "line" },
                        contentProps: { id: "words" },
                    },
                    { text: "Packed" },
                ],
            },
            createElement(TimelineItemModule, { text: "Sent" }),
        ),
    );

    expect(list).toMatch(
        /<span data-status="[a-z]+" id="first".*id="line".*id="words"[^>]*>Ordered Today.*Packed.*Sent/,
    );
});
