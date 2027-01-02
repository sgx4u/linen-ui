/**
 * Starts each file of browser tests with the pointer in the last corner.
 *
 * Files share a page, and the pointer stays where the file before left it. A
 * Component drawn under it is hovered from the start: a Marquee stands still,
 * and a Menubar goes to the menu of another button.
 */

import { beforeAll } from "vitest";
import { userEvent } from "vitest/browser";

beforeAll(async () => {
    const corner = document.createElement("div");
    corner.style.cssText = "position: fixed; right: 0; bottom: 0; width: 2px; height: 2px";
    document.body.append(corner);
    await userEvent.hover(corner);
    corner.remove();
});
