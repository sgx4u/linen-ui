import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { ResizableModule } from "../../../../modules/resizable-module/react/resizable-module.js";
import { ResizablePanel } from "../resizable.js";

test("the size at the start is held between the limits", () => {
    for (const [size, held] of [
        [5, 20],
        [90, 60],
        [40, 40],
    ] as const) {
        const html = renderToStaticMarkup(
            createElement(ResizableModule, {
                label: "Resize",
                size,
                min: 20,
                max: 60,
                children: ["One", "Two"],
            }),
        );
        expect(html).toContain(`flex-basis:${String(held)}%`);
        expect(html).toContain(`aria-valuenow="${String(held)}"`);
    }
});

test("a panel outside a root says which one it needs", () => {
    expect(() => renderToStaticMarkup(createElement(ResizablePanel))).toThrow("ResizablePanel must be inside a Resizable.");
});
