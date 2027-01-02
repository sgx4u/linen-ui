import { act } from "react";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { FieldModule } from "../../../field-module/react/field-module.js";
import { EmojiPickerModule } from "../emoji-picker-module.js";

test("a Field names its button, describes it and says what is wrong", async () => {
    const { host, redraw } = mount(
        <FieldModule label="Icon" hint="For the menu" error="Pick one" required>
            <EmojiPickerModule />
        </FieldModule>,
    );
    const button = page.getByRole("combobox", { name: "Icon" });

    await expect
        .element(button)
        .toHaveAccessibleDescription("For the menu Pick one");
    await expect.element(button).toHaveAttribute("aria-required", "true");
    await expect.element(button).toHaveAttribute("aria-invalid", "true");
    expect(host.querySelectorAll("[state]")).toHaveLength(0);

    await userEvent.click(button);
    const layer = page.getByRole("dialog", { name: /^Icon/ });
    await expect.element(layer).toBeVisible();
    expect(
        layer
            .element()
            .querySelector("[state], [aria-required], [aria-invalid]"),
    ).toBeNull();

    redraw(
        <FieldModule label="Icon">
            <EmojiPickerModule />
        </FieldModule>,
    );
    await expect.element(button).not.toHaveAttribute("aria-invalid");
});

test("its own name comes first, and with no name it has one", async () => {
    mount(
        <>
            <EmojiPickerModule label="Icon" id="icon" />
            <EmojiPickerModule label="Icon" aria-label="Icon of the page" />
            <EmojiPickerModule />
        </>,
    );

    await expect
        .element(page.getByRole("combobox", { name: "Icon", exact: true }))
        .toHaveAttribute("id", "icon");
    await expect
        .element(page.getByRole("combobox", { name: "Icon of the page" }))
        .toBeVisible();
    const unnamed = page.getByRole("combobox", { name: "Pick an emoji" });
    await userEvent.click(unnamed);
    await expect
        .element(page.getByRole("dialog", { name: "Pick an emoji" }))
        .toBeVisible();
});

test("the arrows open it, unless your onKeyDown prevents that", async () => {
    const onKeyDown = vi.fn((event: { preventDefault: () => void }) => {
        event.preventDefault();
    });
    const { redraw } = mount(<EmojiPickerModule autoFocus />);
    const button = page.getByRole("combobox");
    await expect.element(button).toHaveFocus();
    await userEvent.keyboard("a");
    await expect.element(button).toHaveAttribute("aria-expanded", "false");
    await userEvent.keyboard("{ArrowDown}");
    await expect.element(button).toHaveAttribute("aria-expanded", "true");
    await userEvent.keyboard("{Escape}");
    await expect.element(button).toHaveFocus();

    redraw(<EmojiPickerModule triggerProps={{ onKeyDown }} />);
    await userEvent.keyboard("{ArrowUp}");
    expect(onKeyDown).toHaveBeenCalledOnce();
    await expect.element(button).toHaveAttribute("aria-expanded", "false");
});

test("a required one is checked by the browser, and a disabled one sends nothing", () => {
    const { host, redraw } = mount(
        <form>
            <EmojiPickerModule name="icon" required />
        </form>,
    );
    const form = host.querySelector("form") as HTMLFormElement;
    act(() => {
        expect(form.reportValidity()).toBe(false);
    });
    expect(document.activeElement?.role).toBe("combobox");

    redraw(
        <form>
            <EmojiPickerModule
                key="off"
                name="icon"
                defaultValue="🚀"
                required
                disabled
            />
        </form>,
    );
    expect(page.getByRole("combobox").element()).toHaveProperty(
        "disabled",
        true,
    );
    expect([...new FormData(form)]).toEqual([]);

    redraw(
        <form>
            <EmojiPickerModule
                key="on"
                name="icon"
                defaultValue="🚀"
                required
            />
        </form>,
    );
    expect(form.checkValidity()).toBe(true);
    expect([...new FormData(form)]).toEqual([["icon", "🚀"]]);
});

test("a reset takes back the emoji it had, with or without a name", async () => {
    const onSelect = vi.fn();
    const { host } = mount(
        <form>
            <EmojiPickerModule defaultValue="🚀" onSelect={onSelect} />
        </form>,
    );
    const button = page.getByRole("combobox");
    await userEvent.click(button);
    await userEvent.fill(page.getByRole("searchbox"), "party popper");
    await userEvent.keyboard("{Enter}");
    await expect.element(button).toHaveTextContent("🎉");
    expect(onSelect).toHaveBeenCalledOnce();

    act(() => {
        (host.querySelector("form") as HTMLFormElement).reset();
    });
    await expect.element(button).toHaveTextContent("🚀");
});

test("focus and blur are those of its button", async () => {
    const onFocus = vi.fn();
    const onBlur = vi.fn();
    mount(<EmojiPickerModule onFocus={onFocus} onBlur={onBlur} />);

    await userEvent.tab();
    expect(onFocus).toHaveBeenCalledOnce();
    await userEvent.click(page.getByRole("combobox"));
    await userEvent.fill(page.getByRole("searchbox"), "party");
    expect(onFocus).toHaveBeenCalledOnce();
    expect(onBlur).toHaveBeenCalledOnce();
});

test("with a value the parent says what it shows, also nothing", async () => {
    const onValueChange = vi.fn();
    const onSelect = vi.fn();
    const draw = (value: string) => (
        <form>
            <EmojiPickerModule
                name="icon"
                value={value}
                onValueChange={onValueChange}
                onSelect={onSelect}
            />
        </form>
    );
    const { host, redraw } = mount(draw("🚀"));
    const form = host.querySelector("form") as HTMLFormElement;
    const button = page.getByRole("combobox");
    await userEvent.click(button);
    await userEvent.fill(page.getByRole("searchbox"), "party popper");
    await userEvent.keyboard("{Enter}");
    expect(onValueChange.mock.calls).toEqual([["🎉"]]);
    expect(onSelect).toHaveBeenCalledWith(
        "🎉",
        expect.objectContaining({ name: "party popper" }),
    );
    await expect.element(button).toHaveTextContent("🚀");

    redraw(draw("🎉"));
    await expect.element(button).toHaveTextContent("🎉");
    expect([...new FormData(form)]).toEqual([["icon", "🎉"]]);

    redraw(draw(""));
    expect(button.element().textContent).toBe("");
    expect(button.element().querySelector("svg")).not.toBeNull();
    expect([...new FormData(form)]).toEqual([["icon", ""]]);
});

test("an open layer closes once the field is disabled, and stays closed after that", async () => {
    const { redraw } = mount(<EmojiPickerModule />);
    const button = page.getByRole("combobox");
    await userEvent.click(button);
    await expect.element(page.getByRole("dialog")).toBeVisible();

    redraw(<EmojiPickerModule disabled />);
    await expect.element(button).toHaveAttribute("aria-expanded", "false");
    await expect.poll(() => document.querySelector("[role=dialog]")).toBeNull();
    redraw(<EmojiPickerModule />);
    await expect.element(button).toHaveAttribute("aria-expanded", "false");
});

test("the emoji it has runs onSelect and no onValueChange", async () => {
    const onValueChange = vi.fn();
    const onSelect = vi.fn();
    mount(
        <EmojiPickerModule
            defaultValue="🎉"
            onValueChange={onValueChange}
            onSelect={onSelect}
        />,
    );
    await userEvent.click(page.getByRole("combobox"));
    await userEvent.fill(page.getByRole("searchbox"), "party popper");
    await userEvent.keyboard("{Enter}");

    expect(onSelect).toHaveBeenCalledOnce();
    expect(onValueChange).not.toHaveBeenCalled();
});

test("the skin tone is kept while the layer is closed", async () => {
    const onSelect = vi.fn();
    const onSkinToneChange = vi.fn();
    mount(
        <EmojiPickerModule
            defaultSkinTone="light"
            onSelect={onSelect}
            onSkinToneChange={onSkinToneChange}
        />,
    );
    /** Picks the waving hand in the open layer, which closes it. */
    const pick = async (): Promise<void> => {
        await userEvent.fill(page.getByRole("searchbox"), "waving hand");
        await userEvent.keyboard("{Enter}");
        await expect
            .poll(() => document.querySelector("[role=dialog]"))
            .toBeNull();
    };
    await userEvent.click(page.getByRole("combobox"));
    const tone = page.getByRole("button", { name: "Skin tone: Light" });
    (tone.element() as HTMLElement).focus();
    await userEvent.keyboard("{Enter}{End}{Enter}");
    expect(onSkinToneChange.mock.calls).toEqual([["dark"]]);
    await pick();

    await userEvent.click(page.getByRole("combobox"));
    await pick();
    expect(onSelect.mock.calls.map(([emoji]) => emoji as string)).toEqual([
        "👋🏿",
        "👋🏿",
    ]);
});

test("Escape clears the search and puts the skin tones away before it closes the layer", async () => {
    mount(<EmojiPickerModule />);
    const button = page.getByRole("combobox");
    await userEvent.click(button);
    await userEvent.fill(page.getByRole("searchbox"), "cat");
    await userEvent.keyboard("{Escape}");
    await expect.element(page.getByRole("searchbox")).toHaveValue("");
    await expect.element(button).toHaveAttribute("aria-expanded", "true");

    const tone = page.getByRole("button", { name: "Skin tone: Default" });
    (tone.element() as HTMLElement).focus();
    await userEvent.keyboard("{Enter}{Escape}");
    await expect.element(tone).toHaveFocus();
    await expect.element(button).toHaveAttribute("aria-expanded", "true");

    await userEvent.keyboard("{Escape}");
    await expect.element(button).toHaveAttribute("aria-expanded", "false");
});
