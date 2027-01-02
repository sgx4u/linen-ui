import { expect, test } from "vitest";
import { createPageDocument, pageComponent } from "linen-ui";
import { chatDefinition } from "../chat-definition.js";
import fixture from "./chat.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(chatDefinition.schema).toEqual(fixture.schema);
});

test("the action is a URL Prop, so a script URL is rejected", () => {
    /** Returns a call that creates a Page document with this Chat action. */
    const create = (action: string) => () =>
        createPageDocument({
            type: "Chat",
            catalog: {
                components: { Chat: pageComponent(chatDefinition) },
                children: {},
            },
            props: { action },
        });

    expect(create("javascript:alert(1)")).toThrow("Chat.action is a URL that can run script, which is not allowed");
    expect(create("/chat")).not.toThrow();
});
