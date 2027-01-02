import { createElement } from "react";
import { renderWithoutSlots } from "../../../../tests/render-without-slots.js";
import { expect, test } from "vitest";
import { MessageModule } from "../message-module.js";
import { messageBubbleClassName } from "../../../../elements/message/core/message-definition.js";

/** The end of a bubble's markup, from its class to its closing tag. */
const bubble = (align: "start" | "end", words: string) =>
    `class="${messageBubbleClassName({ align, variant: "auto", radius: "md" }).replaceAll("&", "&amp;")}">${words}</div>`;

test("the bubble holds the text, then the children", () => {
    expect(
        renderWithoutSlots(createElement(MessageModule, { text: "Hi" })),
    ).toContain(`gap-1.5"><div ${bubble("start", "Hi")}`);
    expect(
        renderWithoutSlots(
            createElement(MessageModule, { align: "end", text: "Hi" }, "Yes"),
        ),
    ).toContain(bubble("end", "Hi Yes"));
});

test("a name adds the Avatar and the name, and a src its picture", () => {
    const named = renderWithoutSlots(
        createElement(MessageModule, { name: "Ada Lovelace", text: "Hi" }),
    );
    expect(named).toContain("AL");
    expect(named).toContain(">Ada Lovelace</span>");
    expect(named).not.toContain("<img");
    // The Avatar has the name too, and a screen reader is to hear it once.
    expect(named).toContain('<span class="contents" aria-hidden="true"><span');

    expect(
        renderWithoutSlots(
            createElement(MessageModule, {
                name: "Ada",
                src: "/ada.png",
                text: "Hi",
            }),
        ),
    ).toContain('src="/ada.png"');
});

test("the Props of each Part reach it", () => {
    const html = renderWithoutSlots(
        createElement(MessageModule, {
            name: "Ada",
            text: "Hi",
            id: "note",
            avatarProps: { id: "face" },
            nameProps: { id: "who" },
            contentProps: { id: "words" },
            footer: createElement("i", { id: "under" }),
        }),
    );

    for (const id of ["note", "face", "who", "words", "under"])
        expect(html).toContain(`id="${id}"`);
});
