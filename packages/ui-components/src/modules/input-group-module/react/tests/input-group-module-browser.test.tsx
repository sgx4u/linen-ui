import { createRef } from "react";
import { expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { conformanceOf } from "linen-ui";
import { inputGroupDefinition } from "../../../../elements/input-group/core/input-group-definition.js";
import { mount } from "../../../../tests/mount.js";
import { InputGroupModule } from "../input-group-module.js";

test("the label names the field, the words stand beside it, and the form gets the value", async () => {
    const ref = createRef<HTMLInputElement>();
    const { host } = mount(
        <form>
            <InputGroupModule
                ref={ref}
                label="Website"
                before="https://"
                after=".com"
                name="website"
                required
                state="danger"
                className="extra"
            />
        </form>,
    );
    const field = page.getByRole("textbox", { name: "Website" });
    const input = field.element() as HTMLInputElement;
    const group = page.getByRole("group").element();

    await userEvent.click(page.getByText("https://"));
    expect(document.activeElement).toBe(input);
    await userEvent.keyboard("sgx4u");
    expect(new FormData(input.form as HTMLFormElement).get("website")).toBe("sgx4u");

    expect(ref.current).toBe(input);
    expect(input.required).toBe(true);
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(group.classList.contains("extra")).toBe(true);
    expect([...group.children].map((part) => part.textContent)).toEqual([
        "https://",
        "",
        ".com",
    ]);
    expect(conformanceOf(inputGroupDefinition).run({ root: host })).toEqual([]);
});

test("without words beside it only the field is drawn, and without a label yours names it", () => {
    const { host } = mount(<InputGroupModule aria-label="Website" disabled />);

    expect(host.querySelector("[data-slot=input-group-addon]")).toBeNull();
    expect(host.querySelector("label")).toBeNull();
    expect(
        page
            .getByRole("textbox", { name: "Website" })
            .element()
            .matches(":disabled"),
    ).toBe(true);
});
