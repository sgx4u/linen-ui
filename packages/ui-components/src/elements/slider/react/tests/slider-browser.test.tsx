import { act } from "react";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { conformanceOf } from "linen-ui";
import { sliderDefinition } from "../../core/slider-definition.js";
import { mount } from "../../../../tests/mount.js";
import { FieldModule } from "../../../../modules/field-module/react/field-module.js";
import { Slider } from "../slider.js";

const slider = (name: string): HTMLInputElement =>
    page.getByRole("slider", { name }).element() as HTMLInputElement;
const filled = (host: HTMLElement): string[] => {
    const track = host.querySelector("span:has(~ input)") as HTMLElement;

    return ["--from", "--to"].map((name) => track.style.getPropertyValue(name));
};

test("the keys move the thumb, the form gets the number and each let go commits it", async () => {
    const onValueChange = vi.fn();
    const onValueCommit = vi.fn();
    const { host } = mount(
        <form>
            <Slider
                label="Volume"
                name="volume"
                valueText={(value) => `${String(value)} percent`}
                onValueChange={onValueChange}
                onValueCommit={onValueCommit}
            />
        </form>,
    );
    const thumb = slider("Volume");

    expect(thumb.value).toBe("0");
    expect(filled(host)[0]).toBe("0%");
    thumb.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(onValueChange).toHaveBeenLastCalledWith(1);
    expect(onValueCommit).toHaveBeenLastCalledWith(1);
    await userEvent.keyboard("{End}");
    expect(onValueCommit).toHaveBeenLastCalledWith(100);
    await userEvent.keyboard("{PageDown}");
    expect(onValueCommit).toHaveBeenLastCalledWith(90);
    await userEvent.keyboard("{Home}");
    expect(onValueCommit).toHaveBeenLastCalledWith(0);
    await userEvent.keyboard("{PageUp}");

    expect(thumb.getAttribute("aria-valuetext")).toBe("10 percent");
    expect(thumb.getAttribute("aria-orientation")).toBe("horizontal");
    expect(
        new FormData(host.querySelector("form") as HTMLFormElement).get("volume"),
    ).toBe("10");
    expect(conformanceOf(sliderDefinition).run({ root: host })).toEqual([]);
});

test("a thumb of a range stops at the other one, and both values are sent", async () => {
    const onValueChange = vi.fn();
    const onValueCommit = vi.fn();
    const { host } = mount(
        <form>
            <Slider
                label="Price"
                name="price"
                defaultValue={[20, 80]}
                step={5}
                onValueChange={onValueChange}
                onValueCommit={onValueCommit}
            />
        </form>,
    );
    const low = slider("Price, minimum");
    const high = slider("Price, maximum");
    const form = host.querySelector("form") as HTMLFormElement;

    low.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(onValueCommit).toHaveBeenLastCalledWith([25, 80]);
    await userEvent.keyboard("{End}");
    expect(onValueChange).toHaveBeenLastCalledWith([80, 80]);
    expect(low.value).toBe("80");
    expect(low.style.zIndex).toBe("");

    high.focus();
    await userEvent.keyboard("{Home}");
    expect(high.value).toBe("80");
    await userEvent.keyboard("{End}");
    expect(new FormData(form).getAll("price")).toEqual(["80", "100"]);

    // At the largest value the lower thumb is on top, or neither could move.
    low.focus();
    await userEvent.keyboard("{End}");
    expect(new FormData(form).getAll("price")).toEqual(["100", "100"]);
    expect(low.style.zIndex).toBe("1");
    expect(filled(host)).toEqual([
        "calc(12px + (100% - 24px) * 1)",
        "calc(12px + (100% - 24px) * 1)",
    ]);
});

test("the parent can hold the value, and a disabled or empty line shows it", async () => {
    const onValueChange = vi.fn();
    const { host, redraw } = mount(
        <Slider
            label="Level"
            value={5}
            min={0}
            max={10}
            orientation="vertical"
            onValueChange={onValueChange}
        />,
    );

    slider("Level").focus();
    await userEvent.keyboard("{ArrowUp}");
    expect(onValueChange).toHaveBeenLastCalledWith(6);
    expect(slider("Level").value).toBe("5");
    expect(slider("Level").getAttribute("aria-orientation")).toBe("vertical");
    expect(filled(host)[1]).toBe("calc(12px + (100% - 24px) * 0.5)");

    redraw(<Slider label="Level" min={3} max={3} disabled />);
    expect(slider("Level").matches(":disabled")).toBe(true);
    expect(filled(host)[1]).toBe("calc(12px + (100% - 24px) * 0)");
});

test("showValue draws each value over its thumb, for the eye alone", async () => {
    const { host, redraw } = mount(
        <Slider
            label="Price"
            defaultValue={[20, 80]}
            showValue
            valueText={(value) => `${String(value)} euros`}
        />,
    );
    const values = (): readonly HTMLElement[] => [
        ...host.querySelectorAll<HTMLElement>("[data-slot=slider-value]"),
    ];

    expect(values().map((value) => value.textContent)).toEqual([
        "20 euros",
        "80 euros",
    ]);
    expect(values()[0]?.ariaHidden).toBe("true");
    expect(values()[1]?.style.getPropertyValue("--place")).toBe(
        filled(host)[1],
    );

    redraw(<Slider key="one" label="Volume" showValue effects={["tilt"]} />);
    const [value] = values();
    expect(value?.textContent).toBe("0");
    value!.style.position = "absolute";
    value!.style.left = "0";
    await expect
        .poll(() => {
            document.dispatchEvent(new Event("input"));
            value!.style.left = value!.style.left === "0px" ? "90px" : "0px";

            return value!.style.rotate;
        })
        .not.toBe("");
});

/**
 * Presses twice and double clicks a thumb, at the place a share of its line.
 * `on` is `false` for two presses on the line, far from the thumb.
 */
function doubleClick(input: HTMLInputElement, share: number, on = true): void {
    const box = input.getBoundingClientRect();
    const vertical = input.ariaOrientation === "vertical";
    const along = (length: number): number =>
        12 + (length - 24) * share + (on ? 0 : 60);
    const at = {
        bubbles: true,
        clientX: vertical
            ? box.left + box.width / 2
            : box.left + along(box.width),
        clientY: vertical
            ? box.top + along(box.height)
            : box.top + box.height / 2,
    };

    act(() => {
        input.dispatchEvent(new PointerEvent("pointerdown", at));
        input.dispatchEvent(new PointerEvent("pointerdown", at));
        input.dispatchEvent(new MouseEvent("dblclick", at));
    });
}

test.each([
    ["horizontal", "ltr", 0.5],
    ["horizontal", "rtl", 0.5],
    ["vertical", "ltr", 0.5],
] as const)(
    "a double click on the thumb of a %s line, %s, takes it back",
    async (orientation, direction, share) => {
        const onValueChange = vi.fn();
        const onValueCommit = vi.fn();
        mount(
            <div dir={direction}>
                <Slider
                    label="Volume"
                    defaultValue={25}
                    orientation={orientation}
                    resetOnDoubleClick
                    onValueChange={onValueChange}
                    onValueCommit={onValueCommit}
                />
            </div>,
        );
        const thumb = slider("Volume");
        thumb.style.width = orientation === "vertical" ? "24px" : "224px";
        thumb.style.height = orientation === "vertical" ? "224px" : "24px";
        thumb.focus();
        await userEvent.keyboard("{End}{PageDown}{PageDown}{PageDown}");
        await userEvent.keyboard("{PageDown}{PageDown}");
        expect(thumb.value).toBe("50");
        onValueCommit.mockClear();

        // A press on the line is not one on the thumb.
        doubleClick(thumb, share, false);
        expect(thumb.value).toBe("50");
        doubleClick(thumb, share);

        expect(thumb.value).toBe("25");
        expect(onValueChange).toHaveBeenLastCalledWith(25);
        expect(onValueCommit).toHaveBeenCalledExactlyOnceWith(25);
    },
);

test("a thumb of a range goes back no further than the other one", () => {
    const onValueChange = vi.fn();
    const { redraw } = mount(
        <Slider
            label="Price"
            value={[50, 50]}
            defaultValue={[80, 20]}
            resetOnDoubleClick
            onValueChange={onValueChange}
        />,
    );
    const thumbs = (): readonly HTMLInputElement[] => [
        slider("Price, minimum"),
        slider("Price, maximum"),
    ];
    for (const thumb of thumbs()) thumb.style.width = "224px";

    doubleClick(thumbs()[0]!, 0.5);
    doubleClick(thumbs()[1]!, 0.5);
    // Neither thumb goes past the other one.
    expect(onValueChange.mock.calls).toEqual([[[50, 50]], [[50, 50]]]);

    redraw(
        <Slider
            label="Price"
            value={[50, 50]}
            defaultValue={[30, 70]}
            resetOnDoubleClick
            onValueChange={onValueChange}
        />,
    );
    doubleClick(thumbs()[0]!, 0.5);
    expect(onValueChange).toHaveBeenLastCalledWith([30, 50]);
    doubleClick(thumbs()[1]!, 0.5);
    expect(onValueChange).toHaveBeenLastCalledWith([50, 70]);
});

test("a double click does nothing when off, or with no value to go back to", () => {
    const onValueChange = vi.fn();
    const { redraw } = mount(
        <Slider
            label="Level"
            value={0}
            max={0}
            defaultValue={0}
            onValueChange={onValueChange}
        />,
    );
    slider("Level").style.width = "224px";
    doubleClick(slider("Level"), 0);

    redraw(
        <Slider
            label="Level"
            value={0}
            max={0}
            resetOnDoubleClick
            onValueChange={onValueChange}
        />,
    );
    doubleClick(slider("Level"), 0);
    expect(onValueChange).not.toHaveBeenCalled();

    // A line with one value has its thumb at the start.
    redraw(
        <Slider
            label="Level"
            value={0}
            max={0}
            defaultValue={5}
            resetOnDoubleClick
            onValueChange={onValueChange}
        />,
    );
    doubleClick(slider("Level"), 0);
    expect(onValueChange).toHaveBeenLastCalledWith(5);
});

test("the state is on the page for a style of your own", () => {
    const { host, redraw } = mount(<Slider label="Level" />);
    const status = (): string | null | undefined =>
        host.querySelector("[data-slot=slider]")?.getAttribute("data-status");

    expect(status()).toBe("none");
    redraw(<Slider label="Level" state="warn" />);
    expect(status()).toBe("warn");
});

test("autoFocus goes to the first thumb", () => {
    mount(<Slider label="Price" autoFocus defaultValue={[20, 80]} />);

    expect(document.activeElement).toBe(slider("Price, minimum"));
});

test("the lower thumb is on top at the last step, also when that is less than the largest value", () => {
    const { redraw } = mount(
        <Slider label="Price" value={[90, 90]} step={30} />,
    );
    const low = (): string => slider("Price, minimum").style.zIndex;

    expect(low()).toBe("1");
    redraw(<Slider label="Price" value={[60, 60]} step={30} />);
    expect(low()).toBe("");
    redraw(<Slider label="Price" value={[1.1, 1.1]} max={1.2} step={0.1} />);
    expect(low()).toBe("");
});

test("a required Field puts no attribute on the box that it does not have", () => {
    const { host } = mount(
        <FieldModule label="Volume" required>
            <Slider label="Volume" labelHidden />
        </FieldModule>,
    );

    expect(
        host.querySelector("[data-slot=slider]")?.hasAttribute("aria-required"),
    ).toBe(false);
});
