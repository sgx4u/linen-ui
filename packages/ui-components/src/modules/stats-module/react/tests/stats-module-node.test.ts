import { createElement } from "react";
import { renderWithoutSlots } from "../../../../tests/render-without-slots.js";
import {
    applyBatch,
    cn,
    createPageDocument,
    pageComponent,
    type PageCatalogType,
} from "linen-ui";
import { ArrowUp, Minus } from "lucide-react";
import { expect, test } from "vitest";
import { renderPage, type PageRegistryType } from "linen-ui/react";
import { StatsModule, type StatsModulePropsType } from "../stats-module.js";
import { iconClassName } from "../../../../elements/icon/core/icon-definition.js";
import {
    statsClassName,
    statsDefinition,
    statsTrendClassName,
} from "../../../../elements/stats/core/stats-definition.js";
import {
    textClassName,
    type TextVariantType,
} from "../../../../elements/text/core/text-definition.js";
import { visuallyHiddenClassName } from "../../../../elements/visually-hidden/core/visually-hidden-definition.js";

/** The classes of a Text as server HTML writes them. */
const textClasses = (variant: TextVariantType, own?: string): string =>
    cn(textClassName({ variant, color: "default" }), own).replaceAll(
        "&",
        "&amp;",
    );

const registry: PageRegistryType = {
    Stats(props) {
        return createElement(StatsModule, props as StatsModulePropsType);
    },
};

test("a tile holds its label, value and helper, and a mark whose words are read once", () => {
    expect(
        renderWithoutSlots(
            createElement(StatsModule, {
                label: "Seats",
                value: "12",
                helper: "This month",
                trend: "up",
            }),
        ),
    ).toBe(
        `<div class="${statsClassName()}">` +
            `<p class="${textClasses("small")}">Seats</p>` +
            `<p class="${textClasses("body", "text-2xl font-semibold")}">12</p>` +
            `<p class="${textClasses("small")}">This month</p>` +
            `<span class="${statsTrendClassName("up")}">` +
            renderWithoutSlots(
                createElement(ArrowUp, {
                    className: iconClassName("sm"),
                    "aria-hidden": true,
                }),
            ) +
            `<span class="${visuallyHiddenClassName()}">Trending up</span>` +
            "</span></div>",
    );
});

test("a trend is announced as words, and a helper is left out when it is absent", () => {
    const up = renderWithoutSlots(
        createElement(StatsModule, {
            label: "Seats",
            value: "12",
            helper: "This month",
            trend: "up",
        }),
    );
    const down = renderWithoutSlots(
        createElement(StatsModule, {
            label: "Seats",
            value: "12",
            trend: "down",
        }),
    );
    const still = renderWithoutSlots(
        createElement(StatsModule, {
            label: "Seats",
            value: "12",
            trend: "neutral",
        }),
    );
    const none = renderWithoutSlots(
        createElement(StatsModule, { label: "Seats", value: "12" }),
    );

    expect(up).toContain("Trending up");
    expect(up).toContain("This month");
    expect(up).toContain("lucide-arrow-up");
    expect(down).toContain("Trending down");
    expect(down).toContain("lucide-arrow-down");
    expect(down).not.toContain("This month");
    expect(none).not.toMatch(/No change|Trending|<svg/);
    expect(still).toContain("No change");
    expect(still).toContain(
        renderWithoutSlots(
            createElement(Minus, {
                className: iconClassName("sm"),
                "aria-hidden": true,
            }),
        ),
    );

    createElement(StatsModule, {
        label: "Seats",
        value: "12",
        // @ts-expect-error "sideways" is not a trend
        trend: "sideways",
    });
});

test("a Stats Node renders the same markup as the hand-written JSX", () => {
    const catalog: PageCatalogType = {
        components: { Stats: pageComponent(statsDefinition) },
        children: { Stats: [] },
    };

    const page = createPageDocument({
        type: "Stats",
        props: {
            label: "Seats",
            value: "12",
            helper: "This month",
            trend: "up",
        },
        catalog,
    });

    const rendered = renderWithoutSlots(
        renderPage({ document: page, registry }).element,
    );

    const written = renderWithoutSlots(
        createElement(
            "div",
            { "data-ui-node": page.root, style: { display: "contents" } },
            createElement(StatsModule, {
                label: "Seats",
                value: "12",
                helper: "This month",
                trend: "up",
            }),
        ),
    );

    expect(rendered).toBe(written);

    const unknown = applyBatch({
        document: page,
        batch: [{ op: "update", id: page.root, props: { trend: "sideways" } }],
        catalog,
    });

    expect(unknown.result.ok).toBe(false);
});

test("the Props of each Part reach it", () => {
    const html = renderWithoutSlots(
        createElement(StatsModule, {
            label: "Seats",
            value: "12",
            helper: "Today",
            trend: "up",
            labelProps: { id: "what" },
            valueProps: { id: "count" },
            helperProps: { id: "when" },
            trendProps: { id: "way" },
        }),
    );

    for (const id of ["what", "count", "when", "way"])
        expect(html).toContain(`id="${id}"`);
});
