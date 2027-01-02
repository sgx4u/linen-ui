import { expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { PopoverModule } from "../popover-module.js";

test("triggerProps and contentProps reach the Parts, and the title takes elements", async () => {
    mount(
        <PopoverModule
            title={<b>Filters</b>}
            triggerProps={{ className: "wide" }}
            contentProps={{ className: "narrow" }}
        />,
    );
    const trigger = page.getByRole("button", { name: "Open" });

    await expect.element(trigger).toHaveClass("wide");
    await userEvent.click(trigger);

    const layer = page.getByRole("dialog", { name: "Filters" });
    await expect.element(layer).toHaveClass("narrow", "gap-3");
});

test("the description is a line under the title, and none is drawn without one", async () => {
    const { redraw } = mount(
        <PopoverModule title="Filters" description="What the list shows." />,
    );
    await userEvent.click(page.getByRole("button", { name: "Open" }));
    const line = page.getByText("What the list shows.");
    await expect.element(line).toBeVisible();
    expect(line.element().previousElementSibling?.textContent).toBe("Filters");

    redraw(<PopoverModule title="Filters" />);
    expect(line.elements()).toEqual([]);
});
