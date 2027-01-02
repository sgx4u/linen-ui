import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import {
    Sidebar,
    SidebarGroup,
    SidebarProvider,
    SidebarTrigger,
} from "../sidebar.js";

test("the server draws the unfolded column of a wide screen", () => {
    const html = renderToStaticMarkup(
        createElement(
            SidebarProvider,
            { width: "20rem" },
            createElement(
                Sidebar,
                null,
                createElement(SidebarGroup, { label: "Pages" }),
            ),
            createElement(SidebarTrigger),
        ),
    );

    expect(html).toContain("<aside");
    expect(html).toContain('aria-label="Sidebar"');
    expect(html).toContain("--sidebar-width:20rem");
    expect(html).toContain('aria-expanded="true"');
    expect(html).toMatch(/role="group" aria-labelledby="[^"]+"/);
    expect(html).not.toContain("<dialog");
    expect(html).not.toContain("data-collapsed");
});
