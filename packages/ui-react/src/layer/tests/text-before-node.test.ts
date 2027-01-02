import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { textBefore } from "../text-before.js";

test("a text and children are both given, and one alone as it is", () => {
    const badge = createElement("b", null, "New");
    /** The markup of an `li` with the content. */
    const drawn = (content: ReturnType<typeof textBefore>) =>
        renderToStaticMarkup(createElement("li", null, content));

    expect(drawn(textBefore("Rope", badge))).toBe("<li>Rope <b>New</b></li>");
    expect(textBefore("Rope", undefined)).toBe("Rope");
    expect(textBefore("Rope", null)).toBe("Rope");
    // As `{isNew && <Badge />}` gives when it is not.
    expect(textBefore("Rope", false)).toBe("Rope");
    expect(textBefore("Rope", [])).toBe("Rope");
    expect(drawn(textBefore(undefined, badge))).toBe("<li><b>New</b></li>");
});
