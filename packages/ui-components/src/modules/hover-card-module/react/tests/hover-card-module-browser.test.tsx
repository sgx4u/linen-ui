import { expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { HoverCardModule } from "../hover-card-module.js";

test("contentProps reach the card", async () => {
    mount(
        <HoverCardModule
            label="ada"
            href="#ada"
            openDelay={0}
            contentProps={{ className: "narrow" }}
        >
            About Ada
        </HoverCardModule>,
    );

    await userEvent.hover(page.getByRole("link", { name: "ada" }));

    await expect.element(page.getByText("About Ada")).toHaveClass("narrow");
});
