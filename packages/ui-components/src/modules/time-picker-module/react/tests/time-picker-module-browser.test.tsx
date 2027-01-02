import { expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { TimePickerModule } from "../time-picker-module.js";

test("the Props of the Parts reach the field, the layer and the columns", async () => {
    mount(
        <TimePickerModule
            aria-label="Start"
            inputProps={{ className: "own-field" }}
            contentProps={{ className: "own-layer" }}
            columnsProps={{ className: "own-columns" }}
        />,
    );
    const field = page.getByRole("group", { name: "Start" });
    expect(field.element().classList).toContain("own-field");
    await userEvent.click(page.getByRole("button"));

    await expect.element(page.getByRole("dialog")).toHaveClass("own-layer");
    expect(
        document.querySelector(".own-columns [role=listbox]"),
    ).not.toBeNull();
});
