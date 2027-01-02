import { expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { MultiSelectModule } from "../multi-select-module.js";
import { SelectModule } from "../select-module.js";

test("triggerProps, contentProps and itemProps go to their Parts", async () => {
    mount(
        <>
            <SelectModule
                aria-label="One"
                options={["India"]}
                triggerProps={{ className: "of-trigger" }}
                contentProps={{ className: "of-content" }}
                itemProps={{ className: "of-item" }}
            />
            <MultiSelectModule
                aria-label="Many"
                options={["Peru"]}
                triggerProps={{ className: "of-many" }}
            />
        </>,
    );
    const one = page.getByRole("combobox", { name: "One" });

    expect(one.element().classList.contains("of-trigger")).toBe(true);
    expect(
        page
            .getByRole("combobox", { name: "Many" })
            .element()
            .classList.contains("of-many"),
    ).toBe(true);
    await userEvent.click(one);
    expect(document.querySelector(".of-content")).not.toBeNull();
    expect(
        page.getByRole("option").element().classList.contains("of-item"),
    ).toBe(true);
});

test("a list without options says so, in your words when you give them", async () => {
    const { redraw } = mount(<SelectModule aria-label="One" options={[]} />);

    await userEvent.click(page.getByRole("combobox"));
    expect(page.getByText("No options").elements()).toHaveLength(1);

    redraw(<SelectModule aria-label="One" options={[]} empty="Loading" />);
    expect(page.getByText("Loading").elements()).toHaveLength(1);

    redraw(<SelectModule aria-label="One" options={["India"]} />);
    expect(page.getByText("No options").elements()).toHaveLength(0);
});

test("a list of several says so only while it has options", async () => {
    const { redraw } = mount(
        <MultiSelectModule aria-label="Many" options={[]} />,
    );
    await userEvent.click(page.getByRole("combobox"));
    /** Gives the box of the list, which is no listbox while it is empty. */
    const box = (): Element =>
        document.querySelector("[data-slot=select-list]") as Element;

    expect(box().hasAttribute("role")).toBe(false);
    expect(box().hasAttribute("aria-multiselectable")).toBe(false);

    redraw(<MultiSelectModule aria-label="Many" options={["Peru"]} />);
    expect(box().getAttribute("role")).toBe("listbox");
    expect(box().getAttribute("aria-multiselectable")).toBe("true");
});
