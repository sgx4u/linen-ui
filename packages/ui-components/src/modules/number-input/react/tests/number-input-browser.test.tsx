import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import {
    Field,
    FieldControl,
    FieldLabel,
} from "../../../../elements/field/react/field.js";
import { NumberInput } from "../number-input.js";

const field = page.getByRole("spinbutton", { name: "Columns" });
const value = (): string => (field.element() as HTMLInputElement).value;

test("the number is at the right of a right-to-left part only, and between two buttons in the middle", async () => {
    mount(
        <div dir="rtl">
            <NumberInput label="Columns" />
            <NumberInput label="Columns" controls="split" />
            <div dir="ltr">
                <NumberInput label="Columns" />
            </div>
        </div>,
    );
    await stylePage();

    expect(
        [...document.querySelectorAll("input")].map(
            (input) => getComputedStyle(input).textAlign,
        ),
    ).toEqual(["right", "center", "start"]);
});

test("the keys step it, and typed words are held to the limits", async () => {
    const onValueChange = vi.fn();
    const { host } = mount(
        <form
            onSubmit={(event) => {
                event.preventDefault();
            }}
        >
            <NumberInput
                label="Columns"
                name="columns"
                min={1}
                max={30}
                defaultValue={3}
                onValueChange={onValueChange}
            />
        </form>,
    );
    const sent = (): unknown =>
        new FormData(host.querySelector("form") as HTMLFormElement).get("columns");
    expect(sent()).toBe("3");

    await userEvent.click(field);
    await userEvent.keyboard("{ArrowUp}{ArrowUp}{ArrowDown}");
    expect(value()).toBe("4");
    await userEvent.keyboard("{PageUp}{Shift>}{ArrowUp}{/Shift}");
    expect(value()).toBe("24");
    await userEvent.keyboard("{PageDown}{Home}");
    expect(value()).toBe("1");
    await userEvent.keyboard("{End}");
    expect(value()).toBe("30");
    expect(field.element().getAttribute("aria-valuenow")).toBe("30");

    await userEvent.fill(field, "99");
    await userEvent.tab();
    expect(value()).toBe("30");
    await userEvent.fill(field, "2.6");
    await userEvent.keyboard("{Enter}");
    expect(value()).toBe("3");
    expect(sent()).toBe("3");
    await userEvent.fill(field, "abc");
    await userEvent.tab();
    expect(value()).toBe("3");
    await userEvent.fill(field, "");
    await userEvent.tab();
    expect(sent()).toBe("");
    expect(onValueChange).toHaveBeenLastCalledWith(null);
});

test("a fine step and an accounting amount survive an edit", async () => {
    const onValueChange = vi.fn();
    mount(
        <>
            <NumberInput label="Columns" step={0.0001} />
            <NumberInput
                label="Balance"
                step={0.01}
                defaultValue={-1234.5}
                format={{
                    style: "currency",
                    currency: "USD",
                    currencySign: "accounting",
                }}
                onValueChange={onValueChange}
            />
        </>,
    );
    await userEvent.fill(field, "1.2345");
    await userEvent.keyboard("{Enter}{ArrowUp}");
    expect(value()).toBe("1.2346");

    const balance = page.getByRole("spinbutton", { name: "Balance" });
    await userEvent.fill(balance, "($1,234.70)");
    await userEvent.tab();
    expect(onValueChange).toHaveBeenLastCalledWith(-1234.7);
    expect((balance.element() as HTMLInputElement).value).toBe("($1,234.70)");
});

test("Enter sends the form with the number just typed", async () => {
    const sent = vi.fn();
    mount(
        <form
            onSubmit={(event) => {
                event.preventDefault();
                sent(new FormData(event.currentTarget).get("columns"));
            }}
        >
            <NumberInput label="Columns" name="columns" />
        </form>,
    );
    await userEvent.type(field, "12{Enter}");
    expect(sent).toHaveBeenLastCalledWith("12");
});

test("a button steps once, repeats while held and stops at the limit", async () => {
    mount(
        <NumberInput
            label="Columns"
            max={30}
            defaultValue={0}
            controls="split"
        />,
    );
    const up = page.getByRole("button", { name: "Increase" });

    await userEvent.click(up);
    expect(value()).toBe("1");
    const target = up.element() as HTMLElement;
    target.dispatchEvent(
        new PointerEvent("pointerdown", { bubbles: true, button: 0 }),
    );
    await expect.poll(value, { timeout: 3000 }).toBe("8");
    target.dispatchEvent(new PointerEvent("pointerleave"));
    const stopped = value();
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(value()).toBe(stopped);

    target.dispatchEvent(
        new PointerEvent("pointerdown", { bubbles: true, button: 0 }),
    );
    await expect.poll(value, { timeout: 5000 }).toBe("30");
    target.dispatchEvent(new PointerEvent("pointerup"));
    expect(target.getAttribute("aria-disabled")).toBe("true");
    expect(target.tabIndex).toBe(-1);
    // A press with no pointer, as of a screen reader.
    const down = page
        .getByRole("button", { name: "Decrease" })
        .element() as HTMLElement;
    down.click();
    await expect.poll(value).toBe("29");
});

test("a controlled one follows its value and writes its format", async () => {
    const onValueChange = vi.fn();
    const format = { style: "percent" } as const;
    const { redraw } = mount(
        <NumberInput
            label="Columns"
            value={0.5}
            format={format}
            onValueChange={onValueChange}
        />,
    );
    expect(value()).toBe("50%");
    await userEvent.click(field);
    await userEvent.keyboard("{ArrowUp}");
    expect(onValueChange).toHaveBeenLastCalledWith(0.51);
    expect(value()).toBe("50%");
    redraw(
        <NumberInput label="Columns" value={0.2} format={format} readOnly />,
    );
    await userEvent.keyboard("{ArrowUp}");
    expect(value()).toBe("20%");
});

test("a Field around it names and describes the field", () => {
    mount(
        <Field>
            <FieldLabel>Columns</FieldLabel>
            <FieldControl>
                <NumberInput aria-describedby="more" controls="none" />
            </FieldControl>
        </Field>,
    );
    expect(field.element().getAttribute("aria-describedby")).toContain("more");
    expect(document.querySelector("button")).toBeNull();
});

test("a reset of the form takes back the number and what is typed", async () => {
    const { host } = mount(
        <form>
            <NumberInput label="Columns" name="columns" defaultValue={3} />
            <button type="reset">Reset</button>
        </form>,
    );
    const reset = page.getByRole("button", { name: "Reset" });
    await userEvent.fill(field, "8");
    await userEvent.click(reset);
    await expect.poll(value).toBe("3");
    expect(
        new FormData(host.querySelector("form") as HTMLFormElement).get("columns"),
    ).toBe("3");
    // The number is still 3 here, and only the words differ.
    await userEvent.fill(field, "x");
    host.querySelector("form")?.reset();
    await expect.poll(value).toBe("3");
});

/** Gives a button of the field by its name. */
const buttonNamed = (name: string): HTMLElement =>
    page.getByRole("button", { name }).element() as HTMLElement;

/** Puts a button of the mouse or a finger down on an element. */
const putDown = (on: HTMLElement, button = 0): void => {
    on.dispatchEvent(
        new PointerEvent("pointerdown", { bubbles: true, button }),
    );
};

test("a button steps for its own way, and for the main mouse button only", async () => {
    mount(<NumberInput label="Columns" defaultValue={5} />);
    const down = buttonNamed("Decrease");

    putDown(down, 2);
    expect(value()).toBe("5");
    putDown(down);
    down.dispatchEvent(new PointerEvent("pointerup"));
    await expect.poll(value).toBe("4");
    // A press with no pointer, as of a screen reader.
    buttonNamed("Increase").click();
    await expect.poll(value).toBe("5");

    // A held finger opens no menu.
    const menu = new MouseEvent("contextmenu", {
        bubbles: true,
        cancelable: true,
    });
    down.dispatchEvent(menu);
    expect(menu.defaultPrevented).toBe(true);
});

test("a finger that holds a button is let go of, so it can slide off", () => {
    mount(<NumberInput label="Columns" />);
    const up = buttonNamed("Increase");
    vi.spyOn(up, "hasPointerCapture").mockReturnValue(true);
    const release = vi
        .spyOn(up, "releasePointerCapture")
        .mockImplementation(() => {});

    putDown(up);
    up.dispatchEvent(new PointerEvent("pointerup"));

    expect(release).toHaveBeenCalledOnce();
});

test("a held button stops stepping once the field is read only", async () => {
    const onValueChange = vi.fn();
    /** A field that is read only or not. */
    const view = (readOnly: boolean) => (
        <NumberInput
            label="Columns"
            readOnly={readOnly}
            onValueChange={onValueChange}
        />
    );
    const { redraw } = mount(view(false));
    const up = buttonNamed("Increase");

    putDown(up);
    redraw(view(true));
    const calls = onValueChange.mock.calls.length;
    // Longer than the wait before the first repeat.
    await new Promise((resolve) => setTimeout(resolve, 600));
    up.dispatchEvent(new PointerEvent("pointerup"));

    expect(onValueChange).toHaveBeenCalledTimes(calls);
});

test("with nothing typed, and with a chord of keys, the number stays", async () => {
    const onValueChange = vi.fn();
    mount(
        <NumberInput
            label="Columns"
            defaultValue={3}
            onValueChange={onValueChange}
        />,
    );
    await userEvent.click(field);
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard("{Alt>}{ArrowUp}{/Alt}{Control>}{ArrowUp}{/Control}{Meta>}{ArrowUp}{/Meta}");
    await userEvent.tab();

    expect(value()).toBe("3");
    expect(onValueChange).not.toHaveBeenCalled();
});

test("a hidden label still names the field", () => {
    const { host } = mount(<NumberInput label="Columns" labelHidden />);

    expect(field.element().getAttribute("aria-label")).toBe("Columns");
    expect(host.querySelector("label")).toBeNull();
});

test.each([
    ["numeric", {}],
    ["decimal", { step: 0.1 }],
    ["text", { min: -5 }],
    ["tel", { inputMode: "tel" }],
] as const)("a phone shows the %s keys for %j", (keys, props) => {
    mount(<NumberInput label="Columns" {...props} />);

    expect(field.element().getAttribute("inputmode")).toBe(keys);
});

test("a button steps nothing in a disabled fieldset, also when held as it is disabled", async () => {
    const onValueChange = vi.fn();
    /** A field in a fieldset that is disabled or not. */
    const view = (disabled: boolean) => (
        <fieldset disabled={disabled}>
            <NumberInput label="Columns" onValueChange={onValueChange} />
        </fieldset>
    );
    const { redraw } = mount(view(true));
    const up = buttonNamed("Increase");

    putDown(up);
    up.dispatchEvent(new PointerEvent("pointerup"));
    expect(onValueChange).not.toHaveBeenCalled();

    redraw(view(false));
    putDown(up);
    redraw(view(true));
    // Longer than the wait before the first repeat.
    await new Promise((resolve) => setTimeout(resolve, 600));
    window.dispatchEvent(new PointerEvent("pointerup"));
    expect(onValueChange).toHaveBeenCalledTimes(1);
});

test("a large step of yours is what Page Up and Shift with an arrow add", async () => {
    mount(<NumberInput label="Columns" defaultValue={0} largeStep={4} />);
    await userEvent.click(field);
    await userEvent.keyboard("{PageUp}{Shift>}{ArrowUp}{/Shift}{ArrowDown}");

    expect(value()).toBe("7");
});
