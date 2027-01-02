import type { ReactElement } from "react";
import { afterEach, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { draw } from "../../../../tests/core/draw.js";
import { mount } from "../../../../tests/mount.js";
import { ContextMenuModule } from "../../../../modules/context-menu-module/react/context-menu-module.js";
import { DropdownMenuModule } from "../../../../modules/dropdown-menu-module/react/dropdown-menu-module.js";
import { SelectModule } from "../../../../modules/select-module/react/select-module.js";
import { popoverClassName } from "../../../popover/core/popover-definition.js";
import { DropdownMenuItem } from "../dropdown-menu-item.js";
import { DropdownMenuSub } from "../menu-items.js";

/** How many animations of an item have begun since the last test. */
let begun = 0;
const { animate } = Element.prototype;
Element.prototype.animate = function (...input) {
    if (this.matches("[role=menuitem], [role=none], [role=option]")) begun += 1;

    return animate.apply(this, input);
};

afterEach(() => {
    begun = 0;
});

const items = (
    <>
        <DropdownMenuItem>Copy</DropdownMenuItem>
        <DropdownMenuSub label="Share">
            <DropdownMenuItem>Link</DropdownMenuItem>
        </DropdownMenuSub>
    </>
);

/** Draws the tree, with the transition of a layer. */
function show(tree: ReactElement): HTMLElement {
    draw(`<div data-target><i hidden class="${popoverClassName()}"></i></div>`);

    return mount(tree).host;
}

test("a menu opens with all of its items at once, and one after another when asked to", async () => {
    show(<DropdownMenuModule label="Actions">{items}</DropdownMenuModule>);
    await userEvent.click(page.getByRole("button", { name: "Actions" }));
    expect(begun).toBe(0);
    await userEvent.keyboard("{Escape}");

    show(
        <DropdownMenuModule label="More" effects={["stagger"]}>
            {items}
        </DropdownMenuModule>,
    );
    await userEvent.click(page.getByRole("button", { name: "More" }));
    await expect.poll(() => begun).toBe(2);

    // The menu inside it has the effects of the menu around it.
    await userEvent.keyboard("{ArrowDown}{ArrowRight}");
    await expect.poll(() => begun).toBe(3);
});

test("a ContextMenu takes the effects too", async () => {
    const host = show(
        <ContextMenuModule label="File" items={items} effects={["stagger"]}>
            <p>report.pdf</p>
        </ContextMenuModule>,
    );
    await userEvent.click(host.querySelector("p") as Element, {
        button: "right",
    });

    await expect.poll(() => begun).toBe(2);
});

test("a Select takes the effects too, but not with a long list", async () => {
    const options = [...Array(101).keys()].map(String);
    show(
        <>
            <SelectModule
                aria-label="Short"
                options={["Tea", "Milk"]}
                effects={["stagger"]}
            />
            <SelectModule
                aria-label="Long"
                options={options}
                effects={["stagger"]}
            />
        </>,
    );

    await userEvent.click(page.getByRole("combobox", { name: "Short" }));
    await expect.poll(() => begun).toBe(2);
    await userEvent.keyboard("{Escape}");
    await userEvent.click(page.getByRole("combobox", { name: "Long" }));
    await expect
        .element(page.getByRole("option", { name: "0" }).first())
        .toBeVisible();
    expect(begun).toBe(2);
});
