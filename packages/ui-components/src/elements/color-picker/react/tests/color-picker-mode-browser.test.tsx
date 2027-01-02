import { act, useState } from "react";
import { beforeEach, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { takesAltArrows } from "../../../../tests/takes-alt-arrows.js";
import { mount } from "../../../../tests/mount.js";
import { ColorPickerFields } from "../color-field-parts.js";
import {
    ColorPickerGradientFields,
    ColorPickerMode,
} from "../color-picker-gradient.js";
import {
    ColorPicker,
    ColorPickerContent,
    ColorPickerTrigger,
    type ColorPickerPropsType,
} from "../color-picker.js";

/** The layout the classes give, which a test page does not compile. */
const layout = `
[data-slot=color-picker-gradient-bar] { position: relative; width: 200px; height: 16px; margin: 20px; }
[data-slot=gradient-bar-track] { height: 100%; }
[data-slot=gradient-bar-thumb] { position: absolute; top: 0; width: 16px; height: 16px; transform: translateX(-50%); }
`;

beforeEach(() => {
    const style = document.createElement("style");
    style.textContent = layout;
    document.head.append(style);

    return () => {
        style.remove();
    };
});

const two = "linear-gradient(90deg, #ff0000 0%, #0000ff 100%)";
const button = (name: string) => page.getByRole("button", { name });
const gradientBox = () => page.getByRole("checkbox", { name: "Gradient" });
const thumb = (number: number) =>
    page.getByRole("slider", { name: `Place of color ${String(number)}` });
const thumbs = () =>
    document.querySelectorAll<HTMLElement>("[data-slot=gradient-bar-thumb]");

/** Draws the fields without a button, and gives the values they ask for. */
const draw = (props: Partial<ColorPickerPropsType> = {}) => {
    const onValueChange = vi.fn();
    const { host } = mount(
        <ColorPicker
            aria-label="Fill"
            defaultValue={two}
            mode="both"
            onValueChange={onValueChange}
            {...props}
        >
            <ColorPickerFields />
        </ColorPicker>,
    );
    return {
        host,
        last: () => onValueChange.mock.lastCall?.[0] as unknown,
        onValueChange,
    };
};

test("one color has no Part of a gradient, and no checkbox of the mode", () => {
    const { host } = draw({ mode: "solid", defaultValue: "#ff0000" });
    expect(
        host.querySelector("[data-slot*=gradient], [data-slot=color-picker-mode]"),
    ).toBeNull();
});

test("the mode goes to a gradient and back, and each keeps what was chosen", async () => {
    const { last, onValueChange } = draw({ defaultValue: "#00ff00" });
    expect(thumbs()).toHaveLength(0);
    await expect.element(gradientBox()).not.toBeChecked();
    expect(onValueChange).not.toHaveBeenCalled();

    await userEvent.click(gradientBox());
    expect(last()).toBe("linear-gradient(90deg, #6366f1 0%, #ec4899 100%)");
    thumb(1).element().focus();
    expect(takesAltArrows()).toBe(false);
    await userEvent.keyboard("{ArrowRight}");
    await userEvent.click(gradientBox());
    expect(last()).toBe("#00ff00");
    await userEvent.click(gradientBox());
    expect(last()).toBe("linear-gradient(90deg, #6366f1 1%, #ec4899 100%)");
});

test("a gradient to start with becomes its chosen color", async () => {
    const { last } = draw();
    await userEvent.click(gradientBox());
    expect(last()).toBe("#ff0000");
});

test("only a gradient has no mode checkbox, and starts with one", async () => {
    const { host, last } = draw({ mode: "gradient", defaultValue: undefined });
    expect(host.querySelector("[data-slot=color-picker-mode]")).toBeNull();
    thumb(2).element().focus();
    await userEvent.keyboard("{ArrowLeft}");
    expect(last()).toBe("linear-gradient(90deg, #6366f1 0%, #ec4899 99%)");
});

test("the fields change the chosen color", async () => {
    const { last } = draw();
    const value = page.getByRole("textbox", { name: "Color value" });
    await expect.element(value).toHaveValue("#ff0000");
    thumb(2).element().focus();
    await expect.element(value).toHaveValue("#0000ff");
    await userEvent.fill(value, "#00ff00");
    expect(last()).toBe("linear-gradient(90deg, #ff0000 0%, #00ff00 100%)");
    expect(thumbs()[1]?.dataset["current"]).toBe("true");
});

test("a thumb is dragged, also past another one", async () => {
    const { last } = draw();
    await userEvent.dragAndDrop(
        thumb(1),
        document.querySelector("[data-slot=gradient-bar-track]") as Element,
        {
            targetPosition: { x: 144, y: 8 },
        },
    );
    expect(last()).toBe("linear-gradient(90deg, #ff0000 75%, #0000ff 100%)");
    thumb(2).element().focus();
    await userEvent.keyboard("{PageDown}{PageDown}{PageDown}");
    expect(last()).toBe("linear-gradient(90deg, #0000ff 70%, #ff0000 75%)");
    // It is still the second one that is held.
    await expect.element(thumb(2)).toHaveFocus();
    await expect.element(thumb(2)).toHaveAttribute("aria-valuenow", "70");
    await userEvent.keyboard("{Home}{Shift>}{ArrowRight}{/Shift}a");
    expect(last()).toBe("linear-gradient(90deg, #0000ff 10%, #ff0000 75%)");
});

test("the thumbs at both ends stay inside the bar", () => {
    const { host } = draw();
    const bar = (
        host.querySelector("[data-slot=gradient-bar-track]") as Element
    ).getBoundingClientRect();
    const [first, last] = [...thumbs()].map((one) =>
        one.getBoundingClientRect(),
    );
    expect(first?.left).toBeGreaterThanOrEqual(bar.left);
    expect(last?.right).toBeLessThanOrEqual(bar.right);
});

test("colors are added on the bar and by the button, and removed", async () => {
    const { host, last } = draw();
    await userEvent.click(
        host.querySelector("[data-slot=gradient-bar-track]") as Element,
        {
            position: { x: 56, y: 8 },
        },
    );
    expect(last()).toBe("linear-gradient(90deg, #ff0000 0%, #ff0000 25%, #0000ff 100%)");
    expect(thumbs()[2]?.dataset["current"]).toBe("true");

    await userEvent.click(button("Add a color"));
    expect(thumbs()).toHaveLength(4);
    await expect.element(thumb(4)).toHaveAttribute("aria-valuenow", "63");

    // The last thumb gives the focus to the one before it.
    thumb(4).element().focus();
    await userEvent.keyboard("{Delete}");
    expect(thumbs()).toHaveLength(3);
    await expect.element(thumb(3)).toHaveFocus();
    thumb(1).element().focus();
    await userEvent.keyboard("{Backspace}");
    expect(last()).toBe("linear-gradient(90deg, #ff0000 25%, #0000ff 100%)");
    // Two stay.
    await userEvent.keyboard("{Delete}");
    expect(thumbs()).toHaveLength(2);

    await userEvent.click(button("Add a color"));
    await userEvent.click(button("Remove color 3"));
    expect(thumbs()).toHaveLength(2);
});

test("the button that removes a color is no Tab stop while the ColorPicker is disabled", () => {
    draw({ disabled: true });

    expect(button("Remove color 1").element().matches(":disabled")).toBe(true);
});

test("the button that removes a color keeps the focus when two are left", async () => {
    draw();
    await userEvent.click(button("Add a color"));
    await userEvent.click(button("Remove color 3"));

    expect(document.activeElement?.ariaDisabled).toBe("true");
    expect(document.activeElement?.ariaLabel).toMatch(/^Remove color/);
});

test("the kind and the angle are chosen", async () => {
    const { host, last } = draw();
    const words = page.getByText("Angle (", { exact: false });
    const angle = page.getByRole("slider", { name: "Angle" });
    await expect.element(words).toHaveTextContent("Angle (90°)");
    await userEvent.fill(angle, "180");
    await expect.element(words).toHaveTextContent("Angle (180°)");
    await expect.element(angle).toHaveAttribute("aria-valuetext", "180°");
    await userEvent.click(page.getByRole("combobox", { name: "Kind" }));
    await userEvent.click(page.getByRole("option", { name: "Radial" }));
    expect(last()).toBe("radial-gradient(#ff0000 0%, #0000ff 100%)");
    expect(host.querySelector("[data-slot=gradient-picker-angle]")).toBeNull();
});

test("an angle whose direction is not on the line keeps its own words", async () => {
    mount(
        <ColorPicker
            aria-label="Fill"
            mode="gradient"
            defaultValue="linear-gradient(45deg, #ff0000 0%, #0000ff 100%)"
        >
            <ColorPickerGradientFields angleProps={{ min: 90 }} />
        </ColorPicker>,
    );

    await expect
        .element(page.getByText("Angle (", { exact: false }))
        .toHaveTextContent("Angle (45°)");
    await expect
        .element(page.getByRole("slider", { name: "Angle" }))
        .toHaveValue("90");
});

test.each([
    ["-45deg", {}, "315", 316],
    ["405deg", {}, "45", 46],
    ["360deg", { min: 90 }, "360", 360],
    ["270deg", { min: -180, max: 180 }, "-90", -89],
])(
    "an angle of %s is on the line %o at the same direction",
    async (angle, angleProps, shown, next) => {
        const onValueChange = vi.fn();
        mount(
            <ColorPicker
                aria-label="Fill"
                mode="gradient"
                defaultValue={`linear-gradient(${angle}, #ff0000 0%, #0000ff 100%)`}
                onValueChange={onValueChange}
            >
                <ColorPickerGradientFields angleProps={angleProps} />
            </ColorPicker>,
        );
        const slider = page.getByRole("slider", { name: "Angle" });

        await expect.element(slider).toHaveValue(shown);
        await expect
            .element(page.getByText("Angle (", { exact: false }))
            .toHaveTextContent(`Angle (${shown}°)`);
        expect(onValueChange).not.toHaveBeenCalled();
        slider.element().focus();
        await userEvent.keyboard("{ArrowRight}");
        // At the end of the line it stays.
        expect(onValueChange.mock.calls).toEqual(
            String(next) === shown
                ? []
                : [
                      [
                          `linear-gradient(${String(next)}deg, #ff0000 0%, #0000ff 100%)`,
                      ],
                  ],
        );
    },
);

test("a disabled ColorPicker changes nothing", async () => {
    const { host, onValueChange } = draw({ disabled: true });
    expect(thumbs()[0]?.tabIndex).toBe(-1);
    const track = host.querySelector("[data-slot=gradient-bar-track]") as HTMLElement;
    track.click();
    const first = thumbs()[0] as HTMLElement;
    first.dispatchEvent(
        new PointerEvent("pointerdown", { bubbles: true, pointerId: 1 }),
    );
    first.dispatchEvent(
        new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }),
    );
    expect(onValueChange).not.toHaveBeenCalled();
});

test("the value of the parent is the one that is shown", async () => {
    function Parent() {
        const [value, setValue] = useState(two);

        return (
            <>
                <ColorPicker
                    aria-label="Fill"
                    mode="both"
                    value={value}
                    onValueChange={setValue}
                >
                    <ColorPickerFields />
                </ColorPicker>
                <button
                    onClick={() => {
                        setValue("conic-gradient(red, lime, blue)");
                    }}
                >
                    Other
                </button>
            </>
        );
    }
    mount(<Parent />);
    await userEvent.click(button("Other"));
    expect(thumbs()).toHaveLength(3);
    await expect.element(thumb(2)).toHaveAttribute("aria-valuenow", "50");

    await userEvent.click(gradientBox());
    expect(thumbs()).toHaveLength(0);
    await userEvent.click(gradientBox());
    expect(thumbs()).toHaveLength(3);
});

test("a Part needs its root", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(() => mount(<ColorPickerMode />)).toThrow("ColorPickerMode must be inside a ColorPicker.");
    spy.mockRestore();
});

test("going back to a color writes it in the format of now", async () => {
    const tree = (format: "hex" | "rgb") => (
        <ColorPicker
            aria-label="Fill"
            mode="both"
            format={format}
            defaultValue="#ff0000"
        >
            <ColorPickerFields />
        </ColorPicker>
    );
    const { redraw } = mount(tree("hex"));
    await userEvent.click(gradientBox());
    redraw(tree("rgb"));
    await userEvent.click(gradientBox());
    await userEvent.click(gradientBox());
    await expect
        .element(thumb(1))
        .toHaveAttribute("aria-valuetext", "0%, rgb(99 102 241)");
});

test("the menu writes the value in another format, for a color and a gradient", async () => {
    const choose = async (name: string) => {
        await userEvent.click(page.getByRole("combobox", { name: "Format" }));
        await userEvent.click(page.getByRole("option", { name }));
    };
    const { last } = draw({ formatMenu: true });
    await choose("RGB");
    expect(last()).toBe("linear-gradient(90deg, rgb(255 0 0) 0%, rgb(0 0 255) 100%)");
    await userEvent.click(gradientBox());
    expect(last()).toBe("rgb(255 0 0)");
    await choose("HSL");
    expect(last()).toBe("hsl(0 100% 50%)");
    await userEvent.fill(
        page.getByRole("textbox", { name: "Color value" }),
        "#0000ff",
    );
    expect(last()).toBe("hsl(240 100% 50%)");
});

test("there is no menu of the formats unless it is asked for", () => {
    const { host } = draw();
    expect(
        host.querySelector("[data-slot=color-picker-format-menu]"),
    ).toBeNull();
});

test("a disabled color square ignores the pointer", () => {
    const { onValueChange } = draw({
        disabled: true,
        defaultValue: "#ff0000",
    });

    page.getByRole("slider", { name: "Color", exact: true })
        .element()
        .dispatchEvent(
            new PointerEvent("pointerdown", { bubbles: true, pointerId: 1 }),
        );

    expect(onValueChange).not.toHaveBeenCalled();
});

/** Lets an element hold a pointer that the test made up, as a finger does. */
function captured(element: Element): Element {
    return Object.assign(element, {
        hasPointerCapture: () => true,
        setPointerCapture: () => undefined,
    });
}

test("a disabled square and bar stay as they are under a finger that they hold", () => {
    const { onValueChange } = draw({ disabled: true });

    for (const name of ["Color", "Place of color 1"]) {
        captured(
            page.getByRole("slider", { name, exact: true }).element(),
        ).dispatchEvent(
            new PointerEvent("pointermove", { bubbles: true, clientX: 90 }),
        );
    }

    expect(onValueChange).not.toHaveBeenCalled();
});

test("in a disabled fieldset the square and the bar take no press, drag or key", () => {
    const onValueChange = vi.fn();
    const { host } = mount(
        <fieldset disabled>
            <ColorPicker
                aria-label="Fill"
                defaultValue="linear-gradient(90deg, #ff0000 0%, #00ff00 50%, #0000ff 100%)"
                mode="both"
                onValueChange={onValueChange}
            >
                <ColorPickerFields />
            </ColorPicker>
        </fieldset>,
    );

    for (const name of ["Color", "Place of color 1"]) {
        const slider = captured(
            page.getByRole("slider", { name, exact: true }).element(),
        );
        act(() => {
            for (const type of ["pointerdown", "pointermove"]) {
                slider.dispatchEvent(
                    new PointerEvent(type, { bubbles: true, clientX: 90 }),
                );
            }
            for (const key of ["ArrowRight", "Delete"]) {
                slider.dispatchEvent(
                    new KeyboardEvent("keydown", { key, bubbles: true }),
                );
            }
        });
    }
    act(() => {
        host.querySelector<HTMLElement>("[data-slot=gradient-bar-track]")?.click();
    });

    expect(onValueChange).not.toHaveBeenCalled();
});

test("only the main button chooses on the square and takes a thumb", () => {
    const { onValueChange } = draw();
    const press = { bubbles: true, button: 2, clientX: 90 };

    page.getByRole("slider", { name: "Color", exact: true })
        .element()
        .dispatchEvent(new PointerEvent("pointerdown", press));
    const second = thumb(2).element();
    const hold = vi.fn();
    Object.assign(second, { setPointerCapture: hold });
    second.dispatchEvent(new PointerEvent("pointerdown", press));

    expect(hold).not.toHaveBeenCalled();
    expect(onValueChange).not.toHaveBeenCalled();
    expect(thumbs()[0]?.dataset["current"]).toBe("true");
});

test("the fields with no button give the form its value, and hear its reset", async () => {
    const { host } = mount(
        <form>
            <ColorPicker label="Ink" name="ink" defaultValue="#ff0000">
                <ColorPickerFields />
            </ColorPicker>
            <button type="reset">Reset</button>
        </form>,
    );
    const form = host.querySelector("form") as HTMLFormElement;
    const value = page.getByRole("textbox", { name: "Color value" });

    await expect
        .element(page.getByRole("group", { name: "Ink" }))
        .toHaveAttribute("id", host.querySelector("label")?.htmlFor as string);
    expect(new FormData(form).getAll("ink")).toEqual(["#ff0000"]);
    await userEvent.fill(value, "#00ff00");
    expect(new FormData(form).getAll("ink")).toEqual(["#00ff00"]);

    await userEvent.click(button("Reset"));
    await expect.element(value).toHaveValue("#ff0000");
    expect(new FormData(form).getAll("ink")).toEqual(["#ff0000"]);
});

test("the fields with no button are checked when a value is required", () => {
    const { host } = mount(
        <form>
            <ColorPicker aria-label="Ink" value="" required>
                <ColorPickerFields />
            </ColorPicker>
        </form>,
    );

    let isValid = true;
    act(() => {
        isValid = (
            host.querySelector("form") as HTMLFormElement
        ).reportValidity();
    });

    expect(isValid).toBe(false);
    expect(document.activeElement).toBe(
        page.getByRole("slider", { name: "Hue" }).element(),
    );
});

test("a Label elsewhere names the fields with no button, and fields with no name are no group", () => {
    mount(
        <>
            <label htmlFor="ink">
                Ink<span aria-hidden="true"> *</span>
            </label>
            <ColorPicker id="ink">
                <ColorPickerFields />
            </ColorPicker>
            <ColorPicker>
                <ColorPickerFields data-testid="nameless" />
            </ColorPicker>
        </>,
    );

    expect(
        page.getByRole("group", { name: "Ink", exact: true }).all(),
    ).toHaveLength(1);
    expect(
        page.getByTestId("nameless").element().getAttribute("role"),
    ).toBeNull();
});

test("the fields in a layer leave the value to the button", async () => {
    const { host } = mount(
        <form>
            <ColorPicker aria-label="Ink" name="ink">
                <ColorPickerTrigger />
                <ColorPickerContent>
                    <ColorPickerFields data-testid="fields" />
                </ColorPickerContent>
            </ColorPicker>
        </form>,
    );
    await userEvent.click(page.getByRole("combobox", { name: "Ink" }));

    expect(
        new FormData(host.querySelector("form") as HTMLFormElement).getAll("ink"),
    ).toEqual(["#000000"]);
    const fields = page.getByTestId("fields").element();
    expect(fields.id).toBe("");
    expect(fields.getAttribute("role")).toBeNull();
});

test("the ref of the app runs once for the fields, not on every change", async () => {
    const ref = vi.fn();
    mount(
        <ColorPicker aria-label="Ink">
            <ColorPickerFields ref={ref} />
        </ColorPicker>,
    );
    await userEvent.fill(
        page.getByRole("textbox", { name: "Color value" }),
        "#00ff00",
    );

    expect(ref.mock.calls).toEqual([
        [page.getByRole("group", { name: "Ink" }).element()],
    ]);
});
