import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { Timer } from "../timer.js";

test("the server shows zeros, so the browser agrees with it", () => {
    const html = renderToStaticMarkup(
        createElement(Timer, { endsAt: "2999-01-01" }),
    );

    expect(html).toContain('role="timer" aria-label="Time remaining"');
    expect(html).toContain("0d 0h 0m 0s");
    expect(html).not.toContain("Time is up.");
});
