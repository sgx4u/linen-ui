import { act } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { conformanceOf } from "linen-ui";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import { compareSliderDefinition } from "../../core/compare-slider-definition.js";
import { FieldModule } from "../../../../modules/field-module/react/field-module.js";
import {
    CompareSlider,
    type CompareSliderPropsType,
} from "../compare-slider.js";

/** Mounts one of 200 by 100 pixels in a form. */
function drawn(props: Partial<CompareSliderPropsType> = {}) {
    const { host, redraw } = mount(
        <form>
            <CompareSlider
                label="Theme"
                name="share"
                before={<div style={{ height: 100 }}>old</div>}
                after={<div style={{ height: 100 }}>new</div>}
                beforeLabel="Before"
                afterLabel="After"
                // The tests have no CSS of the classes.
                style={{ display: "grid", width: 200, height: 100 }}
                {...props}
            />
        </form>,
    );
    const box = host.querySelector("[data-slot=compare-slider]") as HTMLElement;

    return {
        host,
        redraw,
        box,
        input: page
            .getByRole("slider", { name: "Theme" })
            .element() as HTMLInputElement,
        share: () => box.style.getPropertyValue("--value"),
        form: host.querySelector("form") as HTMLFormElement,
    };
}

/** Sends a pointer event at a place in the box. */
function pointer(
    box: HTMLElement,
    type: string,
    x: number,
    y = 10,
    more: PointerEventInit = {},
) {
    const { left, top } = box.getBoundingClientRect();
    act(() => {
        box.dispatchEvent(
            new PointerEvent(type, {
                bubbles: true,
                button: 0,
                pointerId: 1,
                pointerType: "mouse",
                clientX: left + x,
                clientY: top + y,
                ...more,
            }),
        );
    });
}

test("the keys move the divider and the form gets the number", async () => {
    const onValueChange = vi.fn();
    const { host, input, share, form } = drawn({ onValueChange });

    expect(share()).toBe("50%");
    input.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(onValueChange).toHaveBeenLastCalledWith(51);
    await userEvent.keyboard("{End}");
    expect(share()).toBe("100%");
    await userEvent.keyboard("{Home}{PageUp}");

    expect(input.getAttribute("aria-valuetext")).toBe("10%");
    expect(new FormData(form).get("share")).toBe("10");
    expect(conformanceOf(compareSliderDefinition).run({ root: host })).toEqual(
        [],
    );
});

test("a press and a drag bring the divider along, but a finger only as it drags", () => {
    const { box, share, input } = drawn();
    // A capture needs a pointer that is down, which a made event has not.
    let captured = false;
    box.setPointerCapture = () => {
        captured = true;
    };
    box.hasPointerCapture = () => captured;

    pointer(box, "pointermove", 10);
    expect(share()).toBe("50%");
    pointer(box, "pointerdown", 40);
    expect(share()).toBe("20%");
    expect(document.activeElement).toBe(input);
    pointer(box, "pointermove", 500);
    expect(share()).toBe("100%");
    pointer(box, "pointerup", -10);
    expect(share()).toBe("0%");

    pointer(box, "pointerdown", 100, 10, { pointerType: "touch" });
    expect(share()).toBe("0%");
    pointer(box, "pointerup", 100, 10, { pointerType: "touch" });
    expect(share()).toBe("50%");
});

test("a vertical one follows the arrows and the pointer downwards", async () => {
    const { box, share, input } = drawn({ orientation: "vertical" });
    box.setPointerCapture = () => {};

    input.focus();
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    expect(share()).toBe("52%");
    await userEvent.keyboard("{ArrowUp}");
    expect(share()).toBe("51%");
    pointer(box, "pointerdown", 10, 25);
    expect(share()).toBe("25%");
});

test("from right to left the start is on the right", () => {
    const { box, share } = drawn({ dir: "rtl" });
    box.setPointerCapture = () => {};

    pointer(box, "pointerdown", 40);
    expect(share()).toBe("80%");
});

test("the parent can hold the value", () => {
    const { box, share } = drawn({ value: 30 });
    box.setPointerCapture = () => {};

    pointer(box, "pointerdown", 100);
    expect(share()).toBe("30%");
});

test("a disabled one does not move", () => {
    const { box, share, input, form } = drawn({
        defaultValue: 30,
        disabled: true,
    });
    box.setPointerCapture = () => {};

    pointer(box, "pointerdown", 100);
    expect(share()).toBe("30%");
    expect(input.disabled).toBe(true);
    expect(new FormData(form).has("share")).toBe(false);
});

test("a press of the right button does not move it", () => {
    const { box, share } = drawn();

    pointer(box, "pointerdown", 40, 10, { button: 2 });
    expect(share()).toBe("50%");
});

test("one in a disabled fieldset does not move", () => {
    const { host } = mount(
        <fieldset disabled>
            <CompareSlider
                label="Theme"
                before="a"
                after="b"
                style={{ width: 200 }}
            />
        </fieldset>,
    );
    const box = host.querySelector("[data-slot=compare-slider]") as HTMLElement;
    box.setPointerCapture = () => {};

    pointer(box, "pointerdown", 40);
    expect(box.style.getPropertyValue("--value")).toBe("50%");
});

test.each([
    { disabled: false, opacity: "1", isShown: true },
    { disabled: true, opacity: "0.5", isShown: false },
])(
    "with a disabled button in a side and disabled $disabled the divider shows: $isShown",
    async ({ disabled, opacity, isShown }) => {
        const { host, box } = drawn({
            disabled,
            before: (
                <button type="button" disabled>
                    Old
                </button>
            ),
        });
        await stylePage();
        const handle = host.querySelector("[data-slot=compare-slider-handle]") as HTMLElement;

        expect(getComputedStyle(box).opacity).toBe(opacity);
        expect(getComputedStyle(handle).display !== "none").toBe(isShown);
    },
);

test("it renders on the server and hydrates without errors", () => {
    const slider = (
        <CompareSlider label="Theme" before="a" after="b" defaultValue={25} />
    );
    const host = document.createElement("div");
    host.innerHTML = renderToString(slider);
    document.body.append(host);
    const onRecoverableError = vi.fn();
    act(() => {
        const root = hydrateRoot(host, slider, { onRecoverableError });
        queueMicrotask(() => {
            root.unmount();
            host.remove();
        });
    });

    expect(onRecoverableError).not.toHaveBeenCalled();
});

test("the page keys move the divider of a vertical one their own way", async () => {
    const { host } = mount(
        <CompareSlider
            label="Photo"
            orientation="vertical"
            before="1"
            after="2"
        />,
    );
    const input = host.querySelector("input") as HTMLInputElement;
    input.focus();

    await userEvent.keyboard("{PageDown}");
    expect(input.value).toBe("60");
    await userEvent.keyboard("{PageUp}{PageUp}");
    expect(input.value).toBe("40");
});

test("a pointer that was never pressed on it moves nothing as it lifts", () => {
    const { box, share } = drawn();

    pointer(box, "pointerup", 10);

    expect(share()).toBe("50%");
});

test("the id and the words of a Field reach the slider, not the box", () => {
    const { host } = mount(
        <FieldModule label="Split" hint="Drag the divider.">
            <CompareSlider label="Theme" before="1" after="2" />
        </FieldModule>,
    );
    const input = page.getByRole("slider", { name: "Theme" }).element();

    expect(input.id).toBe(host.querySelector("label")?.htmlFor);
    expect(
        document.getElementById(input.getAttribute("aria-describedby") ?? "")
            ?.textContent,
    ).toBe("Drag the divider.");
});

test("another element on the page can name the slider", () => {
    mount(
        <>
            <h3 id="heading">Before and after</h3>
            <CompareSlider
                label="Theme"
                aria-labelledby="heading"
                before="1"
                after="2"
            />
        </>,
    );

    expect(
        page.getByRole("slider", { name: "Before and after" }).all(),
    ).toHaveLength(1);
});

test("a required Field puts no attribute on the box that it does not have", () => {
    const { host } = mount(
        <FieldModule label="Split" required>
            <CompareSlider label="Theme" before="1" after="2" />
        </FieldModule>,
    );

    expect(
        host
            .querySelector("[data-slot=compare-slider]")
            ?.hasAttribute("aria-required"),
    ).toBe(false);
});

test("the error of a Field reaches the slider, not the box", () => {
    const view = (error?: string) => (
        <FieldModule label="Split" error={error}>
            <CompareSlider label="Theme" before="1" after="2" />
        </FieldModule>
    );
    const { host, redraw } = mount(view("Move the divider."));
    const box = host.querySelector("[data-slot=compare-slider]");
    const input = host.querySelector("input");

    expect(input?.getAttribute("aria-invalid")).toBe("true");
    expect(box?.getAttribute("data-status")).toBe("danger");
    expect(box?.hasAttribute("state")).toBe(false);

    redraw(view());
    expect(input?.hasAttribute("aria-invalid")).toBe(false);
    expect(box?.getAttribute("data-status")).toBe("none");
});
