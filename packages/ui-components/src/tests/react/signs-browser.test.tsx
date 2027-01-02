/** The sign of a number stands before it, also in a page read right to left. */

import type { ReactNode } from "react";
import { expect, test } from "vitest";
import { page } from "vitest/browser";
import { Heatmap } from "../../elements/chart/react/heatmap.js";
import { EventCalendar } from "../../elements/event-calendar/react/event-calendar.js";
import { Slider } from "../../elements/slider/react/slider.js";
import { mount } from "../mount.js";
import { stylePage } from "../style-page.js";

const events = [1, 2, 3, 4, 5].map((hour) => ({
    id: String(hour),
    title: `Check ${String(hour)}`,
    start: `2027-01-05T0${String(hour)}:00:00Z`,
    end: `2027-01-05T0${String(hour)}:30:00Z`,
}));

const calendar = (more?: string): ReactNode => (
    <EventCalendar
        events={events}
        defaultDate="2027-01-05"
        timeZone="UTC"
        {...(more !== undefined && { labels: { more } })}
    />
);

/** Gives the characters from `sign` on, in the order they stand from the left. */
function drawnFrom(host: HTMLElement, sign: string): string {
    const walker = document.createTreeWalker(host, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
        const text = walker.currentNode.textContent ?? "";
        const at = text.indexOf(sign);
        if (at === -1) continue;

        return [at, at + 1]
            .map((from) => {
                const range = document.createRange();
                range.setStart(walker.currentNode, from);
                range.setEnd(walker.currentNode, from + 1);

                return {
                    letter: text[from],
                    left: range.getBoundingClientRect().left,
                };
            })
            .sort((one, other) => one.left - other.left)
            .map(({ letter }) => letter)
            .join("");
    }

    return "";
}

test.each([
    { name: "the events a day hides", drawn: calendar(), sign: "+", is: "+2" },
    {
        name: "the events a day hides, in Arabic",
        drawn: calendar("+{count} أخرى"),
        sign: "+",
        is: "+2",
    },
    {
        name: "the value of a Slider",
        drawn: (
            <Slider
                label="Warmth"
                min={-9}
                max={9}
                defaultValue={-5}
                showValue
            />
        ),
        sign: "-",
        is: "-5",
    },
    {
        name: "a cell of a Heatmap",
        drawn: (
            <Heatmap
                label="Warmth"
                rows={["Mon"]}
                columns={["Night"]}
                values={[[-4]]}
                showValues
            />
        ),
        sign: "-",
        is: "-4",
    },
])("$name", async ({ drawn, sign, is }) => {
    await page.viewport(1000, 800);
    const { host } = mount(<div dir="rtl">{drawn}</div>);
    await stylePage();

    expect(drawnFrom(host, sign)).toBe(is);
});
