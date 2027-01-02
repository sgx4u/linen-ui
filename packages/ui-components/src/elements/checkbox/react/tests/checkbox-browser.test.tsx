import { createRef } from "react";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { conformanceOf } from "linen-ui";
import { checkboxDefinition } from "../../core/checkbox-definition.js";
import { mount } from "../../../../tests/mount.js";
import { Checkbox } from "../checkbox.js";

test("a press and Space turn it on and off, and the form gets its value", async () => {
    const onCheckedChange = vi.fn();
    const onChange = vi.fn();
    const ref = createRef<HTMLInputElement>();
    const { host } = mount(
        <form>
            <Checkbox
                ref={ref}
                name="terms"
                value="yes"
                aria-label="I agree"
                className="extra"
                onCheckedChange={onCheckedChange}
                onChange={onChange}
            />
        </form>,
    );
    const box = page.getByRole("checkbox", { name: "I agree" });
    const form = host.querySelector("form") as HTMLFormElement;

    await userEvent.click(box);

    expect(onCheckedChange).toHaveBeenLastCalledWith(true);
    expect(onChange).toHaveBeenCalledOnce();
    expect(new FormData(form).get("terms")).toBe("yes");
    await userEvent.keyboard(" ");
    expect(onCheckedChange).toHaveBeenLastCalledWith(false);
    expect(new FormData(form).has("terms")).toBe(false);
    expect(ref.current).toBe(box.element());
    expect(ref.current?.classList.contains("extra")).toBe(true);
    expect(conformanceOf(checkboxDefinition).run({ root: host })).toEqual([]);
});

test("an indeterminate box keeps its line after a press and sends only what is checked", async () => {
    const { host, redraw } = mount(
        <form>
            <Checkbox name="all" aria-label="All" indeterminate />
        </form>,
    );
    const box = page.getByRole("checkbox", { name: "All" });
    const input = box.element() as HTMLInputElement;
    const points = (): string | null | undefined =>
        host.querySelector("polyline")?.getAttribute("points");

    expect(input.indeterminate).toBe(true);
    expect(points()).toBe("2 5 10 5");
    expect(new FormData(input.form as HTMLFormElement).has("all")).toBe(false);
    await userEvent.click(box);
    expect(input.indeterminate).toBe(true);
    expect(input.checked).toBe(true);

    redraw(
        <form>
            <Checkbox name="all" aria-label="All" />
        </form>,
    );
    expect(input.indeterminate).toBe(false);
    expect(points()).toBe("1.5 6 4.5 9 10.5 1");
});

test("a controlled box follows its parent, and a disabled one is left out", async () => {
    const onCheckedChange = vi.fn();
    const { host } = mount(
        <form>
            <Checkbox
                aria-label="Held"
                checked={false}
                onCheckedChange={onCheckedChange}
            />
            <Checkbox aria-label="Off" name="off" disabled defaultChecked />
        </form>,
    );
    const held = page.getByRole("checkbox", { name: "Held" });

    await userEvent.click(held);

    expect(onCheckedChange).toHaveBeenLastCalledWith(true);
    expect((held.element() as HTMLInputElement).checked).toBe(false);
    const off = page.getByRole("checkbox", { name: "Off" }).element();
    expect(off.matches(":disabled:checked")).toBe(true);
    const form = host.querySelector("form") as HTMLFormElement;
    expect(new FormData(form).has("off")).toBe(false);
});

test("Enter turns it on and off without sending the form, unless the app takes the key", async () => {
    const onCheckedChange = vi.fn();
    const onSubmit = vi.fn((event: { preventDefault(): void }) => {
        event.preventDefault();
    });
    const draw = (taken: boolean) => (
        <form onSubmit={onSubmit}>
            <Checkbox
                aria-label="I agree"
                onCheckedChange={onCheckedChange}
                onKeyDown={(event) => {
                    if (taken) event.preventDefault();
                }}
            />
            <button type="submit">Send</button>
        </form>
    );
    const { redraw } = mount(draw(false));
    const box = page.getByRole("checkbox", { name: "I agree" });
    box.element().focus();

    await userEvent.keyboard("{Enter}");
    await expect.element(box).toBeChecked();
    await userEvent.keyboard("{Enter}");
    await expect.element(box).not.toBeChecked();
    expect(onCheckedChange.mock.calls).toEqual([[true], [false]]);

    // A key that is held turns it once.
    box.element().dispatchEvent(
        new KeyboardEvent("keydown", {
            key: "Enter",
            repeat: true,
            bubbles: true,
            cancelable: true,
        }),
    );
    redraw(draw(true));
    await userEvent.keyboard("{Enter}");
    expect(onCheckedChange).toHaveBeenCalledTimes(2);
    expect(onSubmit).not.toHaveBeenCalled();
});

test("a callback ref hears of the box once, not at each render", () => {
    const ref = vi.fn();
    const { redraw } = mount(<Checkbox ref={ref} label="One" />);
    redraw(<Checkbox ref={ref} label="Two" />);

    expect(ref).toHaveBeenCalledOnce();
});
