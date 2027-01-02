import { createElement } from "react";
import { renderWithoutSlots } from "../../../../tests/render-without-slots.js";
import { expect, test } from "vitest";
import { SelectionArea, SelectionAreaItem } from "../selection-area.js";

test("an item says whether it is picked", () => {
    const html = renderWithoutSlots(
        createElement(
            SelectionArea,
            { label: "Files", picked: ["b"], onPickedChange: () => undefined },
            createElement(SelectionAreaItem, { id: "a" }, "A"),
            createElement(SelectionAreaItem, { id: "b" }, "B"),
        ),
    );
    expect(html).toContain('role="listbox" aria-multiselectable="true" aria-label="Files"');
    expect(html).toMatch(
        /data-area-item="a" role="option" aria-selected="false">A/,
    );
    expect(html).toMatch(
        /data-area-item="b" role="option" aria-selected="true">B/,
    );
});

test("an item outside a SelectionArea is not selected", () => {
    expect(
        renderWithoutSlots(createElement(SelectionAreaItem, { id: "a" }, "A")),
    ).toMatch(/^<div id="a" .*aria-selected="false">A/);
});

test("the area and an item take native props and a className", () => {
    const html = renderWithoutSlots(
        createElement(
            SelectionArea,
            {
                label: "Files",
                picked: [],
                onPickedChange: () => undefined,
                className: "p-9",
                tabIndex: -1,
                lang: "en",
            },
            createElement(
                SelectionAreaItem,
                { id: "a", className: "px-9", title: "First" },
                "A",
            ),
        ),
    );

    expect(html).toContain('lang="en"');
    expect(html).toContain('tabindex="-1"');
    expect(html).toMatch(/class="[^"]*p-9"/);
    expect(html).toMatch(/title="First" [^>]*class="[^"]*px-9"/);
});
