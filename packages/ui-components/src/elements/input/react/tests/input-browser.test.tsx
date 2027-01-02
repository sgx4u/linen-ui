import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { conformanceOf } from "linen-ui";
import { inputDefinition } from "../../core/input-definition.js";
import { mount } from "../../../../tests/mount.js";
import { Input } from "../input.js";

test("typing fills the field and the form gets what was typed", async () => {
    const onChange = vi.fn();
    const { host } = mount(
        <form>
            <Input
                name="email"
                type="email"
                aria-label="Email"
                className="extra"
                onChange={onChange}
            />
            <Input name="off" aria-label="Off" disabled defaultValue="x" />
        </form>,
    );
    const field = page.getByRole("textbox", { name: "Email" });

    await userEvent.type(field, "a@b.co");

    const form = host.querySelector("form") as HTMLFormElement;
    expect([...new FormData(form)]).toEqual([["email", "a@b.co"]]);
    expect(onChange).toHaveBeenCalledTimes(6);
    expect(field.element().classList.contains("extra")).toBe(true);
    expect(field.element().hasAttribute("aria-invalid")).toBe(false);
    expect(conformanceOf(inputDefinition).run({ root: host })).toEqual([]);
});

test("the danger state says the value is wrong, unless the attribute says otherwise", () => {
    mount(
        <>
            <Input aria-label="Wrong" state="danger" />
            <Input aria-label="Fine" state="danger" aria-invalid={false} />
            <Input aria-label="Warned" state="warn" />
        </>,
    );
    const invalid = (name: string): string | null =>
        page
            .getByRole("textbox", { name })
            .element()
            .getAttribute("aria-invalid");

    expect(invalid("Wrong")).toBe("true");
    expect(invalid("Fine")).toBe("false");
    expect(invalid("Warned")).toBeNull();
});
