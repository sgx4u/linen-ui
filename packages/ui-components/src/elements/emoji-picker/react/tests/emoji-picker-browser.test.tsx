import { useState, type ReactElement } from "react";
import { beforeAll, expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { createCompiler } from "../../../../tests/tailwind.js";
import {
    emojiPickerClassName,
    emojiPickerPartClassName,
} from "../../core/emoji-picker-definition.js";
import {
    EmojiPicker,
    EmojiPickerGroups,
    EmojiPickerList,
    EmojiPickerPreview,
    EmojiPickerSearch,
    type EmojiPickerPropsType,
} from "../emoji-picker.js";

// The rows near the view are counted, so the list needs its height.
beforeAll(async () => {
    const compiler = await createCompiler();
    const style = document.createElement("style");
    const parts = (["list", "row", "heading", "emoji"] as const).map((part) =>
        emojiPickerPartClassName(part),
    );
    style.textContent = compiler.build(
        [emojiPickerClassName(), "relative", ...parts].join(" ").split(" "),
    );
    document.head.append(style);
});

/** Draws a whole picker. */
function draw(props: EmojiPickerPropsType): HTMLElement {
    return mount(
        <EmojiPicker {...props}>
            <EmojiPickerSearch />
            <EmojiPickerGroups />
            <EmojiPickerList />
            <EmojiPickerPreview />
        </EmojiPicker>,
    ).host;
}

/** Gives the element with this accessible name. */
function named(name: string): HTMLElement {
    return document.querySelector(`[aria-label="${name}"]`) as HTMLElement;
}

/** Gives the name of the element with focus. */
function focused(): string | null | undefined {
    return document.activeElement?.getAttribute("aria-label");
}

test("draws the rows near the view, and the keys move in them", async () => {
    const onSelect = vi.fn();
    const host = draw({ onSelect });

    expect(host.querySelectorAll("[role=gridcell]").length).toBeLessThan(200);
    named("grinning face").focus();
    await userEvent.keyboard("{ArrowRight}{ArrowLeft}{ArrowDown}{ArrowUp}");
    expect(focused()).toBe("grinning face");
    await userEvent.keyboard("{Control>}{End}{/Control}");
    await expect.poll(() => focused()).toBe("flag: Wales");
    await userEvent.keyboard("{Enter}");
    expect(onSelect).toHaveBeenCalledWith(
        "🏴󠁧󠁢󠁷󠁬󠁳󠁿",
        expect.objectContaining({ name: "flag: Wales" }),
    );
});

test("typing searches, and Enter picks the first one found", async () => {
    const onSelect = vi.fn();
    const host = draw({ onSelect, defaultSkinTone: "dark" });
    named("grinning face").focus();

    await userEvent.keyboard("waving");
    expect(document.activeElement).toBe(named("Search emoji"));
    await userEvent.keyboard("{Enter}");
    expect(onSelect).toHaveBeenCalledWith(
        "👋🏿",
        expect.objectContaining({ name: "waving hand", skinTone: "dark" }),
    );
    await userEvent.keyboard("zzzz");
    expect(host.textContent).toContain("No emoji found");
    await userEvent.keyboard("{Escape}");
    expect(named("grinning face")).not.toBeNull();
});

test("a group button jumps to its group, and recent ones come first", async () => {
    const host = draw({ recent: ["👍🏽"] });
    const list = host.querySelector("[data-slot=emoji-picker-list]") as HTMLElement;

    expect(named("Recent").getAttribute("aria-pressed")).toBe("true");
    expect(named("thumbs up: medium skin tone")).not.toBeNull();
    await userEvent.click(named("Flags"));
    await expect.poll(() => list.scrollTop).toBeGreaterThan(1000);
    await expect
        .poll(() => named("Flags").getAttribute("aria-pressed"))
        .toBe("true");
});

test("the skin tone is chosen in the preview, controlled", async () => {
    const onSkinToneChange = vi.fn();
    draw({ skinTone: "light", onSkinToneChange });

    await userEvent.click(named("Skin tone: Light"));
    expect(focused()).toBe("Light");
    await userEvent.keyboard("{ArrowRight}{Enter}");
    expect(onSkinToneChange).toHaveBeenCalledWith("medium-light");
    await expect.poll(() => focused()).toBe("Skin tone: Light");
});

/** Gives the list of a picker. */
function listOf(host: HTMLElement): HTMLElement {
    return host.querySelector("[data-slot=emoji-picker-list]") as HTMLElement;
}

test("a Part outside an EmojiPicker says where it belongs", () => {
    expect(() => mount(<EmojiPickerList />)).toThrow("EmojiPickerList must be inside an EmojiPicker.");
});

test("a recent string that is no emoji of the list still shows", () => {
    draw({ recent: ["👍🏽🏽", "custom"] });

    expect(named("thumbs up")).not.toBeNull();
    expect(named("custom").textContent).toBe("custom");
});

test("Down in the search field moves to the grid, and Enter alone picks nothing", async () => {
    const onSelect = vi.fn();
    draw({ onSelect });
    named("Search emoji").focus();

    await userEvent.keyboard("{Enter}");
    expect(onSelect).not.toHaveBeenCalled();
    await userEvent.keyboard("{ArrowDown}");
    expect(focused()).toBe("grinning face");
});

test("the arrows move between the group buttons", async () => {
    const host = draw({});
    const [first, second] = host.querySelectorAll<HTMLElement>("[role=toolbar] button");
    first?.focus();

    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(second);
    await userEvent.keyboard("{ArrowLeft}");
    expect(document.activeElement).toBe(first);
    await userEvent.keyboard("a");
    expect(document.activeElement).toBe(first);
});

test("Up after PageDown brings the row back into view", async () => {
    const host = draw({});
    const list = listOf(host);
    named("grinning face").focus();

    await userEvent.keyboard("{PageDown}{PageDown}{PageDown}");
    await expect.poll(() => list.scrollTop).toBeGreaterThan(0);
    const low = list.scrollTop;
    await userEvent.keyboard("{PageUp}{PageUp}{PageUp}");
    await expect.poll(() => focused()).toBe("grinning face");
    expect(list.scrollTop).toBeLessThan(low);
});

test("the preview follows the pointer, and empties when it leaves the list", async () => {
    const onPointerLeave = vi.fn();
    const { host } = mount(
        <EmojiPicker>
            <EmojiPickerList onPointerLeave={onPointerLeave} />
            <EmojiPickerPreview />
        </EmojiPicker>,
    );
    const preview = host.querySelector("[data-slot=emoji-picker-preview]") as HTMLElement;

    await userEvent.hover(named("grinning face"));
    await expect.poll(() => preview.textContent).toContain("grinning face");
    await userEvent.hover(preview);
    await expect.poll(() => preview.textContent).not.toContain("grinning face");
    expect(onPointerLeave).toHaveBeenCalled();
});

test("your own onKeyDown can take a key from the grid, and the first cell stays", async () => {
    let taken = false;
    mount(
        <EmojiPicker>
            <EmojiPickerList
                onKeyDown={(event) => {
                    if (taken) event.preventDefault();
                }}
            />
        </EmojiPicker>,
    );
    named("grinning face").focus();

    await userEvent.keyboard("{ArrowLeft}");
    expect(focused()).toBe("grinning face");
    taken = true;
    await userEvent.keyboard("{ArrowRight}");
    expect(focused()).toBe("grinning face");
});

test("Escape puts the skin tones away and keeps the tone", async () => {
    const onSkinToneChange = vi.fn();
    draw({ onSkinToneChange });

    await userEvent.click(named("Skin tone: Default"));
    await userEvent.keyboard("a");
    expect(document.querySelector("[role=radiogroup]")).not.toBeNull();
    await userEvent.keyboard("{Escape}");
    await expect.poll(() => focused()).toBe("Skin tone: Default");
    expect(onSkinToneChange).not.toHaveBeenCalled();
});

test("Enter of an input method picks nothing", async () => {
    const onSelect = vi.fn();
    const host = draw({ onSelect });
    const field = host.querySelector("input[type=search]") as HTMLInputElement;
    await userEvent.type(field, "cat");
    field.dispatchEvent(
        new KeyboardEvent("keydown", {
            key: "Enter",
            isComposing: true,
            bubbles: true,
        }),
    );
    expect(onSelect).not.toHaveBeenCalled();
    await userEvent.keyboard("{Enter}");
    expect(onSelect).toHaveBeenCalledTimes(1);
});

test("a recent emoji that is given twice shows once, at its first place", () => {
    const host = draw({ recent: ["🎉", "👍", "🎉"] });
    const [group] = host.querySelectorAll("[data-slot=emoji-picker-group]");

    expect(
        [...group!.querySelectorAll("button")].map((one) => one.textContent),
    ).toEqual(["🎉", "👍"]);
});

test("the keys go on from the focused emoji when recent ones are added", async () => {
    /** A picker whose app keeps what is picked. */
    function Kept(): ReactElement {
        const [recent, setRecent] = useState<readonly string[]>([]);

        return (
            <EmojiPicker
                recent={recent}
                onSelect={(emoji) => {
                    setRecent([emoji, ...recent]);
                }}
            >
                <EmojiPickerList />
            </EmojiPicker>
        );
    }
    const { host } = mount(<Kept />);
    const names = [...host.querySelectorAll("[role=gridcell]")]
        .slice(0, 5)
        .map((one) => one.getAttribute("aria-label"));
    named(names[0]!).focus();

    await userEvent.keyboard("{ArrowRight>3/}{Enter}");
    expect(focused()).toBe(names[3]);
    expect(document.activeElement?.getAttribute("tabindex")).toBe("0");
    await userEvent.keyboard("{ArrowRight}");
    await expect.poll(() => focused()).toBe(names[4]);
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
    await expect.poll(() => focused()).toBe(names[2]);
});

test("a picked recent emoji that moves to the first row keeps the focus", async () => {
    /** A picker whose app puts what is picked first. */
    function Kept(): ReactElement {
        const [recent, setRecent] = useState<readonly string[]>([
            ..."😀😁😂😃😄😅😆😇😈😉😊😋😌😍😎",
        ]);

        return (
            <EmojiPicker
                recent={recent}
                onSelect={(emoji) => {
                    setRecent([
                        emoji,
                        ...recent.filter((one) => one !== emoji),
                    ]);
                }}
            >
                <EmojiPickerList />
            </EmojiPicker>
        );
    }
    const { host } = mount(<Kept />);
    const cell = host.querySelector<HTMLElement>("[data-index='11']")!;
    const name = cell.getAttribute("aria-label");
    cell.focus();
    await userEvent.keyboard("{Enter}");

    expect(focused()).toBe(name);
    expect(document.activeElement?.getAttribute("data-index")).toBe("0");
});

test.each([
    { from: "the group buttons", key: "{Tab}" },
    { from: "the search field", key: "{ArrowDown}" },
])(
    "from $from, $key goes into the group that was chosen",
    async ({ from, key }) => {
        const list = listOf(draw({}));
        named("Smileys & Emotion").focus();
        await userEvent.keyboard("{End}{Enter}");
        await expect.poll(() => list.scrollTop).toBeGreaterThan(1000);

        if (from === "the search field") named("Search emoji").focus();
        await userEvent.keyboard(key);

        expect(focused()).toBe("chequered flag");
        expect(list.scrollTop).toBeGreaterThan(1000);
    },
);

test("a group button pressed during a search puts the keys on its group", async () => {
    draw({});
    named("Search emoji").focus();
    await userEvent.keyboard("cat");
    named("Flags").focus();
    await userEvent.keyboard("{Enter}{Tab}");

    expect(focused()).toBe("chequered flag");
});

test("labels change its words, and a search says how many it found", async () => {
    const host = draw({
        labels: {
            search: "Buscar",
            empty: "Nada",
            found: (count) => `Hay ${String(count)}`,
        },
    });
    const status = host.querySelector("[role=status]") as HTMLElement;
    expect(status.textContent).toBe("");

    await userEvent.fill(named("Buscar"), "party popper");
    await expect
        .poll(() => status.textContent)
        .toBe(`Hay ${String(listOf(host).querySelectorAll("button").length)}`);
    await userEvent.fill(named("Buscar"), "zzzz");
    await expect.poll(() => status.textContent).toBe("Hay 0");
    expect(listOf(host).textContent).toBe("Nada");
    expect(named("Emoji groups")).not.toBeNull();
});

test("columns is how many are in a row, and maxVersion leaves later emoji out", async () => {
    const host = draw({ columns: 5, maxVersion: 14 });
    expect(
        host.querySelector("[role=row]")?.querySelectorAll("button"),
    ).toHaveLength(5);

    // It came with version 15.
    await userEvent.fill(named("Search emoji"), "moose");
    await expect.poll(() => named("moose")).toBeNull();
    expect(listOf(host).textContent).not.toContain("🫎");
});

test.each(["Smileys & Emotion", "grinning face", "Default"])(
    "on %s, an arrow with Alt, Ctrl or Meta is left to the browser",
    async (name) => {
        draw({});
        if (name === "Default")
            await userEvent.click(named("Skin tone: Default"));
        named(name).focus();

        for (const modifier of ["altKey", "ctrlKey", "metaKey"]) {
            const event = new KeyboardEvent("keydown", {
                key: "ArrowRight",
                [modifier]: true,
                bubbles: true,
                cancelable: true,
            });
            document.activeElement?.dispatchEvent(event);
            expect(event.defaultPrevented).toBe(false);
        }
        expect(focused()).toBe(name);
    },
);

test("the preview empties when focus leaves the grid", async () => {
    const host = draw({});
    const preview = host.querySelector("[data-slot=emoji-picker-preview]") as HTMLElement;
    named("grinning face").focus();
    await expect.poll(() => preview.textContent).toContain("grinning face");

    named("Search emoji").focus();
    await expect.poll(() => preview.textContent).not.toContain("grinning face");
});

test("the preview empties when a search takes the emoji under the pointer away", async () => {
    const host = draw({});
    const preview = host.querySelector("[data-slot=emoji-picker-preview]") as HTMLElement;
    named("Search emoji").focus();
    await userEvent.hover(named("grinning face"));
    await expect.poll(() => preview.textContent).toContain("grinning face");

    await userEvent.keyboard("zzzz");
    await expect.poll(() => listOf(host).textContent).toBe("No emoji found");
    await expect.poll(() => preview.textContent).not.toContain("grinning face");
});
