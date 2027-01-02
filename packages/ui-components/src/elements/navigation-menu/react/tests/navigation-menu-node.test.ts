import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import {
    NavigationMenu,
    NavigationMenuContent,
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuList,
    NavigationMenuTrigger,
} from "../navigation-menu.js";

test("the server markup holds the links of the closed panels, hidden", () => {
    const item = createElement(
        NavigationMenuItem,
        null,
        createElement(NavigationMenuTrigger, null, "Start"),
        createElement(
            NavigationMenuContent,
            null,
            createElement(NavigationMenuLink, { href: "/intro" }, "Intro"),
        ),
    );
    const html = renderToStaticMarkup(
        createElement(
            NavigationMenu,
            null,
            createElement(NavigationMenuList, null, item),
        ),
    );

    expect(html).toContain('popover="manual"');
    expect(html).toContain('href="/intro"');
});
