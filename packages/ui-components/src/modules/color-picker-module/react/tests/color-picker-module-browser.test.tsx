import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { FieldModule } from "../../../field-module/react/field-module.js";
import { ColorPickerModule } from "../color-picker-module.js";
import { GradientPickerModule } from "../gradient-picker-module.js";

test("the Props of the Parts reach the button, the layer and the fields", async () => {
    mount(
        <ColorPickerModule
            aria-label="Brand"
            triggerProps={{ className: "own-button" }}
            contentProps={{ className: "own-layer" }}
            fieldsProps={{ className: "own-fields" }}
        />,
    );
    const button = page.getByRole("combobox", { name: "Brand" });
    expect(button.element().classList).toContain("own-button");
    await userEvent.click(button);

    await expect.element(page.getByRole("dialog")).toHaveClass("own-layer");
    expect(document.querySelector(".own-fields")).not.toBeNull();
});

test("a GradientPickerModule passes the Props of its Parts on", async () => {
    const onAdd = vi.fn();
    const onRemove = vi.fn();
    const { host } = mount(
        <GradientPickerModule
            label="Background"
            className="of-root"
            formatMenu
            labels={{
                add: "One more",
                position: (number) => `Stop ${String(number)}`,
            }}
            barProps={{ className: "own-bar" }}
            typeProps={{ label: "Shape", className: "own-type" }}
            angleProps={{ step: 15 }}
            addProps={{ className: "own-add", onClick: onAdd }}
            removeProps={{ className: "own-remove", onClick: onRemove }}
        />,
    );

    expect(
        page.getByRole("group", { name: "Background" }).element().classList,
    ).toContain("of-root");
    for (const name of ["own-bar", "own-type", "own-add", "own-remove"]) {
        expect(host.querySelector(`.${name}`), name).not.toBeNull();
    }
    expect(
        page.getByRole("slider", { name: "Angle" }).element(),
    ).toHaveProperty("step", "15");
    await expect
        .element(page.getByRole("combobox", { name: "Shape" }))
        .toBeVisible();
    await expect
        .element(page.getByRole("combobox", { name: "Format" }))
        .toBeVisible();

    await userEvent.click(page.getByRole("button", { name: "One more" }));
    expect(onAdd).toHaveBeenCalledOnce();
    await expect
        .element(page.getByRole("slider", { name: "Stop 3" }))
        .toBeInTheDocument();
    await userEvent.click(page.getByRole("button", { name: "Remove color 3" }));
    expect(onRemove).toHaveBeenCalledOnce();
});

test("a GradientPickerModule gives the gradient as an object, and keeps the angle of a radial one", async () => {
    const onValueChange = vi.fn();
    const stops = [
        { color: "#ff0000", position: 0 },
        { color: "#0000ff", position: 100 },
    ];
    mount(
        <GradientPickerModule
            label="Background"
            defaultValue={{ type: "radial", angle: 45, stops }}
            onValueChange={onValueChange}
        />,
    );
    const red = page.getByRole("textbox", { name: "Color value" });
    await userEvent.fill(red, "#00ff00");
    const green = [{ color: "#00ff00", position: 0 }, stops[1]];
    expect(onValueChange).toHaveBeenLastCalledWith({
        type: "radial",
        angle: 45,
        stops: green,
    });

    await userEvent.click(page.getByRole("combobox", { name: "Kind" }));
    await userEvent.click(page.getByRole("option", { name: "Linear" }));
    expect(onValueChange).toHaveBeenLastCalledWith({
        type: "linear",
        angle: 45,
        stops: green,
    });
    await userEvent.fill(page.getByRole("slider", { name: "Angle" }), "180");
    expect(onValueChange).toHaveBeenLastCalledWith({
        type: "linear",
        angle: 180,
        stops: green,
    });
});

test("the labels of a GradientPickerModule reach every field in it", async () => {
    vi.stubGlobal("EyeDropper", class {});
    const { host } = mount(
        <GradientPickerModule
            label="Fond"
            formatMenu
            labels={{
                type: "Genre",
                angle: "Angle du fond",
                position: (number) => `Place ${String(number)}`,
                add: "Ajouter",
                remove: (number) => `Retirer ${String(number)}`,
                bar: "Couleurs",
                fields: "Forme",
                area: "Nuance",
                areaValue: (across, up) => `${String(across)} et ${String(up)}`,
                hue: "Teinte",
                alpha: "Transparence",
                value: "Valeur",
                pipette: "Pipette",
                format: "Notation",
            }}
        />,
    );
    vi.unstubAllGlobals();

    expect(
        [...host.querySelectorAll("[aria-label]")].map((element) =>
            element.getAttribute("aria-label"),
        ),
    ).toEqual([
        "Fond",
        "Couleurs",
        "Place 1",
        "Place 2",
        "Nuance",
        "Teinte",
        "Transparence",
        "Valeur",
        "Pipette",
        "Notation",
        "Forme",
        "Angle du fond",
        "Genre",
        "Ajouter",
        "Retirer 1",
    ]);
    await expect
        .element(page.getByRole("slider", { name: "Nuance" }))
        .toHaveAttribute("aria-valuetext", "0 et 0");
});

test("a Field tells the button that a color is required", () => {
    mount(
        <FieldModule label="Brand" required>
            <ColorPickerModule />
        </FieldModule>,
    );

    expect(
        page
            .getByRole("combobox", { name: /Brand/ })
            .element()
            .getAttribute("aria-required"),
    ).toBe("true");
});

test("a Field with an error puts no attribute on a gradient that a group does not have", () => {
    mount(
        <FieldModule label="Background" error="Choose another one." required>
            <GradientPickerModule label="Background" />
        </FieldModule>,
    );
    const group = page.getByRole("group", { name: "Background" }).element();

    expect(group.hasAttribute("state")).toBe(false);
    expect(group.hasAttribute("aria-required")).toBe(false);
    expect(group.getAttribute("data-status")).toBe("danger");
});

test("the chosen color stays the same one when a radial gradient becomes another kind", async () => {
    mount(
        <GradientPickerModule
            label="Background"
            defaultValue={{
                type: "radial",
                angle: 45,
                stops: [
                    { color: "#ff0000", position: 0 },
                    { color: "#0000ff", position: 50 },
                ],
            }}
        />,
    );
    const value = page.getByRole("textbox", { name: "Color value" });
    page.getByRole("slider", { name: "Place of color 1" }).element().focus();
    // Past the other color.
    await userEvent.keyboard("{End}");
    await expect.element(value).toHaveValue("#ff0000");
    await userEvent.click(page.getByRole("combobox", { name: "Kind" }));
    await userEvent.click(page.getByRole("option", { name: "Linear" }));

    await expect.element(value).toHaveValue("#ff0000");
});
