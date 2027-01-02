import { act } from "react";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { DropdownMenuItem } from "../../../../elements/dropdown-menu/react/dropdown-menu-item.js";
import { ContextMenuModule } from "../context-menu-module.js";

test("triggerProps reach the area and contentProps the menu", async () => {
    mount(
        <ContextMenuModule
            label="File"
            items={<DropdownMenuItem>Rename</DropdownMenuItem>}
            triggerProps={{ className: "area" }}
            contentProps={{ className: "wide" }}
        >
            report.pdf
        </ContextMenuModule>,
    );
    const area = page.getByText("report.pdf");

    await expect.element(area).toHaveClass("area");
    await userEvent.click(area, { button: "right" });

    await expect.element(page.getByRole("menu")).toHaveClass("wide");
});

test("a press on an item is no press on the area", async () => {
    const onClick = vi.fn();
    mount(
        <ContextMenuModule
            label="File"
            items={<DropdownMenuItem>Rename</DropdownMenuItem>}
            triggerProps={{ onClick }}
        >
            report.pdf
        </ContextMenuModule>,
    );
    await userEvent.click(page.getByText("report.pdf"), { button: "right" });
    await userEvent.click(page.getByRole("menuitem", { name: "Rename" }));

    expect(onClick).not.toHaveBeenCalled();
});

test("links with one name go away with their data", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const view = (names: readonly string[]) => (
        <ContextMenuModule
            label="File"
            links={names}
            hrefs={names.map(() => "#")}
        >
            report.pdf
        </ContextMenuModule>
    );
    const { redraw } = mount(view(["Web", "Web"]));
    await act(() =>
        userEvent.click(page.getByText("report.pdf"), { button: "right" }),
    );
    expect(page.getByRole("menuitem").elements()).toHaveLength(2);
    redraw(view(["Shop"]));

    expect(
        page
            .getByRole("menuitem")
            .elements()
            .map((item) => item.textContent),
    ).toEqual(["Shop"]);
    expect(spy).not.toHaveBeenCalled();
    spy.mockRestore();
});

test("a link with an empty address leads to no page", async () => {
    mount(
        <ContextMenuModule
            label="File"
            links={["Rename", "Web"]}
            hrefs={["", "#web"]}
        >
            report.pdf
        </ContextMenuModule>,
    );
    await userEvent.click(page.getByText("report.pdf"), { button: "right" });

    expect(
        page
            .getByRole("menuitem")
            .elements()
            .map((item) => item.getAttribute("href")),
    ).toEqual([null, "#web"]);
});
