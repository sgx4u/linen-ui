import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { Portal } from "../portal.js";

test("the server draws nothing", () => {
    expect(renderToStaticMarkup(createElement(Portal, null, "In"))).toBe("");
});
