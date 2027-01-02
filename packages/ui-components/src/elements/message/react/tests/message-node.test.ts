import { createElement } from "react";
import { renderWithoutSlots } from "../../../../tests/render-without-slots.js";
import { expect, test } from "vitest";
import {
    MessageAvatar,
    MessageBody,
    MessageContent,
    MessageName,
    Message,
} from "../message.js";

test("the Parts compose by hand, with a class and a native Prop", () => {
    const html = renderWithoutSlots(
        createElement(
            Message,
            { align: "end", id: "note", className: "p-2" },
            createElement(MessageAvatar, { className: "a" }, "AL"),
            createElement(
                MessageBody,
                { className: "b" },
                createElement(MessageName, { className: "c" }, "Ada"),
                createElement(
                    MessageContent,
                    { variant: "outline", className: "d" },
                    "Hi",
                ),
            ),
        ),
    );

    expect(html).toMatch(/^<div id="note" class="[^"]* p-2">/);
    expect(html).toContain('<span class="contents a" aria-hidden="true">AL</span>');
    expect(html).toContain('gap-1.5 b"><span class="text-xs font-medium text-end c">Ada</span>');
    expect(html).toMatch(/ms-auto border[^"]* d">Hi<\/div>/);
});

test("the bubble says so when it is outside a Message", () => {
    expect(() => renderWithoutSlots(createElement(MessageContent))).toThrow("MessageContent must be inside a Message.");
});

test("a name stands at the start of a Message at the start, and outside one", () => {
    const name = createElement(MessageName, null, "Ada");

    for (const node of [name, createElement(Message, null, name)]) {
        expect(renderWithoutSlots(node)).not.toContain("text-end");
    }
});
