import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { conformanceOf } from "linen-ui";
import { toggleDefinition } from "../../core/toggle-definition.js";
import { draw } from "../../../../tests/core/draw.js";
import { mount } from "../../../../tests/mount.js";
import { Toggle } from "../toggle.js";

test("a press, Enter and Space each switch it, under the same name", async () => {
    const onPressedChange = vi.fn();
    const onClick = vi.fn();
    const { host } = mount(
        <form>
            <Toggle
                label="Bold"
                className="extra"
                onClick={onClick}
                onPressedChange={onPressedChange}
            />
        </form>,
    );
    const bold = page.getByRole("button", { name: "Bold" });
    const pressed = (): string | null =>
        bold.element().getAttribute("aria-pressed");

    expect(pressed()).toBe("false");
    await userEvent.click(bold);
    expect(pressed()).toBe("true");
    expect(onPressedChange).toHaveBeenLastCalledWith(true);
    await userEvent.keyboard("{Enter}");
    expect(pressed()).toBe("false");
    await userEvent.keyboard(" ");
    expect(pressed()).toBe("true");
    expect(onClick).toHaveBeenCalledTimes(3);
    expect(bold.element().getAttribute("type")).toBe("button");
    expect(bold.element().classList.contains("extra")).toBe(true);
    expect(conformanceOf(toggleDefinition).run({ root: host })).toEqual([]);
});

test("children win over the label, the parent's state holds, and disabled takes no press", async () => {
    const onPressedChange = vi.fn();
    const { redraw } = mount(
        <Toggle label="Unused" pressed onPressedChange={onPressedChange}>
            Italic
        </Toggle>,
    );
    const italic = page.getByRole("button", { name: "Italic" });

    await userEvent.click(italic);

    expect(onPressedChange).toHaveBeenLastCalledWith(false);
    expect(italic.element().getAttribute("aria-pressed")).toBe("true");
    redraw(
        <Toggle defaultPressed disabled>
            Italic
        </Toggle>,
    );
    expect(italic.element().matches(":disabled")).toBe(true);
});

test("an Icon is in a square as that of an icon Button, and a label is as wide as its words", () => {
    /** The width and the height of the button in some markup. */
    const sizeOf = (toggle: ReactElement): readonly number[] => {
        const button = draw(
            renderToStaticMarkup(<div data-target>{toggle}</div>),
        ).querySelector("button") as HTMLButtonElement;

        return [button.offsetWidth, button.offsetHeight];
    };

    expect(
        sizeOf(
            <Toggle aria-label="Bold">
                <svg />
            </Toggle>,
        ),
    ).toEqual([40, 40]);
    // No icon leaves the words of the label.
    for (const icon of [undefined, null]) {
        const [width, height] = sizeOf(
            <Toggle label="Several words">{icon}</Toggle>,
        );
        expect(width).toBeGreaterThan(80);
        expect(height).toBe(40);
    }
});

test("preventDefault in your onClick keeps it as it is", async () => {
    mount(
        <Toggle
            label="Bold"
            onClick={(event) => {
                event.preventDefault();
            }}
        />,
    );
    const toggle = page.getByRole("button");
    await userEvent.click(toggle);

    await expect.element(toggle).toHaveAttribute("aria-pressed", "false");
});
