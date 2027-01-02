import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { ResizableModule } from "../resizable-module.js";

test("the server draws two panels and a named handle with its reading", () => {
    const html = renderToStaticMarkup(
        createElement(ResizableModule, {
            label: "Resize",
            size: 30,
            min: 10,
            direction: "column",
            children: ["One", "Two"],
        }),
    );
    expect(html).toMatch(/flex-basis:30%">One<\/div>/);
    expect(html).toContain('role="separator" tabindex="0" aria-label="Resize"');
    expect(html).toContain('aria-orientation="horizontal" aria-valuenow="30" aria-valuemin="10" aria-valuemax="100"');
    expect(html).toMatch(/>Two<\/div><\/div>$/);
});

test("a first panel with nothing to show stays the first panel", () => {
    for (const empty of [false, null]) {
        const html = renderToStaticMarkup(
            createElement(ResizableModule, {
                label: "Resize",
                children: [empty, "Two"],
            }),
        );
        expect(html).toContain('aria-orientation="vertical"');
        expect(html).toMatch(/flex-basis:50%"><\/div>/);
        expect(html).toMatch(/>Two<\/div><\/div>$/);
    }
});

test("each Part takes Props of the caller", () => {
    const html = renderToStaticMarkup(
        createElement(ResizableModule, {
            label: "Resize",
            handleProps: { id: "handle" },
            firstPanelProps: { title: "First" },
            secondPanelProps: { title: "Second" },
            children: ["One", "Two"],
        }),
    );

    expect(html).toMatch(/title="First".*id="handle".*title="Second"/);
});
