import { act, createRef } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { expect, onTestFinished, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "../../../../elements/select/react/select.js";
import { PhoneInput } from "../phone-input.js";

const field = () => page.getByRole("textbox", { name: "Phone" });
const sent = (host: Element) =>
    host.querySelector<HTMLInputElement>("input[type=hidden]")?.value;

test("it writes the number as its country does, and the form gets E.164", async () => {
    const onValueChange = vi.fn();
    const { host } = mount(
        <PhoneInput label="Phone" name="phone" onValueChange={onValueChange} />,
    );
    expect((field().element() as HTMLInputElement).placeholder).toBe("(201) 555-0123");
    await userEvent.type(field(), "4155550123");

    await expect.element(field()).toHaveValue("(415) 555-0123");
    expect(sent(host)).toBe("+14155550123");
    expect(onValueChange).toHaveBeenLastCalledWith("+14155550123", {
        country: "US",
        isValid: true,
        issue: undefined,
    });

    await userEvent.keyboard("{Backspace}{Backspace}{Backspace}{Backspace}");
    await expect.element(field()).toHaveValue("(415) 555");
    await userEvent.keyboard("{Backspace}{Backspace}{Backspace}{Backspace}");
    await expect.element(field()).toHaveValue("(415");
});

test("a number with + chooses the country", async () => {
    const onCountryChange = vi.fn();
    const { host } = mount(
        <PhoneInput
            label="Phone"
            name="phone"
            onCountryChange={onCountryChange}
        />,
    );
    await userEvent.type(field(), "+447400123456");

    await expect.element(field()).toHaveValue("+44 7400 123456");
    expect(onCountryChange).toHaveBeenLastCalledWith("GB");
    expect(sent(host)).toBe("+447400123456");
});

test("the countries are searched and chosen with the keys", async () => {
    const { host } = mount(
        <PhoneInput
            label="Phone"
            name="phone"
            preferredCountries={["IN", "GB"]}
        />,
    );
    await userEvent.type(field(), "7400123456");
    await userEvent.click(page.getByRole("button", { name: /^Country:/ }));
    const search = page.getByRole("combobox", { name: "Search countries" });
    await expect.element(search).toHaveFocus();
    expect(
        document.querySelectorAll("[data-slot=option-item]")[0]?.textContent,
    ).toContain("India");

    await userEvent.type(search, "+44");
    await userEvent.type(search, "{Control>}a{/Control}united kingdom");
    await userEvent.keyboard("{Enter}");

    await expect.element(field()).toHaveFocus();
    await expect.element(field()).toHaveValue("07400 123456");
    expect(sent(host)).toBe("+447400123456");
});

test("a start value gives its country, and a controlled value is followed", async () => {
    const { host, redraw } = mount(
        <PhoneInput label="Phone" defaultValue="+447400123456" />,
    );
    await expect.element(field()).toHaveValue("07400 123456");
    expect(host.textContent).toContain("+44");

    redraw(<PhoneInput key="c" label="Phone" value="+14155550123" />);
    await expect.element(field()).toHaveValue("(415) 555-0123");
    redraw(<PhoneInput key="c" label="Phone" value="" />);
    await expect.element(field()).toHaveValue("");
});

test("the server render hydrates, and digits stay left to right in RTL", async () => {
    const element = (
        <div dir="rtl">
            <PhoneInput label="Phone" locale="de" defaultValue="+14155550123" />
        </div>
    );
    const host = document.createElement("div");
    host.innerHTML = renderToString(element);
    document.body.append(host);
    const errors = vi.spyOn(console, "error");
    const root = await act(async () => hydrateRoot(host, element));

    const input = host.querySelector<HTMLInputElement>("input[type=tel]");
    expect(input?.dir).toBe("ltr");
    expect(errors).not.toHaveBeenCalled();
    await expect
        .element(page.getByRole("button", { name: /Vereinigte Staaten/ }))
        .toBeVisible();
    act(() => {
        root.unmount();
    });
    host.remove();
});

test("the number is at the right of a right-to-left part only", async () => {
    mount(
        <div dir="rtl">
            <PhoneInput label="Phone" />
            <div dir="ltr">
                <PhoneInput label="Phone" />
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

test("a reset of the form takes back the number and its country", async () => {
    const { host } = mount(
        <form>
            <PhoneInput
                label="Phone"
                name="phone"
                defaultValue="+14155550123"
            />
        </form>,
    );
    await userEvent.fill(field(), "+447400123456");
    await expect.poll(() => sent(host)).toBe("+447400123456");
    host.querySelector("form")?.reset();
    await expect.poll(() => sent(host)).toBe("+14155550123");
    await expect.element(field()).toHaveValue("(415) 555-0123");
});

test("the list opens as far from the field as the one of a Select", async () => {
    mount(
        <>
            <PhoneInput label="Phone" />
            <Select>
                <SelectTrigger aria-label="Size">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="a">A</SelectItem>
                </SelectContent>
            </Select>
        </>,
    );
    /** Opens a list, and gives its distance from the box and their edges. */
    const placeOf = async (box: string, layer: string): Promise<number[]> => {
        const around = document.querySelector(box) as HTMLElement;
        await userEvent.click(
            around.matches("button")
                ? around
                : (around.querySelector("button") as Element),
        );
        const content = document.querySelector(layer) as HTMLElement;
        await Promise.all(
            content.getAnimations().map(({ finished }) => finished),
        );
        const from = around.getBoundingClientRect();
        const to = content.getBoundingClientRect();
        await userEvent.keyboard("{Escape}");

        return [to.top - from.bottom, to.left - from.left].map(Math.round);
    };
    // A layer has its classes only while it is open.
    const style = document.createElement("style");
    style.textContent = "[popover] { position: fixed; inset: auto; margin: 0 }";
    document.head.append(style);
    onTestFinished(() => {
        style.remove();
    });
    expect(
        await placeOf("[data-slot=phone-input]", "[data-slot=popover-content]"),
    ).toEqual(
        await placeOf(
            "[data-slot=select-trigger]",
            "[data-slot=select-content]",
        ),
    );
});

const countryButton = () => page.getByRole("button", { name: /^Country:/ });
const search = () => page.getByRole("combobox", { name: "Search countries" });

test("the ref is the number field, and a hidden label still names it", async () => {
    const ref = createRef<HTMLInputElement>();
    mount(<PhoneInput label="Phone" labelHidden ref={ref} />);

    await expect.element(field()).toBeInTheDocument();
    expect(ref.current).toBe(field().element());
    expect(document.querySelector("label")).toBeNull();
});

test("without the US among the countries, the first of them is the start", async () => {
    mount(<PhoneInput label="Phone" countries={["IN", "GB"]} />);

    await expect.element(countryButton()).toHaveAccessibleName(/India \+91/);
});

test("with no countries at all it starts with the US and lists none", async () => {
    mount(<PhoneInput label="Phone" countries={[]} />);
    await expect
        .element(countryButton())
        .toHaveAccessibleName(/United States \+1/);
    await userEvent.click(countryButton());

    await expect
        .element(page.getByText("No country found").first())
        .toBeVisible();
});

test("a number of a country that is not taken keeps the chosen one", async () => {
    const { redraw } = mount(
        <PhoneInput
            label="Phone"
            countries={["US"]}
            defaultValue="+447400123456"
        />,
    );
    await expect.element(field()).toHaveValue("+44 7400 123456");
    await expect.element(countryButton()).toHaveAccessibleName(/\+1$/);

    redraw(
        <PhoneInput
            key="c"
            label="Phone"
            countries={["US"]}
            value="+919812345678"
        />,
    );
    await expect.element(field()).toHaveValue("+91 98123 45678");
    await expect.element(countryButton()).toHaveAccessibleName(/\+1$/);
});

test("a code without a name is shown as it is", async () => {
    mount(<PhoneInput label="Phone" defaultCountry="ZZ" />);

    await expect.element(countryButton()).toHaveAccessibleName(/: ZZ \+/);
});

test("a reset leaves a controlled number as it is", async () => {
    const onValueChange = vi.fn();
    const { host } = mount(
        <form>
            <PhoneInput
                label="Phone"
                name="phone"
                value="+14155550123"
                onValueChange={onValueChange}
            />
        </form>,
    );
    host.querySelector("form")?.reset();
    await new Promise((done) => setTimeout(done, 50));

    expect(sent(host)).toBe("+14155550123");
    expect(onValueChange).not.toHaveBeenCalled();
});

test("a choice with no number only changes the country", async () => {
    const onValueChange = vi.fn();
    mount(<PhoneInput label="Phone" onValueChange={onValueChange} />);
    await userEvent.click(countryButton());
    await userEvent.type(search(), "united kingdom{Enter}");

    await expect.element(field()).toHaveValue("");
    await expect.element(countryButton()).toHaveAccessibleName(/\+44$/);
    expect(onValueChange).not.toHaveBeenCalled();
});

test("a choice for a number of another calling code takes its place", async () => {
    const onValueChange = vi.fn();
    mount(
        <PhoneInput
            label="Phone"
            country="US"
            value="+447400123456"
            onValueChange={onValueChange}
        />,
    );
    await userEvent.click(countryButton());
    await userEvent.type(search(), "+91{Enter}");

    expect(onValueChange.mock.lastCall?.[0]).toBe("+917400123456");
});

test("a choice for a number of no country keeps its digits", async () => {
    const onValueChange = vi.fn();
    mount(
        <PhoneInput
            label="Phone"
            country="US"
            value="+999123"
            onValueChange={onValueChange}
        />,
    );
    await userEvent.click(countryButton());
    await userEvent.type(search(), "+91{Enter}");

    expect(onValueChange.mock.lastCall?.[0]).toBe("+91999123");
});

test("Delete before a mark that comes back steps over it", async () => {
    mount(<PhoneInput label="Phone" defaultValue="+14155550123" />);
    const input = field().element() as HTMLInputElement;
    await userEvent.click(field());
    input.setSelectionRange(4, 4);
    await userEvent.keyboard("{Delete}");

    expect(input.value).toBe("(415) 555-0123");
    expect(input.selectionStart).toBe(5);
});

test.each(["disabled", "readOnly"])(
    "an open list closes when the field becomes %s, and stays closed after",
    async (prop) => {
        const { redraw } = mount(<PhoneInput label="Phone" />);
        await userEvent.click(countryButton());
        await expect.element(search()).toBeVisible();

        redraw(<PhoneInput label="Phone" {...{ [prop]: true }} />);
        await expect.element(countryButton()).toBeDisabled();
        await expect.element(search()).not.toBeInTheDocument();

        redraw(<PhoneInput label="Phone" />);
        await expect.element(search()).not.toBeInTheDocument();
    },
);

test("an open list takes no choice once a fieldset around it is disabled", async () => {
    const onCountryChange = vi.fn();
    const drawn = (disabled: boolean) => (
        <fieldset disabled={disabled}>
            <PhoneInput label="Phone" onCountryChange={onCountryChange} />
        </fieldset>
    );
    const { redraw } = mount(drawn(false));
    await userEvent.click(countryButton());
    await userEvent.type(search(), "India");
    redraw(drawn(true));
    await userEvent.click(page.getByRole("option", { name: /India/ }).first());

    expect(onCountryChange).not.toHaveBeenCalled();
});

test("a press on the words of an empty list leaves it open", async () => {
    mount(<PhoneInput label="Phone" />);
    await userEvent.click(countryButton());
    await userEvent.type(search(), "zzzz");
    await userEvent.click(page.getByText("No country found").first());

    expect(document.activeElement).not.toBe(field().element());
    await expect.element(search()).toBeVisible();
});

test("in the smallest field the country Button is lower", async () => {
    mount(<PhoneInput label="Phone" size="xs" />);

    await expect.element(countryButton()).toHaveClass("h-6");
});

test.each([
    { country: "US", text: "1" },
    { country: "GB", text: "0" },
    { country: "US", text: "+" },
])(
    "a required one whose text $text has no number in it stops the form",
    async ({ country, text }) => {
        const { host } = mount(
            <form>
                <PhoneInput
                    label="Phone"
                    name="phone"
                    required
                    defaultCountry={country}
                />
            </form>,
        );
        const form = host.querySelector("form") as HTMLFormElement;
        await userEvent.type(field(), text);
        await expect.element(field()).toHaveValue(text);
        expect(sent(host)).toBe("");

        (document.activeElement as HTMLElement).blur();
        expect(form.reportValidity()).toBe(false);
        await expect.element(field()).toHaveFocus();

        await userEvent.fill(field(), "+14155550123");
        expect(form.checkValidity()).toBe(true);
    },
);

test("a required one that is only read or disabled is not checked", () => {
    const { host } = mount(
        <form>
            <PhoneInput label="Read" required readOnly />
            <PhoneInput label="Off" required disabled />
        </form>,
    );

    expect(host.querySelector("form")?.checkValidity()).toBe(true);
});
