import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { TimelineItemModule } from "../../../../modules/timeline-module/react/timeline-item-module.js";
import { TimelineModule } from "../../../../modules/timeline-module/react/timeline-module.js";
import { draw, host } from "../../../../tests/core/draw.js";
import { timelineProps } from "../../core/timeline-definition.js";
import { Timeline } from "../timeline.js";

const slots = (name: string): HTMLElement[] => [
    ...host.querySelectorAll<HTMLElement>(`[data-slot=timeline-${name}]`),
];

/** The box of a line, with its part in the gap, which is its `::after`. */
function lineBox(line: HTMLElement): Record<"start" | "end", number> {
    const box = line.getBoundingClientRect();
    const after = getComputedStyle(line, "::after");
    const down = box.width === 2;

    return down
        ? { start: box.top, end: box.bottom + Number.parseFloat(after.height) }
        : { start: box.left, end: box.right + Number.parseFloat(after.width) };
}

/** Three steps, each in the wrapper a Page document puts around a Node. */
const inNodes = (
    <>
        {["One", "Two words", "Three"].map((text, index) => (
            <div key={text} data-ui-node={text} className="contents">
                <TimelineItemModule
                    text={text}
                    status={index === 1 ? "completed" : "pending"}
                />
            </div>
        ))}
    </>
);
const direct = ["One", "Two words", "Three"].map((text, index) => (
    <TimelineItemModule
        key={text}
        text={text}
        status={index === 1 ? "completed" : "pending"}
    />
));

test.each(
    timelineProps.orientation.values.flatMap((orientation) =>
        (
            [
                ["steps", direct],
                ["Nodes", inNodes],
            ] as [string, ReactElement][]
        ).map(([name, steps]) => [orientation, name, steps] as const),
    ),
)(
    "a %s line of %s goes from marker to marker through any gap, and stops at the last",
    (orientation, _, steps) => {
        draw(
            renderToStaticMarkup(
                <Timeline orientation={orientation} className="gap-9">
                    {steps}
                </Timeline>,
            ),
        );
        const markers = slots("step").map((marker) =>
            marker.getBoundingClientRect(),
        );
        const lines = slots("connector");
        const down = orientation.startsWith("vertical");

        for (const index of [0, 1]) {
            const line = lineBox(lines[index] as HTMLElement);
            const from = markers[index] as DOMRect;
            const to = markers[index + 1] as DOMRect;
            expect(line.start).toBeCloseTo(down ? from.bottom : from.right, 0);
            expect(line.end).toBeCloseTo(down ? to.top : to.left, 0);
        }
        expect((lines[2] as HTMLElement).offsetParent).toBeNull();
        // Green up to the last completed step, which is the second.
        const colors = lines.map(
            (line) => getComputedStyle(line).backgroundColor,
        );
        expect(colors[0]).toBe(colors[1]);
        expect(colors[0]).not.toBe(colors[2]);
    },
);

test("a Timeline in the last step keeps its own lines", () => {
    draw(
        renderToStaticMarkup(
            <TimelineModule
                items={[
                    { text: "Ordered" },
                    {
                        text: "Packed",
                        content: (
                            <TimelineModule
                                orientation="horizontal"
                                items={[
                                    { text: "Boxed" },
                                    { text: "Labelled" },
                                ]}
                            />
                        ),
                    },
                ]}
            />,
        ),
    );

    expect(
        slots("connector").map((line) => line.offsetParent !== null),
    ).toEqual([true, false, true, false]);
});

test("a Timeline in a step counts its own steps, and the one around it goes on", () => {
    const inner = (
        <TimelineModule
            variant="content"
            items={[{ text: "Boxed" }, { text: "Labelled" }]}
        />
    );
    draw(
        renderToStaticMarkup(
            <TimelineModule
                variant="content"
                items={[
                    { text: "Ordered" },
                    { text: "Packed", content: inner },
                    { text: "Sent" },
                ]}
            />,
        ),
    );
    // Only the layout shows a counter: i, ii and iii are 1, 2 and 3 letters wide.
    const style = document.createElement("style");
    style.textContent = "[data-slot=timeline-step-mark] > ::before { content: counter(timeline-step, lower-roman) !important }";
    host.append(style);
    const widths = slots("step-mark").map(
        (mark) =>
            (mark.firstElementChild as Element).getBoundingClientRect().width,
    );

    expect(
        widths.map((width) => Math.round(width / (widths[0] as number))),
    ).toEqual([1, 2, 1, 2, 3]);
});
