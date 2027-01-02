import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { conformanceOf } from "linen-ui";
import { inputOtpDefinition } from "../../core/input-otp-definition.js";
import { mount } from "../../../../tests/mount.js";
import { InputOtp } from "../input-otp.js";

const boxes = (host: HTMLElement): string[] =>
    [...host.querySelectorAll("input ~ span")].map((box) => box.textContent);
const current = (host: HTMLElement): number =>
    [...host.querySelectorAll<HTMLElement>("input ~ span")].findIndex(
        (box) => box.dataset["current"] !== undefined,
    );

test("the code fills the boxes, drops other characters and says when it is complete", async () => {
    const onValueChange = vi.fn();
    const onComplete = vi.fn();
    const { host } = mount(
        <form>
            <InputOtp
                label="Code"
                name="code"
                maxLength={4}
                onValueChange={onValueChange}
                onComplete={onComplete}
            />
        </form>,
    );
    const field = page.getByRole("textbox", { name: "Code" });
    const input = field.element() as HTMLInputElement;

    expect(input.getAttribute("autocomplete")).toBe("one-time-code");
    expect(input.inputMode).toBe("numeric");
    expect(current(host)).toBe(0);
    await userEvent.type(field, "1a2");
    expect(boxes(host)).toEqual(["1", "2", "", ""]);
    expect(current(host)).toBe(2);
    expect(onValueChange).toHaveBeenLastCalledWith("12");

    // The next character goes to the end, wherever the caret was put.
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}3");
    expect(input.value).toBe("123");
    expect(onComplete).not.toHaveBeenCalled();
    await userEvent.keyboard("45");
    expect(input.value).toBe("1234");
    expect(current(host)).toBe(3);
    expect(onComplete).toHaveBeenCalledExactlyOnceWith("1234");
    expect(new FormData(input.form as HTMLFormElement).get("code")).toBe("1234");

    await userEvent.keyboard("{Shift>}{ArrowLeft}{/Shift}");
    expect(input.selectionStart).toBe(3);
    await userEvent.keyboard("9");
    expect(input.value).toBe("1239");

    // A selection is left as it is, so a pasted code replaces the old one.
    input.select();
    await userEvent.fill(field, "56-78 90");
    expect(input.value).toBe("5678");
    expect(onComplete).toHaveBeenLastCalledWith("5678");
    expect(conformanceOf(inputOtpDefinition).run({ root: host })).toEqual([]);
});

test("letters are taken when asked for, and the parent can hold the code", async () => {
    const onValueChange = vi.fn();
    const { host, redraw } = mount(
        <InputOtp
            label="Code"
            characters="letters-and-digits"
            defaultValue="a1"
        />,
    );
    const field = page.getByRole("textbox", { name: "Code" });
    const input = field.element() as HTMLInputElement;

    expect(input.inputMode).toBe("text");
    await userEvent.type(field, "-Z");
    expect(input.value).toBe("a1Z");
    expect(boxes(host)).toHaveLength(6);

    redraw(
        <InputOtp
            key="held"
            label="Code"
            value="99"
            aria-invalid
            onValueChange={onValueChange}
        />,
    );
    await userEvent.type(field, "1");
    expect(onValueChange).toHaveBeenLastCalledWith("991");
    const held = field.element() as HTMLInputElement;
    expect(held.value).toBe("99");
    expect(held.getAttribute("aria-invalid")).toBe("true");

    redraw(<InputOtp key="off" label="Code" disabled />);
    expect(field.element().matches(":disabled")).toBe(true);
});

test("any character is taken when asked for, but a space and an emoji", async () => {
    const { host } = mount(<InputOtp label="Code" characters="any" />);
    const field = page.getByRole("textbox", { name: "Code" });

    await userEvent.fill(field, "a 1-é😀#Z!");
    expect(boxes(host)).toEqual(["a", "1", "-", "é", "#", "Z"]);
});

/** Pastes as the browser does: the event, and then the text at the caret. */
function paste(field: HTMLElement, text: string): void {
    const clipboardData = new DataTransfer();
    clipboardData.setData("text", text);
    const event = new ClipboardEvent("paste", {
        clipboardData,
        bubbles: true,
        cancelable: true,
    });
    if (field.dispatchEvent(event)) {
        document.execCommand("insertText", false, text);
    }
}

test("a code pasted after a press replaces a full one, and goes on from a part of one", async () => {
    const onComplete = vi.fn();
    mount(<InputOtp label="Code" maxLength={4} onComplete={onComplete} />);
    const field = page.getByRole("textbox", { name: "Code" });
    const input = field.element() as HTMLInputElement;

    await userEvent.click(field);
    paste(input, "12");
    await expect.element(field).toHaveValue("12");
    paste(input, "34");
    await expect.element(field).toHaveValue("1234");

    await userEvent.click(field);
    expect(input.selectionStart).toBe(4);
    paste(input, "56-78");
    await expect.element(field).toHaveValue("5678");
    expect(onComplete.mock.calls).toEqual([["1234"], ["5678"]]);

    // A text with nothing of a code in it leaves the field as it is.
    paste(input, "hello");
    await expect.element(field).toHaveValue("5678");

    // A part that is selected is all that a paste replaces.
    input.setSelectionRange(3, 4);
    paste(input, "9");
    await expect.element(field).toHaveValue("5679");
});
