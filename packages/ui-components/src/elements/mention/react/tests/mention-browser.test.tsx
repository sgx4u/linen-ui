import { act, useEffect, useState, type ReactElement } from "react";
import { expect, test, vi } from "vitest";
import { mount } from "../../../../tests/mount.js";
import { userEvent } from "vitest/browser";
import { Mention, type MentionTriggerType } from "../mention.js";
import { caretPosition, followCaret } from "../../core/caret-position.js";
import { Textarea } from "../../../textarea/react/textarea.js";
import { Input } from "../../../input/react/input.js";

const roles = [
    { value: "designer", label: "Theme Designer" },
    { value: "writer", label: "Docs Writer" },
];

const at: MentionTriggerType = { character: "@", options: roles };

/** Gives the field of the screen. */
function field(): HTMLTextAreaElement {
    return document.querySelector("textarea, input") as HTMLTextAreaElement;
}

/** Gives the words of the options. */
function offered(): string[] {
    return [...document.querySelectorAll("[role=option]")].map(
        (option) => option.textContent,
    );
}

function Controlled(): ReactElement {
    const [value, setValue] = useState("");

    return (
        <Mention triggers={[at]}>
            <Textarea
                aria-label="Comment"
                value={value}
                onChange={(event) => {
                    setValue(event.target.value);
                }}
            />
        </Mention>
    );
}

test("offers, moves and takes an option in a controlled field", async () => {
    mount(<Controlled />);
    await userEvent.click(field());
    await userEvent.keyboard("Hi @");
    await expect.poll(offered).toEqual(["Theme Designer", "Docs Writer"]);
    expect(field().getAttribute("aria-activedescendant")).toMatch(/-0$/);
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await expect.poll(() => field().value).toBe("Hi @Docs Writer ");
    await expect.poll(offered).toEqual([]);
});

test("an open list takes no choice once a fieldset around it is disabled", async () => {
    const onSelect = vi.fn();
    const drawn = (disabled: boolean) => (
        <fieldset disabled={disabled}>
            <Mention triggers={[{ ...at, onSelect }]}>
                <Textarea aria-label="Comment" />
            </Mention>
        </fieldset>
    );
    const { redraw } = mount(drawn(false));
    await userEvent.click(field());
    await userEvent.keyboard("@");
    await expect.poll(offered).toHaveLength(2);
    redraw(drawn(true));
    act(() => {
        document.querySelector<HTMLElement>("[role=option]")?.click();
    });

    expect(onSelect).not.toHaveBeenCalled();
    expect(field().value).toBe("@");
});

test("Escape closes it for that word, and Enter sends no form", async () => {
    const submit = vi.fn((event: { preventDefault: () => void }) => {
        event.preventDefault();
    });
    mount(
        <form onSubmit={submit}>
            <Mention triggers={[at]}>
                <Input aria-label="Who" />
            </Mention>
        </form>,
    );
    await userEvent.click(field());
    await userEvent.keyboard("@the");
    await expect.poll(offered).toEqual(["Theme Designer"]);
    expect(field().getAttribute("role")).toBe("combobox");
    expect(field().getAttribute("aria-expanded")).toBe("true");
    await userEvent.keyboard("{Escape}m");
    expect(offered()).toEqual([]);
    await userEvent.keyboard(" @do{Enter}");
    await expect.poll(() => field().value).toBe("@them @Docs Writer ");
    expect(submit).not.toHaveBeenCalled();
});

test("after Escape, a character typed again at the same place opens the list", async () => {
    mount(<Controlled />);
    await userEvent.click(field());
    await userEvent.keyboard("@T{Escape}h");
    expect(offered()).toEqual([]);
    await userEvent.keyboard("{Control>}a{/Control}@");

    expect(field().value).toBe("@");
    await expect.poll(offered).toHaveLength(2);
});

test("after Escape, the list opens in a field the app has emptied", async () => {
    /** A chat that empties its field when Enter sends the message. */
    function Chat(): ReactElement {
        const [value, setValue] = useState("");

        return (
            <Mention triggers={[at]}>
                <Textarea
                    aria-label="Message"
                    value={value}
                    onChange={(event) => {
                        setValue(event.target.value);
                    }}
                    onKeyDown={(event) => {
                        if (event.key !== "Enter") return;
                        event.preventDefault();
                        setValue("");
                    }}
                />
            </Mention>
        );
    }
    mount(<Chat />);
    await userEvent.click(field());
    await userEvent.keyboard("@{Escape}x{Enter}");
    await expect.poll(() => field().value).toBe("");
    expect(offered()).toEqual([]);
    await userEvent.keyboard("@");

    await expect.poll(offered).toHaveLength(2);
});

test("each time the list opens, the keys start on the first option", async () => {
    mount(
        <Mention triggers={[at, { character: "/", options: roles }]}>
            <Textarea aria-label="Comment" />
        </Mention>,
    );
    /** Gives the words of the option the keys are on. */
    const active = (): string | undefined =>
        document.querySelector("[role=option][data-active]")?.textContent;
    await userEvent.click(field());
    await userEvent.keyboard("@{ArrowDown}");
    await expect.poll(active).toBe("Docs Writer");
    await userEvent.keyboard("{Backspace}@");
    await expect.poll(active).toBe("Theme Designer");

    // Another character at the same place is another list.
    await userEvent.keyboard("{ArrowDown}");
    await expect.poll(active).toBe("Docs Writer");
    await userEvent.keyboard("{Control>}a{/Control}/");
    expect(field().value).toBe("/");
    await expect.poll(active).toBe("Theme Designer");
});

test("a command removes the typed word and runs", async () => {
    const run = vi.fn();
    mount(
        <Mention triggers={[{ character: "/", options: roles, onSelect: run }]}>
            <Textarea aria-label="Comment" />
        </Mention>,
    );
    await userEvent.click(field());
    await userEvent.keyboard("a /do{Tab}");
    await expect.poll(() => field().value).toBe("a ");
    expect(run).toHaveBeenCalledWith(roles[1]);
});

test("asks for options and keeps only the answer of the last word", async () => {
    const onSearch = vi.fn((query: string) =>
        Promise.resolve([{ value: query, label: `found ${query}` }]),
    );
    mount(
        <Mention triggers={[{ character: "#", onSearch }]}>
            <Textarea aria-label="Comment" />
        </Mention>,
    );
    await userEvent.click(field());
    await userEvent.keyboard("#ab");
    await expect.poll(offered).toEqual(["found ab"]);
    await userEvent.click(document.querySelector("[role=option]") as Element);
    await expect.poll(() => field().value).toBe("#found ab ");
});

test("Backspace in a name of two words offers it again, and a sentence does not", async () => {
    mount(<Controlled />);
    await userEvent.click(field());
    await userEvent.keyboard("Hi @docs{Enter}");
    await expect.poll(() => field().value).toBe("Hi @Docs Writer ");
    await expect.poll(offered).toEqual([]);
    await userEvent.keyboard("{Backspace}");
    await expect.poll(offered).toEqual(["Docs Writer"]);
    await userEvent.keyboard("{Backspace}{Backspace}");
    expect(field().value).toBe("Hi @Docs Writ");
    await expect.poll(offered).toEqual(["Docs Writer"]);
    await userEvent.keyboard("{Enter}");
    await expect.poll(() => field().value).toBe("Hi @Docs Writer ");
    await userEvent.keyboard("wrote it");
    await expect.poll(offered).toEqual([]);
});

test("a sentence after a mention is asked for once", async () => {
    const onSearch = vi.fn((query: string) =>
        Promise.resolve(roles.filter(({ label }) => label.startsWith(query))),
    );
    mount(
        <Mention triggers={[{ character: "@", onSearch }]}>
            <Textarea aria-label="Comment" />
        </Mention>,
    );
    await userEvent.click(field());
    await userEvent.keyboard("@Docs W");
    await expect.poll(offered).toEqual(["Docs Writer"]);
    await userEvent.keyboard("a");
    await expect.poll(() => onSearch.mock.lastCall?.[0]).toBe("Docs Wa");
    await expect.poll(offered).toEqual([]);
    const asked = onSearch.mock.calls.length;
    await userEvent.keyboard("s here");
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(onSearch).toHaveBeenCalledTimes(asked);
});

/** Gives a plain textarea on the page at a place of the window. */
function placed(style: Partial<CSSStyleDeclaration>): HTMLTextAreaElement {
    const { host } = mount(<textarea defaultValue="Ask @" />);
    const area = host.querySelector("textarea") as HTMLTextAreaElement;
    Object.assign(area.style, {
        position: "fixed",
        width: "200px",
        height: "60px",
        ...style,
    });

    return area;
}

test("the caret at the end of right-to-left text is measured from the right", () => {
    const area = placed({ left: "100px", top: "100px" });
    area.value = "abc";
    const leftToRight = caretPosition(area, area.value.length).left;
    area.dir = "rtl";
    area.value = "שלום";

    const { left } = caretPosition(area, area.value.length);

    expect(leftToRight).toBeLessThan(200);
    expect(left).toBeGreaterThan(200);
});

test("a layer goes above a low caret and follows scrolls outside it only", () => {
    const area = placed({ left: "20px", bottom: "0" });
    const layer = document.createElement("div");
    const inside = document.createElement("div");
    layer.style.cssText = "position:fixed;width:80px;height:100px";
    layer.append(inside);
    document.body.append(layer);
    const stop = followCaret({ field: area, layer, index: 4 });

    expect(parseFloat(layer.style.top)).toBeLessThan(
        area.getBoundingClientRect().top,
    );
    expect(layer.style.getPropertyValue("--origin")).toBe("0 100%");
    const first = layer.style.left;
    area.style.left = "120px";
    inside.dispatchEvent(new Event("scroll"));
    expect(layer.style.left).toBe(first);
    document.body.dispatchEvent(new Event("scroll"));

    expect(parseFloat(layer.style.left)).toBeCloseTo(parseFloat(first) + 100);
    stop();
    layer.remove();
});

/** Gives an answer of `onSearch` that the test settles. */
function held(): {
    readonly promise: Promise<typeof roles>;
    readonly resolve: (options: typeof roles) => void;
    readonly reject: () => void;
} {
    let resolve!: (options: typeof roles) => void;
    let reject!: () => void;
    const promise = new Promise<typeof roles>((yes, no) => {
        resolve = yes;
        reject = () => no(new Error("offline"));
    });

    return { promise, resolve, reject };
}

test("Enter waits for options on their way, a late answer is dropped and a failed one offers nothing", async () => {
    const answers = [held(), held()];
    let asked = 0;
    const onSearch = vi.fn(() => answers[asked++]!.promise);
    const submit = vi.fn((event: { preventDefault: () => void }) => {
        event.preventDefault();
    });
    mount(
        <form onSubmit={submit}>
            <Mention triggers={[{ character: "#", onSearch }]}>
                <Input aria-label="Who" />
            </Mention>
        </form>,
    );
    await userEvent.click(field());
    await userEvent.keyboard("#a");
    await expect.poll(() => onSearch.mock.calls.length).toBe(1);
    await userEvent.keyboard("b{Enter}");
    expect(submit).not.toHaveBeenCalled();
    await expect.poll(() => onSearch.mock.calls.length).toBe(2);

    answers[0]!.resolve(roles);
    await answers[0]!.promise;
    expect(offered()).toEqual([]);
    answers[1]!.reject();

    const list = () => document.querySelector("[data-slot=mention-content]");
    await expect.poll(() => list()?.textContent).toBe("No results");
    await userEvent.keyboard("{Enter}");
    expect(submit).toHaveBeenCalledOnce();
});

test("a disabled option the keys are left on is not taken", async () => {
    const draw = (disabled: boolean) => (
        <Mention
            triggers={[
                {
                    character: "@",
                    options: [roles[0]!, { ...roles[1]!, disabled }],
                },
            ]}
        >
            <Textarea aria-label="Comment" />
        </Mention>
    );
    const { redraw } = mount(draw(false));
    await userEvent.click(field());
    await userEvent.keyboard("@{ArrowDown}");
    redraw(draw(true));
    await userEvent.keyboard("{Enter}");

    expect(field().value).toBe("@");
});

test("a selected range closes the list, and keys with a modifier or taken by the field are left", async () => {
    mount(
        <Mention triggers={[at]}>
            <Textarea
                aria-label="Comment"
                onKeyDown={(event) => {
                    if (event.key === "Tab") event.preventDefault();
                }}
            />
        </Mention>,
    );
    await userEvent.click(field());
    await userEvent.keyboard("@");
    await expect.poll(offered).toHaveLength(2);
    await userEvent.keyboard("{Tab}");
    expect(field().value).toBe("@");
    await userEvent.keyboard("{Shift>}{Enter}{/Shift}");
    expect(field().value).toBe("@\n");
    await userEvent.keyboard("{Backspace}");
    await expect.poll(offered).toHaveLength(2);
    await userEvent.keyboard("{Shift>}{ArrowLeft}{/Shift}");

    await expect.poll(offered).toEqual([]);
});

test("Escape elsewhere closes a list that text set by a script opened", async () => {
    mount(<Controlled />);
    const area = field();
    area.value = "@";
    area.setSelectionRange(1, 1);
    act(() => {
        area.dispatchEvent(new Event("input", { bubbles: true }));
    });
    await expect.poll(offered).toHaveLength(2);
    await userEvent.keyboard("{Escape}");

    await expect.poll(offered).toEqual([]);
});

test("an option is written where the browser cannot type it", async () => {
    const refused = vi.spyOn(document, "execCommand").mockReturnValue(false);
    mount(<Controlled />);
    await userEvent.click(field());
    await userEvent.keyboard("@doc{Enter}");

    await expect.poll(() => field().value).toBe("@Docs Writer ");
    refused.mockRestore();
});

test("leaving the field closes the list", async () => {
    mount(<Controlled />);
    await userEvent.click(field());
    await userEvent.keyboard("@");
    await expect.poll(offered).toHaveLength(2);
    act(() => field().blur());

    await expect.poll(offered).toEqual([]);
});

test("the list stays when the user goes to another window", async () => {
    mount(<Controlled />);
    await userEvent.click(field());
    await userEvent.keyboard("@");
    await expect.poll(offered).toHaveLength(2);
    const hasFocus = vi.spyOn(document, "hasFocus").mockReturnValue(false);
    act(() => {
        // The field stays the active element of a window that is left.
        field().dispatchEvent(new FocusEvent("focusout", { bubbles: true }));
    });
    hasFocus.mockRestore();

    expect(
        document.querySelector("[data-slot=mention-content][data-state=open]"),
    ).not.toBeNull();
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await expect.poll(() => field().value).toBe("@Docs Writer ");
});

test("a layer of a right-to-left field grows out of its right", () => {
    const area = placed({ left: "100px", top: "100px" });
    area.dir = "rtl";
    const layer = document.createElement("div");
    layer.style.cssText = "position:fixed;width:80px;height:100px";
    document.body.append(layer);
    const stop = followCaret({ field: area, layer, index: 4 });

    expect(layer.style.getPropertyValue("--origin")).toBe("100% 0");
    stop();
    layer.remove();
});

test("the keys of an input method are left to it", async () => {
    mount(<Controlled />);
    await userEvent.click(field());
    await userEvent.keyboard("@");
    await expect.poll(offered).toHaveLength(2);
    act(() => {
        field().dispatchEvent(
            new KeyboardEvent("keydown", {
                key: "Enter",
                isComposing: true,
                bubbles: true,
                cancelable: true,
            }),
        );
    });

    expect(field().value).toBe("@");
    expect(offered()).toHaveLength(2);
});

test.each([
    ["a Textarea", Textarea],
    ["an Input", Input],
])(
    "the list closes when the app takes its word out of %s later",
    async (_, Control) => {
        let write!: (value: string) => void;
        /** Keeps its text itself, so the Mention is not drawn again with it. */
        function Message(
            props: Readonly<Record<string, unknown>>,
        ): ReactElement {
            const [value, setValue] = useState("");
            useEffect(() => {
                write = setValue;
            }, []);

            return (
                <Control
                    {...props}
                    aria-label="Message"
                    value={value}
                    onChange={(event) => {
                        setValue(event.target.value);
                    }}
                />
            );
        }
        mount(
            <Mention triggers={[at]}>
                <Message />
            </Mention>,
        );
        const list = () =>
            document.querySelector("[data-slot=mention-content][data-state=open]");
        await userEvent.click(field());
        await userEvent.keyboard("Hi @zzz");
        await expect.poll(() => list()?.textContent).toBe("No results");
        // Its word is still there.
        await act(async () => {
            write("HI @ZZZ");
            await Promise.resolve();
        });
        expect(list()).not.toBeNull();
        act(() => {
            write("");
        });

        await expect.poll(list).toBeNull();
    },
);

test("an answer that comes after the caret left the word opens no list", async () => {
    const answer = held();
    const onSearch = vi.fn(() => answer.promise);
    mount(
        <Mention triggers={[{ character: "@", onSearch }]}>
            <Textarea aria-label="Comment" />
        </Mention>,
    );
    await userEvent.click(field());
    await userEvent.keyboard("Hi @Docs W");
    await expect.poll(() => onSearch.mock.lastCall).toBeDefined();
    await userEvent.keyboard("{Home}");
    await act(async () => {
        answer.resolve(roles);
        await answer.promise;
    });
    await new Promise((resolve) => setTimeout(resolve, 200));

    expect(offered()).toEqual([]);
});
