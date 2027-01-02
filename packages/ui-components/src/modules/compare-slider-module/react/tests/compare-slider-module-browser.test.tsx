import { expect, test } from "vitest";
import { page } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { CompareSliderModule } from "../compare-slider-module.js";

test("the first child is before the divider and the second one after it", () => {
    const { host } = mount(
        <CompareSliderModule
            label="Edits"
            beforeLabel="Old"
            afterLabel="New"
            className="own"
        >
            <i>one</i>
            <i>two</i>
        </CompareSliderModule>,
    );
    const side = (name: string): string | null | undefined =>
        host.querySelector(`[data-slot=compare-slider-${name}]`)?.textContent;

    expect(side("before")).toBe("oneOld");
    expect(side("after")).toBe("twoNew");
    expect(
        host.querySelector("[data-slot=compare-slider]")?.classList,
    ).toContain("own");
    expect(page.getByRole("slider", { name: "Edits" }).all()).toHaveLength(1);
});
