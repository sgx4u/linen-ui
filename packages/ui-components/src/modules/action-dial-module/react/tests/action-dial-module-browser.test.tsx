import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { ActionDialItem, ActionDialModule } from "../action-dial-module.js";

test("items draw the actions, and triggerProps and contentProps reach the Parts", async () => {
    const onClick = vi.fn();
    mount(
        <ActionDialModule
            label="Create"
            items={[{ label: "New page", content: "P", onClick }]}
            triggerProps={{ className: "round" }}
            contentProps={{ className: "list" }}
        />,
    );
    const button = page.getByRole("button", { name: "Create" });

    await expect.element(button).toHaveClass("round");
    await userEvent.click(button);
    await expect.element(page.getByRole("list")).toHaveClass("list");
    await userEvent.click(page.getByRole("button", { name: "New page" }));

    expect(onClick).toHaveBeenCalledOnce();
});

test("an icon left out by a condition is the plus", () => {
    const { host } = mount(
        <ActionDialModule label="Create" icon={false} items={[]} />,
    );

    expect(host.querySelector("button svg")).not.toBeNull();
});

test("the icon, the position and the Props of an ActionDial reach the Parts, and children come after the items", async () => {
    mount(
        <ActionDialModule
            label="Create"
            icon={<b>I</b>}
            position="top-start"
            direction="down"
            offset={8}
            openOnHover={false}
            closeOnEscape={false}
            items={[{ label: "First", content: "1" }]}
        >
            <ActionDialItem label="Second">2</ActionDialItem>
        </ActionDialModule>,
    );
    const button = page.getByRole("button", { name: "Create" });
    const root = button.element().parentElement!;

    expect(button.element().textContent).toBe("I");
    expect([...root.classList]).toContain("top-(--action-dial-offset)");
    expect(root.style.getPropertyValue("--action-dial-offset")).toBe("8px");

    await userEvent.click(button);
    await userEvent.keyboard("{Escape}");
    const list = page.getByRole("list", { name: "Create" }).element();
    expect([...list.classList]).toContain("flex-col");
    expect(
        [...list.querySelectorAll("button")].map((item) => item.ariaLabel),
    ).toEqual(["First", "Second"]);
});

test("a link shows the whole of its first character", async () => {
    const { host } = mount(
        <ActionDialModule
            label="Country"
            links={["🇮🇳 India", "Nepal"]}
            hrefs={["/in", "/np"]}
        />,
    );
    await userEvent.click(page.getByRole("button", { name: "Country" }));

    expect(
        [...host.querySelectorAll("a")].map((link) => link.textContent),
    ).toEqual(["🇮🇳", "N"]);
});

test("links with one name go away with their data", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const view = (names: readonly string[]) => (
        <ActionDialModule
            label="Create"
            defaultOpen
            links={names}
            hrefs={names.map(() => "#")}
        />
    );
    const { host, redraw } = mount(view(["Web", "Web"]));
    redraw(view(["Shop"]));

    expect(
        [...host.querySelectorAll("a")].map((link) => link.ariaLabel),
    ).toEqual(["Shop"]);
    expect(spy).not.toHaveBeenCalled();
    spy.mockRestore();
});

test("a link with an empty address leads to no page", () => {
    const { host } = mount(
        <ActionDialModule
            label="Create"
            defaultOpen
            links={["Page", "Web"]}
            hrefs={["", "#web"]}
        />,
    );

    expect(
        [...host.querySelectorAll("a")].map((link) =>
            link.getAttribute("href"),
        ),
    ).toEqual([null, "#web"]);
});

test("the arrow keys pass over a link with no address", async () => {
    mount(
        <ActionDialModule
            label="Go"
            openOnHover={false}
            links={["Page", "Web", "Shop"]}
            hrefs={["", "#web"]}
            items={[{ label: "Print", content: "P" }]}
        />,
    );
    await userEvent.click(page.getByRole("button", { name: "Go" }));

    await userEvent.keyboard("{ArrowUp}");
    expect(document.activeElement?.ariaLabel).toBe("Web");
    await userEvent.keyboard("{ArrowUp}");
    expect(document.activeElement?.ariaLabel).toBe("Print");
});
