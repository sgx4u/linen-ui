import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { EmptyActions, Empty, EmptyTitle } from "../empty.js";

test("the Parts take the props of their elements, and your classes win", () => {
    const html = renderToStaticMarkup(
        createElement(
            Empty,
            { id: "none", className: "gap-9" },
            createElement(EmptyTitle, { className: "text-3xl" }, "None"),
            createElement(EmptyActions, { role: "group" }, "Add"),
        ),
    );

    expect(html).toContain('id="none"');
    expect(html).toContain("gap-9");
    expect(html).not.toContain("gap-3 text-center");
    expect(html).toContain("text-3xl");
    expect(html).not.toContain("text-lg");
    expect(html).toContain('role="group"');
});
