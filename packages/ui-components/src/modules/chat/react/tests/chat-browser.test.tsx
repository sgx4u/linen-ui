import type { ReactElement } from "react";
import { expect, test } from "vitest";
import { mount } from "../../../../tests/mount.js";
import {
    Chat,
    ChatEmpty,
    ChatFooter,
    ChatHeader,
    ChatMessages,
    ChatTurn,
} from "../chat.js";
import { ChatModule } from "../chat-module.js";

/** A Chat 200 pixels high, with turns of 500 pixels. */
function Drawn({ turns }: { turns: readonly string[] }): ReactElement {
    return (
        <Chat label="Trip">
            <ChatHeader>Mars</ChatHeader>
            <ChatMessages
                busy
                // The tests have no CSS of the classes.
                style={{ overflowY: "auto", height: 200 }}
            >
                {turns.length === 0 && <ChatEmpty>Ask me</ChatEmpty>}
                {turns.map((turn) => (
                    <ChatTurn key={turn} style={{ height: 500 }}>
                        {turn}
                    </ChatTurn>
                ))}
            </ChatMessages>
            <ChatFooter>Field</ChatFooter>
        </Chat>
    );
}

test("the box and the log have their names", () => {
    const { host } = mount(<Drawn turns={[]} />);

    expect(host.querySelector("section")?.getAttribute("aria-label")).toBe("Trip");
    expect(
        host.querySelector("[role=region]")?.getAttribute("aria-label"),
    ).toBe("Messages");
    expect(host.querySelector("[role=log]")?.getAttribute("aria-busy")).toBe("true");
    expect(host.textContent).toBe("MarsAsk meField");
});

test("the button of a whole Chat has its name, or one of your own", () => {
    const { host, redraw } = mount(<ChatModule>Hello</ChatModule>);
    const name = () => host.querySelector("button")?.getAttribute("aria-label");
    expect(name()).toBe("Scroll to the end");

    redraw(<ChatModule buttonLabel="Zum Ende">Hello</ChatModule>);
    expect(name()).toBe("Zum Ende");
});

test("a whole Chat has a bar for a title, and a field for an action or a footer", () => {
    const { host, redraw } = mount(<ChatModule>Hello</ChatModule>);
    const part = (name: string) =>
        host.querySelector(`[data-slot=chat-${name}]`);
    expect(part("header")).toBeNull();
    expect(part("footer")).toBeNull();

    redraw(<ChatModule title="Mars" action="/ask" />);
    expect(part("header")?.textContent).toBe("Mars");
    expect(part("footer")?.querySelector("form")).not.toBeNull();

    redraw(<ChatModule action="/ask" footer="Closed" />);
    expect(part("footer")?.textContent).toBe("Closed");
});

test("a new turn is gone to, and one put before it is not", () => {
    const { host, redraw } = mount(<Drawn turns={["b", "c"]} />);
    const region = host.querySelector("[role=region]") as HTMLElement;
    region.scrollTo({ top: 100, behavior: "instant" });

    redraw(<Drawn turns={["b", "c", "d"]} />);
    expect(region.scrollTop).toBe(1300);

    region.scrollTo({ top: 100, behavior: "instant" });
    redraw(<Drawn turns={["a", "b", "c", "d"]} />);
    expect(region.scrollTop).toBeLessThan(1000);
});

test("Parts work outside of a region", () => {
    const { host } = mount(<ChatTurn>Alone</ChatTurn>);

    expect(host.textContent).toBe("Alone");
});
