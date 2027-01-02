import { expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { TooltipModule } from "../tooltip-module.js";

test("contentProps reach the words", async () => {
    mount(
        <TooltipModule
            label="Help"
            openDelay={0}
            contentProps={{ className: "wide" }}
        >
            <button type="button">Info</button>
        </TooltipModule>,
    );

    await userEvent.hover(page.getByRole("button", { name: "Info" }));

    await expect.element(page.getByRole("tooltip")).toHaveClass("wide");
});
