import { Activity, type ReactElement } from "react";
import { expect, test } from "vitest";
import { page } from "vitest/browser";
import { DialogModule } from "../../modules/dialog-module/react/dialog-module.js";
import { DropdownMenuModule } from "../../modules/dropdown-menu-module/react/dropdown-menu-module.js";
import { PopoverModule } from "../../modules/popover-module/react/popover-module.js";
import { mount } from "../mount.js";

test.each<[string, "dialog" | "menu", ReactElement]>([
    ["Popover", "dialog", <PopoverModule title="Filters" defaultOpen />],
    ["Dialog", "dialog", <DialogModule title="Filters" defaultOpen />],
    [
        "DropdownMenu",
        "menu",
        <DropdownMenuModule
            label="Filters"
            items={[{ value: "copy", content: "Copy" }]}
            defaultOpen
        />,
    ],
])(
    "a %s that was open is still open after its page was hidden and comes back",
    async (_name, role, layer) => {
        /** The page, hidden as a router hides one that the user has left. */
        const pageThatIs = (mode: "visible" | "hidden"): ReactElement => (
            <Activity mode={mode}>{layer}</Activity>
        );
        const { redraw } = mount(pageThatIs("visible"));
        const shown = page.getByRole(role);
        await expect.element(shown).toBeVisible();

        redraw(pageThatIs("hidden"));
        await expect.poll(() => shown.query()).toBeNull();

        redraw(pageThatIs("visible"));
        await expect.element(shown).toBeVisible();
    },
);
