import { createElement } from "react";
import { renderWithoutSlots } from "../../../../tests/render-without-slots.js";
import { expect, test } from "vitest";
import { ConversationMarkerModule } from "../conversation-marker-module.js";

test("it takes the Props of a ConversationMarker", () => {
    const html = renderWithoutSlots(
        createElement(ConversationMarkerModule, {
            id: "today",
            className: "py-4",
            text: "Today",
        }),
    );

    expect(html).toMatch(/^<div class="[^"]* py-4" role="status" id="today">/);
});
