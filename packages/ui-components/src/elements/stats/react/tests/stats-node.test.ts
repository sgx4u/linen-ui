import { createElement } from "react";
import { renderWithoutSlots } from "../../../../tests/render-without-slots.js";
import { missingPartComponents } from "linen-ui";
import { expect, test } from "vitest";
import * as entry0 from "../stats.js";
import { statsDefinition } from "../../core/stats-definition.js";
import {
    StatsHelper,
    StatsLabel,
    Stats,
    StatsTrend,
    StatsValue,
} from "../stats.js";

/** What the Component's folder exports, as a copied folder does. */
const entry = { ...entry0 };

test("every Part of the Definition has a component", () => {
    expect(missingPartComponents(statsDefinition, Object.keys(entry))).toEqual(
        [],
    );
});

test("the Parts compose by hand, with a class and a native Prop", () => {
    const html = renderWithoutSlots(
        createElement(
            Stats,
            { id: "orders", className: "p-4" },
            createElement(StatsLabel, { className: "a" }, "Orders"),
            createElement(StatsValue, { className: "b" }, "12"),
            createElement(StatsHelper, { id: "when" }, "Today"),
            createElement(StatsTrend, { trend: "up", className: "c" }, "+12%"),
        ),
    );

    expect(html).toMatch(/^<div id="orders" class="[^"]* p-4">/);
    expect(html).toMatch(/<p class="[^"]* a">Orders<\/p>/);
    expect(html).toMatch(/<p class="[^"]* b">12<\/p>/);
    expect(html).toContain('<p id="when"');
    expect(html).toMatch(/ c">\+12%<span[^>]*>Trending up<\/span><\/span>/);
    expect(html).not.toContain("<svg");
});

test("the words of a trend are those of its label when it has one", () => {
    const html = renderWithoutSlots(
        createElement(StatsTrend, { trend: "down", label: "Fewer errors" }),
    );

    expect(html).toContain(">Fewer errors</span>");
    expect(html).not.toContain("Trending down");
});
