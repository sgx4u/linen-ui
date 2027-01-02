import { createElement } from "react";
import { renderWithoutSlots } from "../../../../tests/render-without-slots.js";
import { expect, test } from "vitest";
import { KeyboardShortcut } from "../keyboard-shortcut.js";

test("the server shows the keys of a platform that is not Apple's", () => {
    const html = renderWithoutSlots(
        createElement(KeyboardShortcut, { keys: "mod+k" }),
    );
    expect(html).toMatch(
        /^<span aria-hidden="true".*<kbd[^>]*>Ctrl<\/kbd>\+<kbd[^>]*>K<\/kbd><\/span>$/,
    );
});

test("the keys are left to right on a page in any language", () => {
    const html = renderWithoutSlots(
        createElement(
            "p",
            { dir: "rtl" },
            createElement(KeyboardShortcut, { keys: "mod+k" }),
        ),
    );
    expect(html).toMatch(/^<p dir="rtl"><span [^>]*dir="ltr"/);
});

test("keys that are not modifiers and one key throw", () => {
    expect(() =>
        renderWithoutSlots(createElement(KeyboardShortcut, { keys: "a+b" })),
    ).toThrow(Error);
});
