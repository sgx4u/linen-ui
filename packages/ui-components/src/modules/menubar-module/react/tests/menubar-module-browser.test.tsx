import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { DropdownMenuItem } from "../../../../elements/dropdown-menu/react/dropdown-menu-item.js";
import { MenubarMenuModule, MenubarModule } from "../menubar-module.js";

/** An item or a button of a name. */
const item = (name: string) =>
    page.getByRole("menuitem", { name, exact: true });

test("it draws its menus in order before the children, and a button opens its items", async () => {
    mount(
        <MenubarModule
            label="Editor"
            items={[
                {
                    label: "File",
                    content: <DropdownMenuItem>New file</DropdownMenuItem>,
                },
                {
                    label: "Edit",
                    content: <DropdownMenuItem>Undo</DropdownMenuItem>,
                    triggerProps: { disabled: true },
                },
            ]}
        >
            <MenubarMenuModule
                label="Help"
                contentProps={{ "aria-label": "Help links" }}
            >
                <DropdownMenuItem>Documentation</DropdownMenuItem>
            </MenubarMenuModule>
        </MenubarModule>,
    );
    const bar = page.getByRole("menubar", { name: "Editor" }).element();

    expect(
        [...bar.querySelectorAll("button[aria-haspopup]")].map(
            (button) => button.textContent,
        ),
    ).toEqual(["File", "Edit", "Help"]);
    await expect.element(item("Edit")).toBeDisabled();

    await userEvent.click(item("File"));
    await expect.element(item("New file")).toBeVisible();
    await userEvent.keyboard("{Escape}");

    await userEvent.click(item("Help"));
    await expect
        .element(page.getByRole("menu", { name: "Help links" }))
        .toBeVisible();
});

test("without items it has its children only", () => {
    const { host } = mount(<MenubarModule label="Editor" />);

    expect(host.querySelectorAll("button")).toHaveLength(0);
});

test("menus with one name go away with their data", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const view = (names: readonly string[]) => (
        <MenubarModule
            label="Editor"
            items={names.map((label) => ({ label, content: null }))}
        />
    );
    const { host, redraw } = mount(view(["Web", "Web"]));
    redraw(view(["Shop"]));

    expect(host.textContent).toBe("Shop");
    expect(spy).not.toHaveBeenCalled();
    spy.mockRestore();
});
