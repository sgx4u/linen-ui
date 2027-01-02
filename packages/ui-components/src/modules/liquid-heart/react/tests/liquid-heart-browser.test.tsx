import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { LiquidHeart } from "../liquid-heart.js";

test("a press fills it and another empties it, under the same name", async () => {
    const onPressedChange = vi.fn();
    const { host } = mount(<LiquidHeart onPressedChange={onPressedChange} />);
    const heart = page.getByRole("button", { name: "Like" });
    expect(heart.element().getAttribute("aria-pressed")).toBe("false");
    expect(host.querySelectorAll("[aria-hidden=true] > svg")).toHaveLength(2);

    await userEvent.click(heart);
    expect(heart.element().getAttribute("aria-pressed")).toBe("true");
    await userEvent.click(heart);
    expect(onPressedChange.mock.calls).toEqual([[true], [false]]);
});
