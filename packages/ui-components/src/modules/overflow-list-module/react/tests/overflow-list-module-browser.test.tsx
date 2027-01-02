import { act } from "react";
import { expect, test, vi } from "vitest";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import { OverflowListModule } from "../overflow-list-module.js";

/** Draws a line with a field for each name. */
const line = (names: readonly string[]) => (
    <div style={{ width: 900 }}>
        <OverflowListModule>
            {names.map((name) => (
                <input key={name} aria-label={name} style={{ width: 50 }} />
            ))}
            words
        </OverflowListModule>
    </div>
);

test("an item with a key stays the same one when an item before it leaves", async () => {
    const { host, redraw } = mount(line(["a", "b", "c"]));
    await stylePage();
    const field = () => host.querySelector<HTMLInputElement>("[aria-label=c]");
    const first = field() as HTMLInputElement;
    // All fit once the CSS is there, and a hidden one takes no focus.
    await vi.waitFor(() => {
        expect(first.checkVisibility()).toBe(true);
    });
    first.value = "typed";
    act(() => {
        first.focus();
    });
    expect(document.activeElement).toBe(first);

    redraw(line(["b", "c"]));

    expect(field()).toBe(first);
    expect(first.value).toBe("typed");
    expect(document.activeElement).toBe(first);
    expect(host.textContent).toContain("words");
});
