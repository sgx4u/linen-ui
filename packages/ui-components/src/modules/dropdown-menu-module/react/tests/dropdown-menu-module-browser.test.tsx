import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { DropdownMenuItem } from "../../../../elements/dropdown-menu/react/dropdown-menu-item.js";
import { DropdownMenuModule } from "../dropdown-menu-module.js";

test("items draw the actions, labels and lines, before the children", async () => {
    const onSelect = vi.fn();
    mount(
        <DropdownMenuModule
            label="Actions"
            triggerProps={{ className: "wide" }}
            contentProps={{ className: "list" }}
            items={[
                { value: "file", type: "label", content: "File" },
                { value: "copy", content: "Copy", onSelect },
                { value: "line", type: "separator" },
            ]}
        >
            <DropdownMenuItem>Last</DropdownMenuItem>
        </DropdownMenuModule>,
    );
    const button = page.getByRole("button", { name: "Actions" });

    await expect.element(button).toHaveClass("wide");
    await userEvent.click(button);
    const menu = page.getByRole("menu").element();
    expect(menu.className).toContain("list");
    expect(menu.textContent).toBe("FileCopyLast");
    await expect.element(page.getByRole("separator")).toBeInTheDocument();
    await userEvent.click(page.getByRole("menuitem", { name: "Copy" }));

    expect(onSelect).toHaveBeenCalledOnce();
});
