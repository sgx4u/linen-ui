import { useState, type ReactElement } from "react";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from "../dropdown-menu.js";
import {
    DropdownMenuCheckboxItem,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
} from "../menu-choices.js";
import { DropdownMenuLabel, DropdownMenuShortcut } from "../menu-items.js";

/** A checkbox item of a name. */
const box = (name: string) => page.getByRole("menuitemcheckbox", { name });

/** A radio item of a name. */
const radio = (name: string) => page.getByRole("menuitemradio", { name });

/** The menus on the page. */
const menus = (): HTMLElement[] => [
    ...document.querySelectorAll<HTMLElement>("[role=menu]"),
];

test("the keys reach the items, and a choice keeps the menu open", async () => {
    const onCheckedChange = vi.fn();
    const onValueChange = vi.fn();
    /** A menu whose choices the app keeps. */
    function View(): ReactElement {
        const [ruler, setRuler] = useState(false);
        const [theme, setTheme] = useState("light");

        return (
            <DropdownMenu>
                <DropdownMenuTrigger>View</DropdownMenuTrigger>
                <DropdownMenuContent>
                    <DropdownMenuCheckboxItem
                        className="custom"
                        checked={ruler}
                        onCheckedChange={(checked) => {
                            setRuler(checked);
                            onCheckedChange(checked);
                        }}
                    >
                        Ruler
                    </DropdownMenuCheckboxItem>
                    <DropdownMenuCheckboxItem disabled checked>
                        Grid
                    </DropdownMenuCheckboxItem>
                    <DropdownMenuRadioGroup
                        label="Theme"
                        value={theme}
                        onValueChange={(value) => {
                            setTheme(value);
                            onValueChange(value);
                        }}
                    >
                        <DropdownMenuRadioItem value="light">
                            Light
                        </DropdownMenuRadioItem>
                        <DropdownMenuRadioItem value="dark">
                            Dark
                        </DropdownMenuRadioItem>
                    </DropdownMenuRadioGroup>
                    <DropdownMenuRadioGroup>
                        <DropdownMenuLabel>Size</DropdownMenuLabel>
                        <DropdownMenuRadioItem value="small">
                            Small
                        </DropdownMenuRadioItem>
                    </DropdownMenuRadioGroup>
                </DropdownMenuContent>
            </DropdownMenu>
        );
    }
    mount(<View />);
    await userEvent.click(page.getByRole("button", { name: "View" }));

    await expect.element(box("Ruler")).toHaveFocus();
    expect(box("Ruler").element().className).toContain("custom");
    expect(box("Ruler").element().getAttribute("aria-checked")).toBe("false");
    expect(box("Ruler").element().querySelector("svg")).toBeNull();
    await userEvent.keyboard("{Enter}");
    expect(onCheckedChange).toHaveBeenLastCalledWith(true);
    expect(box("Ruler").element().getAttribute("aria-checked")).toBe("true");
    expect(box("Ruler").element().querySelector("svg")).not.toBeNull();
    await userEvent.keyboard(" ");
    expect(onCheckedChange).toHaveBeenLastCalledWith(false);
    expect(box("Grid").element().getAttribute("aria-checked")).toBe("true");

    await expect
        .element(page.getByRole("group", { name: "Theme" }))
        .toBeInTheDocument();
    await expect
        .element(page.getByRole("group", { name: "Size" }))
        .toBeInTheDocument();
    await userEvent.keyboard("{ArrowDown}");
    await expect.element(radio("Light")).toHaveFocus();
    await userEvent.keyboard("d");
    await expect.element(radio("Dark")).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith("dark");
    expect(radio("Dark").element().getAttribute("aria-checked")).toBe("true");
    expect(radio("Light").element().getAttribute("aria-checked")).toBe("false");
    await userEvent.keyboard("{End}");
    await expect.element(radio("Small")).toHaveFocus();
    // Without a value of the app nothing is chosen.
    await userEvent.keyboard("{Enter}");
    expect(radio("Small").element().getAttribute("aria-checked")).toBe("false");
    expect(menus()).toHaveLength(1);
});

test("the parent holds the choice, and an item can close the menu", async () => {
    const onCheckedChange = vi.fn();
    const onValueChange = vi.fn();
    mount(
        <DropdownMenu>
            <DropdownMenuTrigger>View</DropdownMenuTrigger>
            <DropdownMenuContent>
                <DropdownMenuCheckboxItem
                    checked
                    onCheckedChange={onCheckedChange}
                    onClick={(event) => {
                        if (event.shiftKey) event.preventDefault();
                    }}
                >
                    Ruler
                </DropdownMenuCheckboxItem>
                <DropdownMenuRadioGroup
                    label="Theme"
                    value="light"
                    onValueChange={onValueChange}
                >
                    <DropdownMenuRadioItem value="dark" keepOpen={false}>
                        Dark
                    </DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
            </DropdownMenuContent>
        </DropdownMenu>,
    );
    await userEvent.click(page.getByRole("button", { name: "View" }));
    await userEvent.keyboard("{Shift>}{Enter}{/Shift}");
    expect(onCheckedChange).not.toHaveBeenCalled();
    await userEvent.click(box("Ruler"));
    expect(onCheckedChange).toHaveBeenLastCalledWith(false);
    expect(box("Ruler").element().getAttribute("aria-checked")).toBe("true");

    await userEvent.click(radio("Dark"));
    expect(onValueChange).toHaveBeenLastCalledWith("dark");
    await expect.poll(menus).toHaveLength(0);
});

test("a radio item outside a group, and an item outside a menu, throw", () => {
    expect(() => mount(<DropdownMenuRadioItem value="a" />)).toThrow("DropdownMenuRadioItem must be inside a DropdownMenuRadioGroup.");
    expect(() => mount(<DropdownMenuCheckboxItem />)).toThrow("must be inside a menu.");
});

test("a chosen item has a check mark at its end, after its shortcut", () => {
    mount(
        <DropdownMenu defaultOpen>
            <DropdownMenuTrigger>View</DropdownMenuTrigger>
            <DropdownMenuContent>
                <DropdownMenuRadioGroup label="Theme" value="dark">
                    <DropdownMenuRadioItem value="light">
                        Light
                    </DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="dark">
                        Dark
                        <DropdownMenuShortcut>Ctrl D</DropdownMenuShortcut>
                    </DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
                <DropdownMenuCheckboxItem checked>
                    Ruler
                </DropdownMenuCheckboxItem>
            </DropdownMenuContent>
        </DropdownMenu>,
    );
    const marks = [...document.querySelectorAll("[role=menu] button")].map(
        (button) => button.lastElementChild?.querySelector(".lucide-check"),
    );

    expect(marks.map(Boolean)).toEqual([false, true, true]);
});
