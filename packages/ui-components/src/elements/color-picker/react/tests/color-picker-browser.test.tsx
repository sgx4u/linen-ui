import { act, useState, type ReactElement } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { conformanceOf } from "linen-ui";
import { type GradientType } from "../../core/color.js";
import { colorPickerDefinition } from "../../core/color-picker-definition.js";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import { ColorFields } from "../color-fields.js";
import { ColorPickerModule } from "../../../../modules/color-picker-module/react/color-picker-module.js";
import { GradientPickerModule } from "../../../../modules/color-picker-module/react/gradient-picker-module.js";

const style = document.createElement("style");
beforeEach(() => {
    style.textContent = `
        [role=slider][aria-label=Color] { width: 200px; height: 100px; }
    `;
    document.head.append(style);
});
afterEach(() => {
    style.remove();
    vi.unstubAllGlobals();
});
import {
    ColorPickerAlpha,
    ColorPickerArea,
    ColorPickerFields,
    ColorPickerFormat,
    ColorPickerHue,
    ColorPickerSwatches,
} from "../color-field-parts.js";
import {
    ColorPickerContent,
    ColorPicker,
    ColorPickerTrigger,
} from "../color-picker.js";
import {
    GradientPickerAdd,
    GradientPickerAngle,
    GradientPickerPreview,
    GradientPicker,
    GradientPickerStop,
    GradientPickerStops,
    GradientPickerType,
} from "../gradient-picker.js";
import { takesAltArrows } from "../../../../tests/takes-alt-arrows.js";

/** The square of a color. */
const area = page.getByRole("slider", { name: "Color" });
/** The field where a color is written. */
const field = page.getByRole("textbox", { name: "Color value" });

/** What the field says. */
function written(): string {
    return (field.element() as HTMLInputElement).value;
}

test("the button opens the fields, and the form gets what they choose", async () => {
    const onValueChange = vi.fn();
    const { host } = mount(
        <form>
            <ColorPickerModule
                aria-label="Brand"
                name="brand"
                swatches={["#059669"]}
                onValueChange={onValueChange}
            />
        </form>,
    );
    const form = host.querySelector("form") as HTMLFormElement;

    expect(new FormData(form).get("brand")).toBe("#000000");
    await userEvent.click(page.getByRole("combobox", { name: "Brand" }));
    await userEvent.click(page.getByRole("button", { name: "#059669" }));

    expect(onValueChange).toHaveBeenLastCalledWith("#059669");
    expect(new FormData(form).get("brand")).toBe("#059669");
    expect(written()).toBe("#059669");
    expect(conformanceOf(colorPickerDefinition).run({ root: host })).toEqual(
        [],
    );
});

test("a disabled ColorPicker does not open and is left out of its form", () => {
    const { host } = mount(
        <form>
            <ColorPickerModule name="brand" value="#059669" disabled />
        </form>,
    );

    expect(host.querySelector("button")?.disabled).toBe(true);
    expect(
        new FormData(host.querySelector("form") as HTMLFormElement).has("brand"),
    ).toBe(false);
});

test("the square takes a press, a drag and the arrows", async () => {
    const onValueChange = vi.fn();
    mount(<ColorFields value="#ff0000" onValueChange={onValueChange} />);
    const square = area.element() as HTMLElement;

    await userEvent.click(square, { position: { x: 50, y: 25 } });
    expect(onValueChange).toHaveBeenLastCalledWith("#bf8f8f");

    // A pointer that is only over it chooses nothing.
    onValueChange.mockClear();
    await userEvent.hover(square, { position: { x: 100, y: 50 } });
    expect(onValueChange).not.toHaveBeenCalled();
});

test("a drag on the square follows the pointer and stops at its edges", async () => {
    const onValueChange = vi.fn();
    const { host } = mount(
        <div style={{ padding: 40, width: 280, height: 180 }}>
            <ColorFields value="#ff0000" onValueChange={onValueChange} />
        </div>,
    );

    await userEvent.dragAndDrop(area, host.firstElementChild as HTMLElement, {
        sourcePosition: { x: 100, y: 50 },
        targetPosition: { x: 5, y: 5 },
    });

    // Left of the square and above it: no saturation, full brightness.
    expect(onValueChange).toHaveBeenLastCalledWith("#ffffff");
});

test("the arrows go ten percent with Shift, and keep the hue of grey", async () => {
    mount(<Held start="#808080" />);
    const square = area.element() as HTMLElement;

    await userEvent.fill(page.getByRole("slider", { name: "Hue" }), "120");
    square.focus();
    await userEvent.keyboard("{Shift>}{ArrowRight}{/Shift}");

    expect(square.getAttribute("aria-valuetext")).toBe("Saturation 10%, brightness 50%");
    expect(written()).toBe("#738073");
});

test("each arrow moves the square its own way", async () => {
    mount(<Held start="#804040" />);
    const square = area.element() as HTMLElement;
    square.focus();
    const says = (): string | null => square.getAttribute("aria-valuetext");

    expect(takesAltArrows()).toBe(false);
    await userEvent.keyboard("{ArrowRight}{ArrowUp}");
    expect(says()).toBe("Saturation 51%, brightness 51%");
    await userEvent.keyboard("{ArrowLeft}{ArrowDown}");
    expect(says()).toBe("Saturation 50%, brightness 50%");
    await userEvent.keyboard("a");
    expect(says()).toBe("Saturation 50%, brightness 50%");
});

/** ColorFields whose parent keeps the color. */
function Held({
    start,
    format,
    alpha,
}: {
    /** The color to start with. */
    readonly start: string;
    /** How the color is written. */
    readonly format?: "hex" | "rgb" | "hsl";
    /** Whether the alpha can be changed. */
    readonly alpha?: boolean;
}): ReactElement {
    const [value, setValue] = useState(start);

    return (
        <ColorFields
            value={value}
            onValueChange={setValue}
            format={format}
            alpha={alpha}
        />
    );
}

test("the arrows move on even where the written color rounds the step away", async () => {
    mount(<Held start="hsl(0 50% 10%)" format="hsl" />);
    const square = area.element() as HTMLElement;
    square.focus();
    const before = Number(square.getAttribute("aria-valuenow"));

    for (let press = 0; press < 10; press += 1) {
        await userEvent.keyboard("{ArrowRight}");
    }

    expect(Number(square.getAttribute("aria-valuenow"))).toBe(before + 10);
});

test("the lines of the hue and the alpha change the color, written as the format says", async () => {
    mount(<Held start="rgb(255 0 0)" format="rgb" alpha />);

    await userEvent.fill(page.getByRole("slider", { name: "Hue" }), "120");
    expect(written()).toBe("rgb(0 255 0)");
    await userEvent.fill(page.getByRole("slider", { name: "Alpha" }), "0.5");
    expect(written()).toBe("rgb(0 255 0 / 0.5)");
});

test("a color typed in any format is taken once it is one", async () => {
    const onValueChange = vi.fn();
    mount(<ColorFields value="nonsense" onValueChange={onValueChange} />);

    // Text that is no color is shown as black.
    expect(written()).toBe("#000000");
    await userEvent.fill(field, "rgb(1");
    expect(onValueChange).not.toHaveBeenCalled();
    expect(written()).toBe("rgb(1");
    await userEvent.fill(field, "rgb(255 0 0 / 0.5)");
    // Without `alpha` the color covers what is behind it.
    expect(onValueChange).toHaveBeenLastCalledWith("#ff0000");
    await userEvent.tab();
    expect(written()).toBe("#000000");
});

test("the pipette takes a color of the screen, and Escape takes none", async () => {
    let answer = Promise.resolve({ sRGBHex: "#00ff00" });
    vi.stubGlobal(
        "EyeDropper",
        class {
            readonly open = (): Promise<{ sRGBHex: string }> => answer;
        },
    );
    const onValueChange = vi.fn();
    mount(<ColorFields value="#000000" onValueChange={onValueChange} />);
    const pipette = page.getByRole("button", {
        name: "Take a color of the screen",
    });

    await userEvent.click(pipette);
    await expect.poll(() => onValueChange.mock.calls).toEqual([["#00ff00"]]);

    answer = Promise.reject(new DOMException("closed", "AbortError"));
    answer.catch(() => undefined);
    await userEvent.click(pipette);
    expect(onValueChange).toHaveBeenCalledTimes(1);
});

test("a server draws no pipette, since only a browser can tell that it has one", () => {
    const html = renderToString(
        <ColorFields value="#000000" onValueChange={() => undefined} />,
    );

    expect(html).not.toContain("Take a color of the screen");
});

/** The background a gradient writes. */
function gradient(type: GradientType["type"]): GradientType {
    return {
        type,
        angle: 45,
        stops: [
            { color: "#ff0000", position: 0 },
            { color: "#0000ff", position: 100 },
        ],
    };
}

test("a gradient gets colors, places, an angle and a kind, and keeps two colors", async () => {
    const onValueChange = vi.fn();
    mount(
        <GradientPicker label="Background" onValueChange={onValueChange}>
            <GradientPickerType />
            <GradientPickerAngle />
            <GradientPickerStops />
            <GradientPickerAdd />
        </GradientPicker>,
    );
    const remove = (at: number): Element =>
        page
            .getByRole("button", { name: `Remove color ${String(at)}` })
            .element();
    /** The gradient of the last change. */
    const last = (): GradientType =>
        onValueChange.mock.lastCall?.[0] as GradientType;

    expect(remove(1).matches("[disabled], [aria-disabled=true]")).toBe(true);
    await userEvent.click(page.getByRole("button", { name: "Add a color" }));
    expect(last().stops.at(-1)).toEqual({ color: "#ffffff", position: 100 });
    expect(last().stops).toHaveLength(3);
    await userEvent.fill(
        page.getByRole("slider", { name: "Place of color 2" }),
        "40",
    );
    expect(last().stops[1]).toEqual({ color: "#ffffff", position: 40 });
    await userEvent.fill(page.getByRole("slider", { name: "Angle" }), "180");
    expect(last().angle).toBe(180);
    await userEvent.click(remove(1) as HTMLElement);
    expect(last().stops).toEqual([
        { color: "#ffffff", position: 40 },
        { color: "#ffffff", position: 100 },
    ]);

    await userEvent.click(page.getByRole("combobox", { name: "Color 1" }));
    await userEvent.fill(field, "#ff0000");
    expect(last().stops[0]).toEqual({ color: "#ff0000", position: 40 });
    await userEvent.keyboard("{Escape}");

    await userEvent.click(page.getByRole("combobox", { name: "Kind" }));
    await userEvent.click(page.getByRole("option", { name: "Radial" }));
    expect(last().type).toBe("radial");
    expect(page.getByRole("slider", { name: "Angle" }).all()).toHaveLength(0);
});

test("the gradient of the parent is the one that is shown", () => {
    const { redraw } = mount(
        <GradientPickerModule label="Background" value={gradient("conic")} />,
    );

    expect(
        (
            page
                .getByRole("slider", { name: "Angle" })
                .element() as HTMLInputElement
        ).value,
    ).toBe("45");
    redraw(
        <GradientPickerModule label="Background" value={gradient("radial")} />,
    );
    expect(page.getByRole("slider", { name: "Angle" }).all()).toHaveLength(0);
});

test("the Parts composed by hand change a color, and take classes and Props", async () => {
    const onValueChange = vi.fn();
    const heard = vi.fn();
    mount(
        <ColorPicker
            aria-label="Ink"
            alpha
            swatches={["#059669"]}
            onValueChange={onValueChange}
        >
            <ColorPickerTrigger className="w-64" data-testid="trigger" />
            <ColorPickerContent>
                <ColorPickerFields className="w-72" data-testid="fields">
                    <ColorPickerArea
                        onKeyDown={heard}
                        onPointerDown={heard}
                        onPointerMove={heard}
                        className="h-24"
                    />
                    <ColorPickerHue onChange={heard} />
                    <ColorPickerAlpha data-testid="alpha" />
                    <ColorPickerFormat data-testid="format">
                        <span>css</span>
                    </ColorPickerFormat>
                    <ColorPickerSwatches>
                        <span>more</span>
                    </ColorPickerSwatches>
                </ColorPickerFields>
            </ColorPickerContent>
        </ColorPicker>,
    );
    const trigger = page.getByTestId("trigger");
    expect(trigger.element().className).toContain("w-64");

    await userEvent.click(trigger);
    expect(page.getByTestId("fields").element().className).toContain("w-72");
    await userEvent.click(area);
    await userEvent.keyboard("{ArrowRight}");
    await userEvent.fill(page.getByRole("slider", { name: "Hue" }), "120");
    expect(heard).toHaveBeenCalled();
    await expect.element(page.getByTestId("alpha")).toBeVisible();
    await userEvent.click(page.getByRole("button", { name: "#059669" }));
    expect(onValueChange).toHaveBeenLastCalledWith("#059669");
});

test("the gradient Parts composed by hand change it", async () => {
    const onValueChange = vi.fn();
    const onClick = vi.fn();
    mount(
        <GradientPicker
            label="Fill"
            className="w-72"
            onValueChange={onValueChange}
        >
            <GradientPickerPreview className="h-12" data-testid="preview" />
            <GradientPickerType />
            <GradientPickerAngle labelHidden />
            <GradientPickerStop index={1} data-testid="stop">
                <span>end</span>
            </GradientPickerStop>
            <GradientPickerAdd onClick={onClick}>One more</GradientPickerAdd>
        </GradientPicker>,
    );

    expect(
        page.getByRole("group", { name: "Fill" }).element().className,
    ).toContain("w-72");
    expect(page.getByTestId("preview").element().className).toContain("h-12");
    await userEvent.click(page.getByRole("button", { name: "One more" }));
    expect(onClick).toHaveBeenCalledOnce();
    expect(onValueChange.mock.lastCall?.[0].stops).toHaveLength(3);
});

test("a color or a gradient Part outside its root throws", () => {
    for (const [part, name] of [
        [<ColorPickerArea key="a" />, "ColorPickerArea"],
        [<GradientPickerPreview key="b" />, "GradientPickerPreview"],
    ] as const) {
        expect(() => renderToString(part)).toThrow(`${name} must be inside`);
    }
});

test("removing the last color of a gradient moves focus to the button before", async () => {
    mount(
        <GradientPicker
            label="Background"
            defaultValue={{
                type: "linear",
                angle: 90,
                stops: [
                    { color: "#ff0000", position: 0 },
                    { color: "#00ff00", position: 50 },
                    { color: "#0000ff", position: 100 },
                ],
            }}
        >
            <GradientPickerStops />
        </GradientPicker>,
    );
    const remove = (at: number) =>
        page.getByRole("button", { name: `Remove color ${String(at)}` });

    act(() => {
        (remove(3).element() as HTMLElement).click();
    });

    await expect.element(remove(2)).toHaveFocus();
    expect(remove(3).query()).toBeNull();
});

test("Enter in the field of the value does not send a form around it", async () => {
    const onSubmit = vi.fn((event: { preventDefault: () => void }) => {
        event.preventDefault();
    });
    const { host } = mount(
        <form onSubmit={onSubmit}>
            <ColorPicker label="Color">
                <ColorPickerFormat />
            </ColorPicker>
        </form>,
    );
    const field = host.querySelector("[data-slot=color-picker-value]") as HTMLElement;
    await userEvent.fill(field, "#ff0000");
    await userEvent.keyboard("{Enter}");
    expect(onSubmit).not.toHaveBeenCalled();
});

test("the labels of a GradientPicker reach the fields of each color", async () => {
    mount(
        <GradientPicker
            label="Fond"
            labels={{
                color: (number) => `Couleur ${String(number)}`,
                area: "Nuance",
                areaValue: (across, up) =>
                    `${String(across)} et ${String(up)} pour cent`,
                hue: "Teinte",
                alpha: "Transparence",
                value: "Valeur",
                pipette: "Pipette",
            }}
        >
            <GradientPickerStop index={0} />
        </GradientPicker>,
    );
    vi.stubGlobal("EyeDropper", class {});
    await userEvent.click(page.getByRole("combobox", { name: "Couleur 1" }));

    await expect
        .element(page.getByRole("slider", { name: "Nuance" }))
        .toHaveAttribute("aria-valuetext", "0 et 0 pour cent");
    for (const name of ["Teinte", "Transparence"]) {
        await expect
            .element(page.getByRole("slider", { name }))
            .toBeInTheDocument();
    }
    await expect
        .element(page.getByRole("textbox", { name: "Valeur" }))
        .toBeInTheDocument();
    await expect
        .element(page.getByRole("button", { name: "Pipette" }))
        .toBeInTheDocument();
});

test("a swatch with a label is named by it and chooses its color", async () => {
    const onValueChange = vi.fn();
    mount(
        <ColorFields
            value="#000000"
            onValueChange={onValueChange}
            swatches={[{ color: "#7c3aed", label: "Violet" }]}
        />,
    );

    await userEvent.click(page.getByRole("button", { name: "Violet" }));
    expect(onValueChange).toHaveBeenLastCalledWith("#7c3aed");
});

test("the lines of the hue and the alpha are 24 pixels apart", async () => {
    mount(<ColorFields value="#ff0000" onValueChange={() => {}} alpha />);
    await stylePage();
    /** Where the line with this name starts. */
    const top = (name: string): number =>
        page.getByRole("slider", { name }).element().getBoundingClientRect()
            .top;

    expect(top("Alpha") - top("Hue")).toBe(24);
});
