import { expect, test, vi } from "vitest";
import {
    shortcutAriaKeys,
    shortcutKeyLabels,
    shortcutPlatform,
} from "../shortcut.js";

test("a combination is shown in the names of the platform", () => {
    expect(shortcutKeyLabels("mod+k", "apple")).toEqual(["⌘", "K"]);
    expect(shortcutKeyLabels("Mod+Shift+Up", "other")).toEqual([
        "Ctrl",
        "Shift",
        "↑",
    ]);
    expect(shortcutKeyLabels("plus", "other")).toEqual(["+"]);
    expect(shortcutKeyLabels("esc", "other")).toEqual(["Esc"]);
    expect(shortcutKeyLabels("mod+enter", "other")).toEqual(["Ctrl", "↵"]);
    expect(shortcutKeyLabels("f2", "other")).toEqual(["F2"]);
});

test.each(["", "+", "mod", "mod+", "mod++", "k+k", "k+mod", "cmd+k"])(
    "%j is not a combination",
    (keys) => {
        expect(() => shortcutKeyLabels(keys, "other")).toThrow("not modifiers and one key");
    },
);

test("a server is other, whatever machine it is", () => {
    vi.stubGlobal("navigator", { platform: "MacIntel" });
    expect(shortcutPlatform()).toBe("other");
    vi.unstubAllGlobals();
});

test.each([
    ["iPhone", "apple"],
    ["iPad", "apple"],
    ["iPod", "apple"],
    ["MacIntel", "apple"],
    ["Win32", "other"],
])("a browser on %s is %s", (platform, expected) => {
    vi.stubGlobal("document", {});
    vi.stubGlobal("navigator", { platform });
    expect(shortcutPlatform()).toBe(expected);
    vi.unstubAllGlobals();
});

test("every modifier and arrow has its name on each platform", () => {
    const all = "mod+ctrl+alt+shift+meta+";
    expect(shortcutKeyLabels(`${all}up`, "apple")).toEqual([
        "⌘",
        "⌃",
        "⌥",
        "⇧",
        "⌘",
        "↑",
    ]);
    expect(shortcutKeyLabels(`${all}down`, "other")).toEqual([
        "Ctrl",
        "Ctrl",
        "Alt",
        "Shift",
        "Meta",
        "↓",
    ]);
    expect(shortcutKeyLabels("left", "other")).toEqual(["←"]);
    expect(shortcutKeyLabels("right", "other")).toEqual(["→"]);
});

test.each([
    ["mod+k", "other", "Control+K"],
    ["mod+shift+up", "apple", "Meta+Shift+ArrowUp"],
    ["mod+ctrl+esc", "other", "Control+Escape"],
    ["alt+space", "other", "Alt+Space"],
    ["plus", "other", "Plus"],
    ["f2", "other", "F2"],
] as const)("%s on %s is %s to a screen reader", (keys, platform, words) => {
    expect(shortcutAriaKeys(keys, platform)).toBe(words);
});
