import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import { PasswordInput } from "../password-input.js";

test("the password is at the right of a right-to-left part only", async () => {
    mount(
        <div dir="rtl">
            <PasswordInput label="Password" />
            <div dir="ltr">
                <PasswordInput label="Password" />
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
const toggle = page.getByRole("button", { name: "Show password" });

test("the button shows the password and keeps the caret", async () => {
    const onValueChange = vi.fn();
    const { host } = mount(
        <form>
            <PasswordInput
                label="Password"
                name="secret"
                onValueChange={onValueChange}
            />
        </form>,
    );
    expect(field().type).toBe("password");
    expect(field().autocomplete).toBe("current-password");
    await userEvent.type(field(), "abcd{ArrowLeft}{ArrowLeft}");
    expect(onValueChange).toHaveBeenLastCalledWith("abcd");

    await userEvent.click(toggle);
    expect(field().type).toBe("text");
    expect(toggle.element().getAttribute("aria-pressed")).toBe("true");
    expect(document.activeElement).toBe(field());
    expect(field().selectionStart).toBe(2);
    await userEvent.keyboard("X");
    expect(field().value).toBe("abXcd");
    expect(
        new FormData(host.querySelector("form") as HTMLFormElement).get("secret"),
    ).toBe("abXcd");
});

test("sending the form hides it again", async () => {
    mount(
        <form
            onSubmit={(event) => {
                event.preventDefault();
            }}
        >
            <PasswordInput aria-label="Password" defaultValue="abc" />
        </form>,
    );
    await userEvent.click(toggle);
    field().focus();
    await userEvent.keyboard("{Enter}");
    await expect.poll(() => field().type).toBe("password");
});

test("the meter says how strong it is", async () => {
    const { host } = mount(
        <PasswordInput
            aria-label="Password"
            strength
            userInputs={["mountain"]}
        />,
    );
    const meter = (): HTMLElement =>
        host.querySelector("[data-slot=password-input-strength]") as HTMLElement;
    expect(meter().textContent).toBe("");

    await userEvent.type(field(), "mountain");
    await expect
        .poll(() => meter().textContent)
        .toBe("Password strength: Weak");
    await userEvent.fill(field(), "correct horse battery staple");
    await expect
        .poll(() => meter().textContent)
        .toBe("Password strength: Strong");
    expect(meter().dataset["score"]).toBe("4");
});

test("it says when Caps Lock is on", async () => {
    mount(<PasswordInput aria-label="Password" />);
    const status = (): string => page.getByRole("status").element().textContent;
    const state = vi
        .spyOn(KeyboardEvent.prototype, "getModifierState")
        .mockReturnValue(true);
    await userEvent.type(field(), "A");
    expect(status()).toBe("Caps Lock is on");
    await userEvent.tab();
    expect(status()).toBe("");
    state.mockRestore();
});

test("a reset of the form empties it", async () => {
    const { host } = mount(
        <form>
            <PasswordInput label="Password" name="secret" />
        </form>,
    );
    await userEvent.type(field(), "abcd");
    host.querySelector("form")?.reset();
    await expect.poll(() => field().value).toBe("");
    // It stays empty when it is drawn again.
    await userEvent.click(toggle);
    expect(field().value).toBe("");
});

test("a hidden label still names the field, with a meter and no words to avoid", async () => {
    const { host } = mount(
        <PasswordInput label="New password" labelHidden strength />,
    );

    expect(host.querySelector("label")).toBeNull();
    expect(field().getAttribute("aria-label")).toBe("New password");
    await userEvent.fill(field(), "correct horse battery staple");

    await expect.poll(() => host.textContent).toContain("Strong");
});

test("the words can be in another language, and the class goes on the box", async () => {
    const { host } = mount(
        <PasswordInput
            label="Mot de passe"
            className="w-80"
            strength
            defaultValue="correct horse battery staple"
            labels={{
                show: "Afficher",
                strength: "Force :",
                strong: "Fort",
            }}
        />,
    );

    await expect
        .element(page.getByRole("button", { name: "Afficher" }))
        .toBeInTheDocument();
    expect(
        host.querySelector("[data-slot=password-input]")?.classList,
    ).toContain("w-80");
    expect(
        host.querySelector("[data-slot=password-input-strength]")?.textContent,
    ).toBe("Force : Fort");
});
