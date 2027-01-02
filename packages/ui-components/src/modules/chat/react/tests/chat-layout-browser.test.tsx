/** The sizes of a Chat, with the CSS an app has. */

import type { ReactElement } from "react";
import { afterAll, beforeAll, expect, expectTypeOf, test } from "vitest";
import { mount } from "../../../../tests/mount.js";
import { createCompiler } from "../../../../tests/tailwind.js";
import type { ChatMessagesPropsType } from "../chat.js";
import { ChatModule } from "../chat-module.js";

const style = document.createElement("style");
let compiler: Awaited<ReturnType<typeof createCompiler>>;

beforeAll(async () => {
    compiler = await createCompiler();
    document.head.append(style);
});

afterAll(() => {
    style.remove();
});

/** Draws a tree with its CSS, and gives the boxes of the messages and the field. */
function boxesOf(node: ReactElement): { messages: DOMRect; field: DOMRect } {
    const { host } = mount(node);
    style.textContent = compiler.build(
        [...host.querySelectorAll("*")].flatMap((item) => [...item.classList]),
    );
    /** The box of the one element that fits `selector`. */
    const boxOf = (selector: string): DOMRect =>
        (host.querySelector(selector) as Element).getBoundingClientRect();

    return {
        messages: boxOf("[role=region]"),
        field: boxOf("[data-slot=chat-footer]"),
    };
}

const chat = (
    <ChatModule footer="Field">
        <div style={{ height: 900 }}>Long</div>
    </ChatModule>
);

test("without a height around it the messages are 20rem high", () => {
    expect(boxesOf(chat).messages.height).toBe(320);
});

test.each([200, 600])(
    "in a box %s pixels high the field is under the messages, and both fit",
    (height) => {
        const { messages, field } = boxesOf(
            <div style={{ height }}>{chat}</div>,
        );

        expect(messages.bottom).toBe(field.top);
        expect(field.bottom - messages.top).toBe(height);
    },
);

test("the height is that of the whole Chat, and no Prop of its messages", () => {
    const { messages, field } = boxesOf(
        <ChatModule height={260} footer="Field" />,
    );

    expect(field.bottom - messages.top).toBe(260);
    expectTypeOf<ChatMessagesPropsType>().not.toHaveProperty("height");
});
