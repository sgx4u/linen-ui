import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { conformanceOf } from "linen-ui";
import { radioDefinition } from "../../core/radio-definition.js";
import { mount } from "../../../../tests/mount.js";
import { Radio } from "../radio.js";

test("radios with one name are one choice, moved by a press and the arrows", async () => {
    const { host } = mount(
        <form>
            <Radio name="plan" value="free" aria-label="Free" defaultChecked />
            <Radio name="plan" value="pro" aria-label="Pro" className="extra" />
            <Radio name="plan" value="max" aria-label="Max" disabled />
        </form>,
    );
    const form = host.querySelector("form") as HTMLFormElement;
    const pro = page.getByRole("radio", { name: "Pro" });

    expect(new FormData(form).get("plan")).toBe("free");
    await userEvent.click(pro);
    expect(new FormData(form).get("plan")).toBe("pro");
    await userEvent.keyboard("{ArrowUp}");
    expect(new FormData(form).get("plan")).toBe("free");

    expect(pro.element().classList.contains("extra")).toBe(true);
    expect(
        page.getByRole("radio", { name: "Max" }).element().matches(":disabled"),
    ).toBe(true);
    expect(conformanceOf(radioDefinition).run({ root: host })).toEqual([]);
});

test("a callback ref hears of the radio once, not at each render", () => {
    const ref = vi.fn();
    const draw = (label: string) => <Radio ref={ref} value="a" label={label} />;
    const { redraw } = mount(draw("One"));
    redraw(draw("Two"));

    expect(ref).toHaveBeenCalledOnce();
});
