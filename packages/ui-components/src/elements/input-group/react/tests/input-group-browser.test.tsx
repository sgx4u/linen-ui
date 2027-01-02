import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { conformanceOf } from "linen-ui";
import { inputGroupDefinition } from "../../core/input-group-definition.js";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import { Checkbox } from "../../../checkbox/react/checkbox.js";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from "../../../dropdown-menu/react/dropdown-menu.js";
import { DropdownMenuItem } from "../../../dropdown-menu/react/dropdown-menu-item.js";
import { DropdownMenuLabel } from "../../../dropdown-menu/react/menu-items.js";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "../../../popover/react/popover.js";
import { Textarea } from "../../../textarea/react/textarea.js";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
    InputGroupTextarea,
} from "../input-group.js";

test("a press on words in a layer of an addon leaves the layer open", async () => {
    mount(
        <InputGroup>
            <InputGroupAddon>
                <Popover>
                    <PopoverTrigger>Filters</PopoverTrigger>
                    <PopoverContent aria-label="Filters">
                        <p>Show only</p>
                        <Checkbox label="Drafts" />
                    </PopoverContent>
                </Popover>
                <DropdownMenu>
                    <DropdownMenuTrigger>Model</DropdownMenuTrigger>
                    <DropdownMenuContent>
                        <DropdownMenuLabel>82K used</DropdownMenuLabel>
                        <DropdownMenuItem>Large</DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </InputGroupAddon>
            <InputGroupInput aria-label="Search" />
        </InputGroup>,
    );
    const field = page.getByRole("textbox", { name: "Search" }).element();

    await userEvent.click(page.getByRole("button", { name: "Filters" }));
    for (const words of ["Show only", "Drafts"]) {
        await userEvent.click(page.getByText(words));
        expect(document.activeElement).not.toBe(field);
        await expect
            .element(page.getByRole("dialog", { name: "Filters" }))
            .toBeVisible();
    }
    expect(
        page.getByRole("checkbox", { name: "Drafts" }).element(),
    ).toHaveProperty("checked", true);
    await userEvent.keyboard("{Escape}");

    await userEvent.click(page.getByRole("button", { name: "Model" }));
    await userEvent.click(page.getByText("82K used"));
    expect(document.activeElement).not.toBe(field);
    await expect.element(page.getByRole("menu")).toBeVisible();
});

test("a group in a Popover still takes a press on its addon", async () => {
    mount(
        <Popover defaultOpen>
            <PopoverTrigger>Weigh</PopoverTrigger>
            <PopoverContent aria-label="Weight">
                <InputGroup>
                    <InputGroupInput aria-label="Amount" />
                    <InputGroupAddon place="end">kg</InputGroupAddon>
                </InputGroup>
            </PopoverContent>
        </Popover>,
    );
    (document.activeElement as HTMLElement).blur();

    await userEvent.click(page.getByText("kg"));

    expect(document.activeElement).toBe(
        page.getByRole("textbox", { name: "Amount" }).element(),
    );
});

test("a growing textarea shows its rows, and one line without them", async () => {
    mount(
        <>
            <Textarea aria-label="Alone" rows={4} />
            <InputGroup>
                <InputGroupTextarea aria-label="Four" rows={4} />
            </InputGroup>
            <InputGroup>
                <InputGroupTextarea aria-label="Plain" />
            </InputGroup>
            <InputGroup>
                <InputGroupTextarea aria-label="Fixed" rows={1} resize="none" />
            </InputGroup>
        </>,
    );
    await stylePage();
    const heightOf = (name: string): number =>
        page.getByRole("textbox", { name }).element().getBoundingClientRect()
            .height;

    expect(heightOf("Four")).toBe(heightOf("Alone"));
    expect(heightOf("Plain")).toBe(36);
    expect(heightOf("Fixed")).toBe(36);
});

test("a press beside the field moves the focus to it, and not from a control inside", async () => {
    const onClick = vi.fn();
    const { host } = mount(
        <InputGroup>
            <InputGroupAddon>
                <input type="checkbox" aria-label="Exact" />
                <select aria-label="Scheme">
                    <option>https</option>
                </select>
                <button type="button" onClick={onClick}>
                    Clear
                </button>
            </InputGroupAddon>
            <InputGroupAddon place="end">kg</InputGroupAddon>
            <InputGroupInput aria-label="Weight" className="extra" />
        </InputGroup>,
    );
    const field = page.getByRole("textbox", { name: "Weight" });

    await userEvent.click(page.getByRole("button", { name: "Clear" }));
    expect(onClick).toHaveBeenCalledOnce();
    expect(document.activeElement).not.toBe(field.element());
    const select = page.getByRole("combobox", { name: "Scheme" });
    await userEvent.click(select);
    expect(document.activeElement).toBe(select.element());

    await userEvent.click(page.getByText("kg"));
    expect(document.activeElement).toBe(field.element());
    expect(field.element().classList.contains("extra")).toBe(true);
    expect(page.getByRole("group").all()).toHaveLength(1);
    expect(conformanceOf(inputGroupDefinition).run({ root: host })).toEqual([]);
});

test("a textarea is the field too, and it says itself that its value is wrong", async () => {
    mount(
        <InputGroup state="danger" size="lg" variant="filled">
            <InputGroupTextarea
                aria-label="Message"
                state="danger"
                className="extra"
            />
            <InputGroupAddon place="bottom">120 left</InputGroupAddon>
        </InputGroup>,
    );
    const field = page.getByRole("textbox", { name: "Message" });

    await userEvent.click(page.getByText("120 left"));

    expect(document.activeElement).toBe(field.element());
    expect(field.element().getAttribute("aria-invalid")).toBe("true");
    expect(field.element().classList.contains("extra")).toBe(true);
});

test("an addon with no field beside it takes a press and does nothing", async () => {
    mount(<InputGroupAddon>alone</InputGroupAddon>);

    await userEvent.click(page.getByText("alone"));

    expect(document.activeElement).toBe(document.body);
});

test("a Part takes a class and a native Prop, and a press can be refused", async () => {
    const onClick = vi.fn((event: MouseEvent) => {
        event.preventDefault();
    });
    const { host } = mount(
        <InputGroup aria-label="Price" className="rounded-full">
            <InputGroupAddon
                id="unit"
                className="italic"
                onClick={(event) => {
                    onClick(event.nativeEvent);
                    event.preventDefault();
                }}
            >
                rupees
            </InputGroupAddon>
            <InputGroupInput aria-label="Amount" />
        </InputGroup>,
    );

    await userEvent.click(page.getByText("rupees"));

    expect(onClick).toHaveBeenCalledOnce();
    expect(document.activeElement).toBe(document.body);
    expect(host.querySelector("#unit.italic")).not.toBeNull();
    expect(
        page.getByRole("group", { name: "Price" }).element().className,
    ).toContain("rounded-full");
});

test("the field and the words beside it take the size of the group", () => {
    const { host } = mount(
        <>
            <InputGroup size="xs">
                <InputGroupAddon>kg</InputGroupAddon>
                <InputGroupInput aria-label="Weight" />
            </InputGroup>
            <InputGroup size="xl">
                <InputGroupTextarea aria-label="Message" />
            </InputGroup>
            <InputGroupInput aria-label="Alone" />
        </>,
    );
    const addon = host.querySelector("[data-slot=input-group-addon]");

    const classesOf = (name: string): DOMTokenList =>
        page.getByRole("textbox", { name }).element().classList;
    expect(classesOf("Weight").contains("text-xs")).toBe(true);
    expect(classesOf("Message").contains("text-lg")).toBe(true);
    expect(classesOf("Alone").contains("text-sm")).toBe(true);
    // The words follow the group, which has the size.
    expect(addon?.className).not.toMatch(/\btext-(xs|sm|base|lg)\b/);
    expect(addon?.parentElement?.classList.contains("text-xs")).toBe(true);
});

test("the group fades for its own field and not for a button beside it", () => {
    const { host } = mount(
        <>
            <InputGroup>
                <InputGroupInput aria-label="Name" />
                <InputGroupAddon place="end">
                    <button type="button" disabled>
                        Clear
                    </button>
                </InputGroupAddon>
            </InputGroup>
            <InputGroup>
                <InputGroupInput aria-label="Address" disabled />
            </InputGroup>
        </>,
    );
    const faded = [...host.querySelectorAll("[data-slot=input-group]")].map(
        (group) => {
            const variant = /has-\[(\S+)\]:opacity-50/.exec(group.className);

            return group.matches(`:has(${variant?.[1] ?? ""})`);
        },
    );

    expect(faded).toEqual([false, true]);
});
