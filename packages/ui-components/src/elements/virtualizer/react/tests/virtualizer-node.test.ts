import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test, vi } from "vitest";
import { Virtualizer } from "../virtualizer.js";

test("the server draws the overscan at the start, in a list of the full height", () => {
    const html = renderToStaticMarkup(
        createElement(Virtualizer, {
            count: 100,
            itemSize: 20,
            children: (index: number) => `Row ${String(index)}`,
        }),
    );
    expect(html).toContain("height:2000px");
    expect(html.match(/Row \d+/g)).toEqual(["Row 0", "Row 1"]);
});

test("a list of no items draws none", () => {
    const children = vi.fn();
    renderToStaticMarkup(
        createElement(Virtualizer, { count: 0, itemSize: 20, children }),
    );
    expect(children).not.toHaveBeenCalled();
});

test("the items are those of a list and tell their place, unless the app has a role", () => {
    const draw = (role?: string) =>
        renderToStaticMarkup(
            createElement(Virtualizer, {
                count: 100,
                itemSize: 20,
                role,
                children: String,
            }),
        );

    expect(draw()).toContain('role="list"');
    expect(draw()).toMatch(/role="listitem"[^>]*aria-posinset="2"/);
    expect(draw()).toContain('aria-setsize="100"');
    expect(draw("grid")).not.toContain("listitem");
});

test("the box is a stop for the Tab key, unless the app says another", () => {
    const draw = (tabIndex?: number) =>
        renderToStaticMarkup(
            createElement(Virtualizer, {
                count: 1,
                itemSize: 20,
                ...(tabIndex !== undefined && { tabIndex }),
                children: String,
            }),
        );

    expect(draw()).toContain('tabindex="0"');
    expect(draw(-1)).toContain('tabindex="-1"');
});
