import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { ClickAwayListener } from "../click-away-listener.js";

test("the server render is the child, with no extra element", () => {
    expect(
        renderToStaticMarkup(
            createElement(
                ClickAwayListener,
                {
                    onClickAway() {
                        return undefined;
                    },
                },
                createElement("div", null, "In"),
            ),
        ),
    ).toBe("<div>In</div>");

    expect(
        renderToStaticMarkup(
            createElement(
                ClickAwayListener,
                {
                    onClickAway() {
                        return undefined;
                    },
                },
                "Words",
            ),
        ),
    ).toBe("Words");
});
