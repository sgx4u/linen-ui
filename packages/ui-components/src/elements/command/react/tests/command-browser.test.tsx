import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { cn, conformanceOf } from "linen-ui";
import {
    commandDefinition,
    commandHintClassName,
} from "../../core/command-definition.js";
import { scrollAreaHintClassName } from "../../../scroll-area/core/scroll-area-definition.js";
import { draw, host as sheet } from "../../../../tests/core/draw.js";
import { mount } from "../../../../tests/mount.js";
import { KeyboardShortcut } from "../../../keyboard-shortcut/react/keyboard-shortcut.js";
import { CommandModule } from "../../../../modules/command-module/react/command-module.js";
import {
    CommandEmpty,
    CommandGroup,
    CommandGroupLabel,
    CommandInput,
    CommandItem,
    CommandList,
    Command,
    CommandSeparator,
} from "../command.js";

const actions = [
    { value: "old", label: "Old file", disabled: true },
    { value: "new", label: "New file", group: "File" },
    { value: "open", label: "Open file", group: "File" },
    { value: "theme", label: "Dark theme", keywords: ["night"] },
];

/** The option the keys of the field are on. */
function activeText(field: Element): string | null | undefined {
    const id = field.getAttribute("aria-activedescendant");

    return id === null ? null : document.getElementById(id)?.textContent;
}

test("the arrows go through the actions and Enter runs the one they are on, the first after each key typed", async () => {
    const onSelect = vi.fn();
    const { host } = mount(
        <CommandModule
            label="Commands"
            options={actions}
            onSelect={onSelect}
        />,
    );
    const field = page.getByRole("combobox", { name: "Commands" });
    const input = field.element() as HTMLInputElement;

    expect(input.placeholder).toBe("Search");
    expect(input.getAttribute("aria-expanded")).toBe("true");
    expect(input.getAttribute("aria-controls")).toBe(
        page.getByRole("listbox", { name: "Commands" }).element().id,
    );
    expect(activeText(input)).toBe("New file");
    expect(conformanceOf(commandDefinition).run({ root: host })).toEqual([]);

    await userEvent.click(field);
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    expect(activeText(input)).toBe("Dark theme");
    await userEvent.keyboard("{Enter}");
    expect(onSelect).toHaveBeenLastCalledWith(actions[3]);

    await userEvent.keyboard("file");
    expect(page.getByRole("option").all()).toHaveLength(3);
    expect(activeText(input)).toBe("New file");
    await userEvent.fill(field, "night");
    await userEvent.keyboard("{Enter}");
    expect(onSelect).toHaveBeenLastCalledWith(actions[3]);
    expect(onSelect).toHaveBeenCalledTimes(2);
});

test("a press runs an action but not a disabled one, and a search that finds none says so", async () => {
    const onSelect = vi.fn();
    mount(
        <CommandModule
            label="Commands"
            options={actions}
            onSelect={onSelect}
        />,
    );
    const field = page.getByRole("combobox", { name: "Commands" });

    (
        page.getByRole("option", { name: "Old file" }).element() as HTMLElement
    ).click();
    expect(onSelect).not.toHaveBeenCalled();
    await userEvent.click(page.getByRole("option", { name: "Open file" }));
    expect(onSelect).toHaveBeenLastCalledWith(actions[2]);

    await userEvent.fill(field, "zzz");
    // Said by a status that was there before, and drawn in the list.
    await expect
        .element(page.getByRole("status"))
        .toHaveTextContent("Nothing found");
    expect(field.element().hasAttribute("aria-activedescendant")).toBe(false);
    await userEvent.keyboard("{Enter}");
    expect(onSelect).toHaveBeenCalledOnce();
});

test("Parts composed by hand search and run the items", async () => {
    const onSelect = vi.fn();
    mount(
        <Command className="extra" data-kind="c" onSelect={onSelect}>
            <CommandInput aria-label="Commands" className="input-extra" />
            <CommandList aria-label="Actions">
                <CommandEmpty />
                <CommandGroup>
                    <CommandGroupLabel>File</CommandGroupLabel>
                    <CommandItem value="new">New file</CommandItem>
                </CommandGroup>
                <CommandSeparator className="rule-extra" />
                <CommandItem value="theme" keywords={["night"]}>
                    Dark theme
                </CommandItem>
            </CommandList>
        </Command>,
    );
    const field = page.getByRole("combobox", { name: "Commands" });
    expect(field.element().classList.contains("input-extra")).toBe(true);
    expect(document.querySelector(".extra")?.getAttribute("data-kind")).toBe("c");
    expect(document.querySelector(".rule-extra")).not.toBeNull();
    await expect
        .element(page.getByRole("group", { name: "File" }))
        .toBeVisible();

    await userEvent.type(field, "night{Enter}");
    expect(onSelect).toHaveBeenCalledWith(
        expect.objectContaining({ value: "theme" }),
    );
    expect(page.getByRole("group").all()).toHaveLength(0);
    expect(document.querySelector(".rule-extra")).toBeNull();

    await userEvent.type(field, "zzz");
    await expect.element(page.getByText("Nothing found").first()).toBeVisible();
});

test("a Part throws outside a Command", () => {
    expect(() => mount(<CommandList aria-label="A" />)).toThrow("CommandList must be inside a Command.");
});

test("preventDefault in your onKeyDown keeps an action from running", async () => {
    const onSelect = vi.fn();
    mount(
        <Command onSelect={onSelect}>
            <CommandInput
                aria-label="Kept"
                onKeyDown={(event) => {
                    event.preventDefault();
                }}
            />
            <CommandList aria-label="Kept">
                <CommandItem value="a">A</CommandItem>
            </CommandList>
        </Command>,
    );

    await userEvent.type(page.getByRole("combobox"), "{Enter}");
    expect(onSelect).not.toHaveBeenCalled();
});

test("an action further down the page does not move the page as it is drawn", () => {
    window.scrollTo(0, 0);
    mount(
        <div style={{ paddingTop: 3000 }}>
            <CommandModule
                label="Commands"
                options={actions}
                onSelect={vi.fn()}
            />
        </div>,
    );

    expect(document.documentElement.scrollHeight).toBeGreaterThan(3000);
    expect(window.scrollY).toBe(0);
});

test("the pieces stand in line, and the marked action is in view under the words of its group", async () => {
    const tree = (
        <Command onSelect={() => undefined}>
            <CommandInput aria-label="Commands" />
            <CommandList aria-label="Commands">
                <CommandGroup>
                    <CommandGroupLabel>File</CommandGroupLabel>
                    {[...Array(12).keys()].map((index) => (
                        <CommandItem key={index} value={String(index)}>
                            <svg />
                            File {index}
                            <KeyboardShortcut keys="alt+n" />
                        </CommandItem>
                    ))}
                </CommandGroup>
                <CommandSeparator />
                <CommandGroup>
                    <CommandGroupLabel>View</CommandGroupLabel>
                    <CommandItem value="theme">Theme</CommandItem>
                </CommandGroup>
            </CommandList>
        </Command>
    );
    const { host } = mount(tree);
    // The CSS of the classes is made from the markup, which has no fade over the
    // top edge before the list scrolls.
    const topHint = cn(
        scrollAreaHintClassName("top"),
        commandHintClassName("top"),
    );
    draw(`<div data-target>${host.innerHTML}<i class="${topHint}"></i></div>`);
    sheet.replaceChildren(host);
    /** The box of one piece. */
    const box = (selector: string): DOMRect =>
        (host.querySelector(selector) as Element).getBoundingClientRect();
    const slot = (name: string): DOMRect => box(`[data-slot=${name}]`);

    const field = slot("command-input-wrapper");
    const item = slot("option-item");
    expect(item.left).toBe(field.left);
    // This list scrolls, and its scrollbar takes some of the width.
    const { clientWidth } = host.querySelector("[role=listbox]") as Element;
    expect(item.width).toBe(clientWidth - 16);
    expect(slot("keyboard-shortcut").right).toBe(item.right - 8);
    expect(slot("command-separator").width).toBe(clientWidth);

    // The rule brings the same space above and below.
    const rule = slot("command-separator");
    const [first, second] = host.querySelectorAll("[data-slot=command-group]");
    expect(rule.top - first!.getBoundingClientRect().bottom).toBe(4);
    expect(second!.getBoundingClientRect().top - rule.bottom).toBe(4);

    await userEvent.click(page.getByRole("combobox", { name: "Commands" }));
    await userEvent.keyboard("{ArrowUp}");
    expect(box("[data-active]").bottom).toBeLessThanOrEqual(
        slot("command-list").bottom - 8,
    );
    await userEvent.keyboard("{ArrowUp>11/}");
    expect(box("[data-active]").top).toBeGreaterThanOrEqual(
        slot("command-group-label").bottom,
    );

    // The fades take no room, so nothing moves when one comes.
    const list = host.querySelector("[role=listbox]") as HTMLElement;
    list.scrollTop = 0;
    const height = list.scrollHeight;
    await expect
        .poll(
            () => host.querySelectorAll("[data-slot=scroll-area-hint]").length,
        )
        .toBe(1);
    list.scrollTop = 40;
    await expect
        .poll(
            () => host.querySelectorAll("[data-slot=scroll-area-hint]").length,
        )
        .toBe(2);
    expect(list.scrollHeight).toBe(height);
});

test("a long list fades the edges that hide actions, and a press on one scrolls", async () => {
    const { host } = mount(
        <Command onSelect={() => {}}>
            <CommandInput aria-label="Many" />
            <CommandList
                aria-label="Many"
                style={{ height: 100, overflow: "auto" }}
            >
                {Array.from({ length: 30 }, (_, index) => (
                    <CommandItem key={index} value={String(index)}>
                        Action {index}
                    </CommandItem>
                ))}
            </CommandList>
        </Command>,
    );
    const list = page.getByRole("listbox", { name: "Many" }).element();
    const hints = () => [
        ...host.querySelectorAll<HTMLElement>("[data-slot=scroll-area-hint]"),
    ];
    await expect.poll(() => hints().length).toBe(1);

    hints()[0]?.click();
    await expect.poll(() => hints().length).toBe(2);
    expect(list.scrollTop).toBeGreaterThan(0);

    await userEvent.fill(page.getByRole("combobox"), "Action 29");
    await expect.poll(() => hints().length).toBe(0);
});

test("Enter does not run an action that was disabled while the keys are on it", async () => {
    const onSelect = vi.fn();
    const view = (disabled: boolean) => (
        <Command onSelect={onSelect}>
            <CommandInput aria-label="Commands" />
            <CommandList aria-label="Commands">
                <CommandItem value="copy">Copy</CommandItem>
                <CommandItem value="update" disabled={disabled}>
                    Update all
                </CommandItem>
            </CommandList>
        </Command>
    );
    const { redraw } = mount(view(false));
    await userEvent.click(page.getByRole("combobox"));
    await userEvent.keyboard("{ArrowDown}{Enter}");
    expect(onSelect).toHaveBeenCalledOnce();

    redraw(view(true));
    await userEvent.keyboard("{Enter}");

    expect(onSelect).not.toHaveBeenCalledTimes(2);
});
