import { afterEach, expect, test, vi } from "vitest";
import { bindShortcut } from "../shortcut.js";

afterEach(() => {
    document.body.replaceChildren();
    vi.restoreAllMocks();
});

/** Makes the markup the body and returns its first element. */
function put(html: string): HTMLElement {
    document.body.innerHTML = html;

    return document.body.firstElementChild as HTMLElement;
}

/** Sends a keydown and returns it, to read whether it was prevented. */
const key = (target: EventTarget, init: KeyboardEventInit): KeyboardEvent => {
    const event = new KeyboardEvent("keydown", {
        bubbles: true,
        cancelable: true,
        ...init,
    });
    target.dispatchEvent(event);

    return event;
};

test("a key that was moved is known by what it types, not by its place", () => {
    const onShortcut = vi.fn();
    const stop = bindShortcut({ keys: "esc", onShortcut });
    key(document.body, { key: "CapsLock", code: "Escape" });
    expect(onShortcut).not.toHaveBeenCalled();
    key(document.body, { key: "Escape", code: "CapsLock" });
    expect(onShortcut).toHaveBeenCalledOnce();
    stop();
});

test("a shortcut needs its key and exactly its modifiers", () => {
    vi.spyOn(navigator, "platform", "get").mockReturnValue("Win32");
    const run = vi.fn();
    const stop = bindShortcut({ keys: "mod+k", onShortcut: run });

    expect(
        key(document.body, { key: "k", ctrlKey: true }).defaultPrevented,
    ).toBe(true);
    expect(run).toHaveBeenCalledTimes(1);

    key(document.body, { key: "k", ctrlKey: true, repeat: true });
    key(document.body, { key: "k" });
    key(document.body, { key: "k", ctrlKey: true, shiftKey: true });
    key(document.body, { key: "k", ctrlKey: true, altKey: true });
    key(document.body, { key: "k", ctrlKey: true, metaKey: true });
    key(document.body, { key: "j", ctrlKey: true, code: "KeyJ" });
    key(document.body, { key: "k", ctrlKey: true, isComposing: true });
    expect(run).toHaveBeenCalledTimes(1);

    stop();
    key(document.body, { key: "k", ctrlKey: true });
    expect(run).toHaveBeenCalledTimes(1);
});

test("a shortcut that is not enabled leaves the key to the page", () => {
    const run = vi.fn();
    let enabled = false;
    const stop = bindShortcut({
        keys: "k",
        onShortcut: run,
        isEnabled: () => enabled,
    });
    /** Presses K, and tells whether the shortcut took the key. */
    const taken = (): boolean =>
        !document.body.dispatchEvent(
            new KeyboardEvent("keydown", {
                key: "k",
                bubbles: true,
                cancelable: true,
            }),
        );

    expect(taken()).toBe(false);
    expect(run).not.toHaveBeenCalled();
    enabled = true;
    expect(taken()).toBe(true);
    expect(run).toHaveBeenCalledOnce();
    stop();
});

test("a changed character is known by its place, and another letter is not", () => {
    vi.spyOn(navigator, "platform", "get").mockReturnValue("MacIntel");
    const run = vi.fn();
    const stops = [
        bindShortcut({ keys: "mod+alt+k", onShortcut: run }),
        bindShortcut({ keys: "?", onShortcut: run }),
        bindShortcut({ keys: "esc", onShortcut: run }),
    ];

    key(document.body, { key: "˚", code: "KeyK", metaKey: true, altKey: true });
    expect(run).toHaveBeenCalledTimes(1);
    key(document.body, { key: "t", code: "KeyK", metaKey: true, altKey: true });
    expect(run).toHaveBeenCalledTimes(1);
    key(document.body, { key: "?", shiftKey: true });
    expect(run).toHaveBeenCalledTimes(2);
    key(document.body, { key: "Escape" });
    expect(run).toHaveBeenCalledTimes(3);
    for (const stop of stops) stop();
});

test("a field keeps its keys unless asked, and a checkbox has none to keep", () => {
    const page = put('<div><input><input type="checkbox"><textarea></textarea><p contenteditable>x</p></div>');
    const run = vi.fn();
    const stop = bindShortcut({ keys: "k", onShortcut: run });
    const [text, box, area, editable] =
        page.children as unknown as HTMLElement[];

    for (const field of [text, area, editable])
        key(field as HTMLElement, { key: "k" });
    expect(run).not.toHaveBeenCalled();
    key(box as HTMLElement, { key: "k" });
    expect(run).toHaveBeenCalledOnce();
    // A key on the document itself has no element.
    key(document, { key: "k" });
    expect(run).toHaveBeenCalledTimes(2);
    stop();

    const stopAll = bindShortcut({
        keys: "k",
        onShortcut: run,
        allowInFields: true,
    });
    key(text as HTMLElement, { key: "k" });
    expect(run).toHaveBeenCalledTimes(3);
    stopAll();
});

test("a control keeps the keys it acts on, unless they are asked for", () => {
    const page = put('<div><button>a</button><a href="#a">b</a><input type="checkbox"><input type="range"><div role="listbox" tabindex="0"></div><button role="tab">c</button><p tabindex="-1">d</p><button role="menuitem" tabindex="-1">e</button><button tabindex="-1">f</button><div style="overflow:auto"></div><div role="listbox" tabindex="-1"></div><button role="switch">g</button><input type="submit"><section role="region" tabindex="-1"></section></div>');
    /** The controls that leave `press` to the shortcut `keys`. */
    const leftBy = (keys: string, press: KeyboardEventInit, all = false) =>
        [...page.children].flatMap((control, at) => {
            const run = vi.fn();
            const stop = bindShortcut({
                keys,
                onShortcut: run,
                allowInFields: all,
            });
            key(control as HTMLElement, press);
            stop();

            return run.mock.calls.length > 0 ? [at] : [];
        });
    const everyone = Array.from(page.children, (_, at) => at);

    expect(leftBy("space", { key: " " })).toEqual([6, 13]);
    expect(leftBy("enter", { key: "Enter" })).toEqual([6, 13]);
    expect(leftBy("right", { key: "ArrowRight" })).toEqual([
        0, 1, 2, 6, 8, 11, 12, 13,
    ]);
    // A key with focus on nothing goes to the body.
    const run = vi.fn();
    const stop = bindShortcut({ keys: "space", onShortcut: run });
    key(document.body, { key: " " });
    key(document, { key: " " });
    stop();
    expect(run).toHaveBeenCalledTimes(2);
    expect(leftBy("shift+end", { key: "End", shiftKey: true })).toEqual([
        0, 1, 2, 6, 8, 11, 12, 13,
    ]);

    expect(leftBy("k", { key: "k" })).toEqual(everyone);
    expect(leftBy("esc", { key: "Escape" })).toEqual(everyone);
    expect(leftBy("ctrl+right", { key: "ArrowRight", ctrlKey: true })).toEqual(
        everyone,
    );
    expect(leftBy("space", { key: " " }, true)).toEqual(everyone);
});

test("a key that something on the page used runs no shortcut, also with allowInFields", () => {
    const field = put("<input>");
    const run = vi.fn();
    const stops = [false, true].map((allowInFields) =>
        bindShortcut({ keys: "ctrl+b", onShortcut: run, allowInFields }),
    );
    const press = { key: "b", ctrlKey: true };
    /** Uses the key, as an editor does for bold. */
    const use = (event: Event) => event.preventDefault();

    field.addEventListener("keydown", use);
    key(field, press);
    expect(run).not.toHaveBeenCalled();

    // A key that one shortcut took still runs the others on it.
    key(document.body, press);
    expect(run).toHaveBeenCalledTimes(2);
    for (const stop of stops) stop();
});

test("a slider keeps every key it moves by, and a shortcut with Command takes one", () => {
    vi.spyOn(navigator, "platform", "get").mockReturnValue("MacIntel");
    const slider = put('<input type="range">');
    /** Whether the shortcut runs on a key pressed in the slider. */
    const runs = (keys: string, init: KeyboardEventInit): boolean => {
        const run = vi.fn();
        const stop = bindShortcut({ keys, onShortcut: run });
        key(slider, init);
        stop();

        return run.mock.calls.length > 0;
    };

    for (const [keys, name] of [
        ["up", "ArrowUp"],
        ["down", "ArrowDown"],
        ["left", "ArrowLeft"],
        ["right", "ArrowRight"],
        ["home", "Home"],
        ["end", "End"],
        ["pageup", "PageUp"],
        ["pagedown", "PageDown"],
    ] as const) {
        expect(runs(keys, { key: name }), keys).toBe(false);
        for (const keysWith of [`mod+${keys}`, `meta+${keys}`])
            expect(runs(keysWith, { key: name, metaKey: true })).toBe(true);
    }
});

test("a key is known by its place only where the layout types no key of its own", () => {
    vi.spyOn(navigator, "platform", "get").mockReturnValue("Win32");
    const run = vi.fn();
    /** Whether the shortcut runs on the key. */
    const hears = (keys: string, init: KeyboardEventInit): boolean => {
        run.mockClear();
        const stop = bindShortcut({ keys, onShortcut: run });
        key(document.body, init);
        stop();

        return run.mock.calls.length > 0;
    };

    // A letter of any alphabet needs its own Shift; a symbol does not.
    const umlaut = {
        key: "Ö",
        code: "Semicolon",
        ctrlKey: true,
        shiftKey: true,
    };
    expect(hears("ctrl+ö", umlaut)).toBe(false);
    expect(hears("ctrl+shift+ö", umlaut)).toBe(true);
    expect(hears("ctrl+>", { ...umlaut, key: ">" })).toBe(true);

    // AltGr counts as Control and Alt for a key that is no symbol.
    expect(
        hears("ctrl+alt+k", {
            key: "k",
            ctrlKey: true,
            altKey: true,
            modifierAltGraph: true,
        }),
    ).toBe(true);

    // The comma of a French keyboard is where M is on an English one.
    const comma = { key: ",", code: "KeyM", ctrlKey: true };
    expect(hears("mod+m", comma)).toBe(false);
    expect(hears("mod+,", comma)).toBe(true);
    // It types a digit with Shift only, and Russian types no Latin letter.
    expect(hears("mod+1", { key: "&", code: "Digit1", ctrlKey: true })).toBe(
        true,
    );
    expect(hears("mod+k", { key: "л", code: "KeyK", ctrlKey: true })).toBe(
        true,
    );

    // A symbol does not need its Shift named, and a named one is needed.
    const greater = { key: ">", code: "Period", ctrlKey: true, shiftKey: true };
    expect(hears("mod+>", greater)).toBe(true);
    expect(hears("mod+shift+>", greater)).toBe(true);
    expect(
        hears("mod+shift+.", { key: ".", code: "Period", ctrlKey: true }),
    ).toBe(false);

    // AltGr types a bracket on a German keyboard, as Control and Alt.
    const bracket = { key: "[", code: "Digit8", ctrlKey: true, altKey: true };
    expect(hears("[", { ...bracket, modifierAltGraph: true })).toBe(true);
    expect(hears("[", bracket)).toBe(false);

    // A browser that fills a field in sends a keydown that is a plain event.
    const listen = vi.spyOn(document, "addEventListener");
    const stop = bindShortcut({ keys: "?", onShortcut: run });
    const listener = listen.mock.calls[0]?.[1] as (event: Event) => void;
    expect(() => listener(new Event("keydown"))).not.toThrow();
    stop();
});
