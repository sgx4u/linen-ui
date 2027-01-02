import { act, type MouseEvent } from "react";
import { expect, onTestFinished, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { draw, host } from "../../../../tests/core/draw.js";
import { mount } from "../../../../tests/mount.js";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from "../dropdown-menu.js";
import { DropdownMenuItem } from "../dropdown-menu-item.js";
import { DropdownMenuSub } from "../menu-items.js";

/** Moves the pointer to a point of the window. */
function point(x: number, y: number, type = "pointermove"): Element {
    const under = document.elementFromPoint(x, y) as Element;
    act(() => {
        under.dispatchEvent(
            new PointerEvent(type, {
                bubbles: true,
                pointerType: "mouse",
                clientX: x,
                clientY: y,
            }),
        );
    });

    return under;
}

test.each(["ltr", "rtl"])(
    "in %s the pointer goes to a submenu over the other items without reaching them",
    async (dir) => {
        document.documentElement.dir = dir;
        onTestFinished(() => {
            document.documentElement.dir = "";
        });
        mount(
            <DropdownMenu>
                <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
                <DropdownMenuContent>
                    <DropdownMenuSub label="Share">
                        {["One", "Two", "Three", "Four", "Five", "Six"].map(
                            (name) => (
                                <DropdownMenuItem key={name}>
                                    {name}
                                </DropdownMenuItem>
                            ),
                        )}
                    </DropdownMenuSub>
                    <DropdownMenuItem>Rename</DropdownMenuItem>
                    <DropdownMenuItem>Delete</DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>,
        );
        const trigger = page.getByRole("button", { name: "Actions" });
        const item = page.getByRole("menuitem", { name: "Share" });
        const last = page.getByRole("menuitem", { name: "Six" });
        // Opened once for the CSS of its classes, which moves the items.
        await userEvent.click(trigger);
        await userEvent.click(item);
        await expect.element(last).toBeVisible();
        act(() => {
            draw(document.body.innerHTML);
            host.replaceChildren();
        });
        await userEvent.keyboard("{Escape}{Escape}");
        await userEvent.click(trigger);
        await userEvent.hover(item);
        await expect.element(last).toBeVisible();
        await new Promise((resolve) => {
            setTimeout(resolve, 400);
        });

        const box = item.element().getBoundingClientRect();
        const beside = page
            .getByRole("menuitem", { name: "Rename" })
            .element()
            .getBoundingClientRect();
        /** A place so far from the side of a box that faces the submenu. */
        const inFrom = ({ left, right }: DOMRect, far: number): number =>
            dir === "rtl" ? left + far : right - far;
        point(inFrom(box, 40), box.top + box.height / 2);

        // On its way down to the end of the submenu, it is over the item below.
        const over = document.elementFromPoint(
            inFrom(beside, 4),
            beside.top + 4,
        );
        expect(over?.getAttribute("data-slot")).toBe("dropdown-menu-bridge");
        // Straight down is no way to the submenu.
        expect(
            document.elementFromPoint(inFrom(box, 60), beside.top + 10)
                ?.textContent,
        ).toBe("Rename");

        // One that stays over the item means that one.
        point(inFrom(beside, 4), beside.top + 4, "pointerover");
        await expect
            .poll(
                () =>
                    document.elementFromPoint(inFrom(beside, 4), beside.top + 4)
                        ?.textContent,
            )
            .toBe("Rename");
    },
);

test("a press on the way to a submenu is one on its item, whose onClick runs first", async () => {
    const onClick = vi.fn((event: MouseEvent) => {
        event.preventDefault();
    });
    const onMenuClick = vi.fn();
    mount(
        <DropdownMenu defaultOpen>
            <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
            <DropdownMenuContent onClick={onMenuClick}>
                <DropdownMenuItem>Copy</DropdownMenuItem>
                <DropdownMenuSub label="Share" onClick={onClick}>
                    <DropdownMenuItem>Mail</DropdownMenuItem>
                </DropdownMenuSub>
            </DropdownMenuContent>
        </DropdownMenu>,
    );
    const copy = page.getByRole("menuitem", { name: "Copy" });
    await expect.element(copy).toHaveFocus();
    await userEvent.hover(page.getByRole("menuitem", { name: "Share" }));
    await expect
        .element(page.getByRole("menuitem", { name: "Mail" }))
        .toBeVisible();

    act(() => {
        document
            .querySelector<HTMLElement>("[data-slot=dropdown-menu-bridge]")
            ?.click();
    });

    expect(onClick).toHaveBeenCalledOnce();
    expect(onMenuClick).toHaveBeenCalledOnce();
    await expect.element(copy).toHaveFocus();
});
