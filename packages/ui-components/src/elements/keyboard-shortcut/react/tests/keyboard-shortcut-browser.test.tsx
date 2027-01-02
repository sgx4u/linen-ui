import { renderToStaticMarkup } from "react-dom/server";
import { expect, test, vi } from "vitest";
import { draw } from "../../../../tests/core/draw.js";
import { mount } from "../../../../tests/mount.js";
import { KeyboardShortcut } from "../keyboard-shortcut.js";

test.each([
    ["Win32", "Ctrl+Shift+P"],
    ["MacIntel", "⌘⇧P"],
])("on %s the keys read as one label", (platform, label) => {
    vi.spyOn(navigator, "platform", "get").mockReturnValue(platform);
    const { host } = mount(<KeyboardShortcut keys="mod+shift+p" />);

    expect(host.textContent).toBe(label);
    vi.restoreAllMocks();
});

test("each key of a filled one has a box of its own, and no plus is between them", () => {
    const shortcut = draw(
        renderToStaticMarkup(
            <div data-target>
                <KeyboardShortcut keys="mod+k" variant="filled" />
            </div>,
        ),
    );
    const [control, letter] = [...shortcut.querySelectorAll("kbd")] as [
        HTMLElement,
        HTMLElement,
    ];

    expect(shortcut.textContent).toBe("CtrlK");
    for (const key of [control, letter]) {
        expect(getComputedStyle(key).backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
    }
    expect(letter.offsetWidth).toBe(letter.offsetHeight);
    expect(control.offsetWidth).toBeGreaterThan(letter.offsetWidth);
    expect(
        letter.getBoundingClientRect().left -
            control.getBoundingClientRect().right,
    ).toBeCloseTo(4);
});

test("the button around it tells the keys, unless it has words of its own", () => {
    vi.spyOn(navigator, "platform", "get").mockReturnValue("Win32");
    const { host, redraw } = mount(
        <button type="button">
            Search <KeyboardShortcut keys="mod+k" />
        </button>,
    );
    const button = host.querySelector("button") as HTMLButtonElement;
    expect(button.getAttribute("aria-keyshortcuts")).toBe("Control+K");

    redraw(<button type="button">Search </button>);
    expect(button.hasAttribute("aria-keyshortcuts")).toBe(false);

    const { host: other } = mount(
        <button type="button" aria-keyshortcuts="F3">
            <KeyboardShortcut keys="mod+k" />
        </button>,
    );
    expect(
        other.querySelector("button")?.getAttribute("aria-keyshortcuts"),
    ).toBe("F3");
    vi.restoreAllMocks();
});

test("a ref gets the box of the keys", () => {
    const ref = { current: null as HTMLSpanElement | null };
    const { host } = mount(<KeyboardShortcut keys="mod+k" ref={ref} />);

    expect(ref.current).toBe(host.firstElementChild);
});
