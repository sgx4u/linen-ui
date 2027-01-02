import { useState, type ReactElement } from "react";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import { MaskInput } from "../mask-input.js";

test("the words are at the right of a right-to-left part only", async () => {
    mount(
        <div dir="rtl">
            <MaskInput label="Expires" mask="##/##" />
            <div dir="ltr">
                <MaskInput label="Expires" mask="##/##" />
            </div>
        </div>,
    );
    await stylePage();

    expect(
        [...document.querySelectorAll("input")].map(
            (input) => getComputedStyle(input).textAlign,
        ),
    ).toEqual(["right", "start"]);
});

const field = (): HTMLInputElement =>
    document.querySelector("input") as HTMLInputElement;
/** The words with `|` where the caret is. */
const state = (): string => {
    const { value, selectionStart } = field();
    return `${value.slice(0, selectionStart ?? 0)}|${value.slice(selectionStart ?? 0)}`;
};

test("typing, Backspace, Delete and typing in the middle keep the shape and the caret", async () => {
    const onValueChange = vi.fn();
    const { host } = mount(
        <form>
            <MaskInput
                label="Date"
                name="date"
                mask="##/##/####"
                onValueChange={onValueChange}
            />
        </form>,
    );
    expect(field().inputMode).toBe("numeric");
    await userEvent.type(field(), "1a2");
    expect(state()).toBe("12|");
    await userEvent.keyboard("34");
    expect(state()).toBe("12/34|");
    expect(onValueChange).toHaveBeenLastCalledWith("12/34", "1234");
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}{Backspace}");
    expect(state()).toBe("1|3/4");
    await userEvent.keyboard("9");
    expect(state()).toBe("19|/34");
    await userEvent.keyboard("{Delete}");
    expect(state()).toBe("19|/4");
    await userEvent.keyboard("5");
    expect(state()).toBe("19/5|4");
    expect(
        new FormData(host.querySelector("form") as HTMLFormElement).get("date"),
    ).toBe("19/54");
});

test("a paste is put into the shape", async () => {
    mount(<MaskInput aria-label="Card" mask="#### #### #### ####" />);
    await userEvent.click(field());
    const clipboard = new DataTransfer();
    clipboard.setData("text/plain", "4111-1111-1111-1111");
    document.execCommand("insertText", false, clipboard.getData("text/plain"));
    expect(state()).toBe("4111 1111 1111 1111|");
});

test("a controlled one shows its value in the shape", async () => {
    const onChange = vi.fn();
    const { redraw } = mount(
        <MaskInput
            aria-label="Key"
            mask="AA-**"
            value="ab1c"
            onChange={onChange}
        />,
    );
    expect(field().value).toBe("ab-1c");
    expect(field().inputMode).toBe("");
    await userEvent.type(field(), "{Backspace}");
    expect(onChange).toHaveBeenCalled();
    // Without a new value it stays.
    expect(field().value).toBe("ab-1c");
    redraw(<MaskInput aria-label="Key" mask="AA-**" value="" />);
    expect(page.getByRole("textbox").element()).toHaveProperty("value", "");
});

test("a digit of the mask itself does not move the caret, and a reset starts again", async () => {
    const { host } = mount(
        <form>
            <MaskInput label="Phone" mask="+1 (###) ###" defaultValue="234" />
            <button type="reset">Reset</button>
        </form>,
    );
    expect(field().value).toBe("+1 (234");
    await userEvent.click(field());
    field().setSelectionRange(4, 4);
    await userEvent.keyboard("56");
    expect(state()).toBe("+1 (56|2) 34");
    await userEvent.keyboard("{Backspace}");
    expect(state()).toBe("+1 (5|23) 4");
    await userEvent.click(host.querySelector("button") as Element);
    await expect.poll(() => field().value).toBe("+1 (234");
});

test("Backspace removes a selection as it is", async () => {
    mount(<MaskInput aria-label="Date" mask="##/##" defaultValue="1234" />);
    field().focus();
    field().setSelectionRange(3, 5);

    await userEvent.keyboard("{Backspace}");
    expect(state()).toBe("12|");
});

test("a key your handler stops does not move the caret", async () => {
    mount(
        <MaskInput
            aria-label="Date"
            mask="##/##"
            defaultValue="1234"
            onKeyDown={(event) => event.preventDefault()}
        />,
    );
    field().focus();
    field().setSelectionRange(3, 3);

    await userEvent.keyboard("{Backspace}");
    expect(state()).toBe("12/|34");
});

test("a hidden label names the field for a screen reader only", async () => {
    mount(<MaskInput label="Expires" labelHidden mask="##/##" />);

    await expect
        .element(page.getByRole("textbox", { name: "Expires" }))
        .toBeVisible();
    expect(document.querySelector("label")).toBeNull();
});

test.each([
    ["+91 ##### #####", "9123456789", "+91 91234 56789"],
    ["+1 (###) ###-####", "1112223333", "+1 (111) 222-3333"],
    ["+44 #### ######", "4420123456", "+44 4420 123456"],
])(
    "typed digits that are also in the mask %s are kept",
    async (mask, digits, shown) => {
        const onValueChange = vi.fn();
        mount(
            <MaskInput
                aria-label="Phone"
                mask={mask}
                onValueChange={onValueChange}
            />,
        );
        await userEvent.click(field());
        for (const digit of digits) await userEvent.keyboard(digit);
        expect(state()).toBe(`${shown}|`);
        expect(onValueChange).toHaveBeenLastCalledWith(shown, digits);
        await userEvent.keyboard("{Backspace}");
        expect(field().value).toBe(shown.slice(0, -1));
    },
);

test("a paste of the whole shape does not take the digits of the mask as typed", async () => {
    mount(<MaskInput aria-label="Phone" mask="+91 ##### #####" />);
    await userEvent.click(field());
    document.execCommand("insertText", false, "+91 98765 43210");
    expect(state()).toBe("+91 98765 43210|");
});

/** A field whose words the app holds: those in their shape, or typed alone. */
function Held({
    mask,
    start = "",
    keeps = "raw",
    limit = Infinity,
}: {
    readonly mask: string;
    readonly start?: string;
    readonly keeps?: "raw" | "formatted";
    /** The most typed characters the app takes. */
    readonly limit?: number;
}): ReactElement {
    const [value, setValue] = useState(start);

    return (
        <MaskInput
            aria-label="Phone"
            mask={mask}
            value={value}
            onValueChange={(formatted, raw) => {
                if (raw.length > limit) return;
                setValue(keeps === "raw" ? raw : formatted);
            }}
        />
    );
}

test.each([
    ["+91 ##### #####", "9123456789", "+91 91234 56789"],
    ["+91 ##### #####", "9812345678", "+91 98123 45678"],
    ["07### ######", "0123456789", "07012 345678"],
    ["##/##", "1234", "12/34"],
])(
    "an app can hold the typed characters or the shape of %s",
    async (mask, digits, shown) => {
        const { redraw } = mount(<Held mask={mask} />);
        for (const keeps of ["raw", "formatted"] as const) {
            redraw(<Held key={keeps} mask={mask} keeps={keeps} />);
            await userEvent.click(field());
            for (const digit of digits) await userEvent.keyboard(digit);
            expect(state()).toBe(`${shown}|`);
            await userEvent.keyboard("{Backspace}");
            expect(field().value).toBe(shown.slice(0, -1));
        }
    },
);

test("one Backspace takes one digit from a whole raw value the app starts with", async () => {
    mount(<Held mask="+91 ##### #####" start="9123456789" />);
    expect(field().value).toBe("+91 91234 56789");
    await userEvent.type(field(), "{Backspace}");
    expect(field().value).toBe("+91 91234 5678");
});

test("an app that takes no more characters keeps those it has", async () => {
    mount(<Held mask="+91 ##### #####" limit={3} />);
    await userEvent.click(field());
    for (const digit of "912345") await userEvent.keyboard(digit);
    expect(field().value).toBe("+91 912");
});

test("a new mask puts the raw value of the app into its shape", async () => {
    const { redraw } = mount(<Held mask="+91 ##### #####" />);
    await userEvent.click(field());
    for (const digit of "9123") await userEvent.keyboard(digit);
    redraw(<Held mask="##-##" />);
    expect(field().value).toBe("91-23");
});

test.each(["raw", "formatted"] as const)(
    "what the mask has after its last slot is written once every slot is filled, for an app that holds the %s",
    async (keeps) => {
        mount(<Held mask="(##)" keeps={keeps} />);
        await userEvent.type(field(), "1");
        expect(state()).toBe("(1|");
        await userEvent.keyboard("2");
        expect(state()).toBe("(12|)");
        await userEvent.keyboard("3)");
        expect(state()).toBe("(12|)");
        await userEvent.keyboard("{End}{Backspace}");
        expect(state()).toBe("(1|");
    },
);

test("a start value and a paste get what the mask has after its last slot", async () => {
    mount(<MaskInput aria-label="Share" mask="##%" defaultValue="50" />);
    expect(field().value).toBe("50%");
    await userEvent.clear(field());
    document.execCommand("insertText", false, "75");
    expect(state()).toBe("75%|");
});

test("a new mask puts what is typed in a field of its own into its shape", async () => {
    /** A card number whose first digits choose the mask. */
    function Card(): ReactElement {
        const [isShort, setIsShort] = useState(false);

        return (
            <form>
                <MaskInput
                    aria-label="Card"
                    name="card"
                    mask={isShort ? "#### ###### #####" : "#### #### #### ####"}
                    onValueChange={(_, raw) => setIsShort(raw.startsWith("37"))}
                />
            </form>
        );
    }
    const { host } = mount(<Card />);
    await userEvent.click(field());
    document.execCommand("insertText", false, "378282246310005");

    await expect.poll(() => field().value).toBe("3782 822463 10005");
    expect(
        new FormData(host.querySelector("form") as HTMLFormElement).get("card"),
    ).toBe("3782 822463 10005");
    await userEvent.keyboard("{End}{Backspace}");
    expect(field().value).toBe("3782 822463 1000");
});

test("a new mask with digits of its own keeps the same typed ones", () => {
    const { redraw } = mount(
        <MaskInput aria-label="Phone" mask="### ###" defaultValue="912345" />,
    );
    redraw(<MaskInput aria-label="Phone" mask="+91 ### ###" />);

    expect(field().value).toBe("+91 912 345");
});
