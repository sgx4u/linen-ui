import { createElement } from "react";
import { renderWithoutSlots } from "../../../../tests/render-without-slots.js";
import { expect, test } from "vitest";
import { ConversationMarkerModule } from "../../../../modules/conversation-marker-module/react/conversation-marker-module.js";
import {
    ConversationMarkerContent,
    ConversationMarkerIcon,
    ConversationMarker,
} from "../conversation-marker.js";

test("a note is a status, and a divider is not", () => {
    expect(
        renderWithoutSlots(
            createElement(ConversationMarkerModule, { text: "Ada joined" }),
        ),
    ).toMatch(/role="status">Ada joined<\/div>$/);
    const divider = renderWithoutSlots(
        createElement(
            ConversationMarkerModule,
            { variant: "divider", text: "Today" },
            "Monday",
        ),
    );
    expect(divider).not.toContain("role");
    expect(divider).toMatch(/>Monday<\/div>$/);
});

test("the Parts compose by hand, with a class and a native Prop", () => {
    const html = renderWithoutSlots(
        createElement(
            ConversationMarker,
            { variant: "divider", id: "today", className: "py-4" },
            createElement(ConversationMarkerIcon, { className: "a" }, "*"),
            createElement(ConversationMarkerContent, { id: "words" }, "Today"),
        ),
    );

    expect(html).toMatch(/^<div class="[^"]* py-4" id="today">/);
    expect(html).toContain('<span aria-hidden="true" class="flex shrink-0 items-center justify-center [&amp;_svg]:size-4 a">*</span>');
    expect(html).toContain('<span id="words" class="min-w-0">Today</span>');
});
