import { expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { inputClassName } from "../../../../elements/input/core/input-definition.js";
import { mount } from "../../../../tests/mount.js";
import { AutoCompleteModule } from "../auto-complete-module.js";

test("contentProps go to the layer with the options", async () => {
    mount(
        <AutoCompleteModule
            aria-label="City"
            options={["Pune"]}
            contentProps={{ className: "of-content" }}
        />,
    );

    await userEvent.click(page.getByRole("combobox", { name: "City" }));
    expect(document.querySelector(".of-content")).not.toBeNull();
});

test("options of one group are together under its name, with what each one shows", async () => {
    mount(
        <AutoCompleteModule
            label="Food"
            options={[
                {
                    value: "apple",
                    label: "Apple",
                    group: "Fruits",
                    description: "Red or green",
                    hint: "In season",
                },
                { value: "pear", label: "Pear", group: "Fruits" },
                { value: "leek", label: "Leek", group: "Vegetables" },
                "Rice",
            ]}
        />,
    );
    const field = page.getByRole("combobox", { name: "Food" });

    await userEvent.click(field);
    const groups = page.getByRole("group");
    expect(groups.all()).toHaveLength(2);
    expect(
        page
            .getByRole("group", { name: "Fruits" })
            .getByRole("option")
            .elements()
            .map((option) => option.textContent),
    ).toEqual(["AppleRed or greenIn season", "Pear"]);

    // Only the label is searched, and only it goes in the field.
    await userEvent.type(field, "season");
    expect(page.getByRole("option").all()).toHaveLength(0);
    await userEvent.clear(field);
    await userEvent.click(page.getByRole("option", { name: /^Apple/ }));
    await expect.element(field).toHaveValue("Apple");
});

test("the size and the look go to the field, and contentProps can rename the list", async () => {
    mount(
        <AutoCompleteModule
            label="City"
            options={["Pune"]}
            size="lg"
            variant="border"
            contentProps={{ "aria-label": "Places" }}
        />,
    );
    const field = page.getByRole("combobox", { name: "City" });

    await userEvent.click(field);
    expect(page.getByRole("listbox", { name: "Places" }).all()).toHaveLength(1);
    expect(field.element().className).toBe(
        inputClassName({
            size: "lg",
            variant: "border",
            state: "none",
        }),
    );
});

test("onSelect gets the whole option of `options`", async () => {
    const taken: unknown[] = [];
    const pune = { value: "pnq", label: "Pune", description: "Maharashtra" };
    mount(
        <AutoCompleteModule
            label="City"
            options={[pune]}
            onSelect={(option) => {
                taken.push(option, option.value);
            }}
        />,
    );

    await userEvent.click(page.getByRole("combobox", { name: "City" }));
    await userEvent.click(page.getByRole("option"));
    expect(taken).toEqual([pune, "pnq"]);
});
