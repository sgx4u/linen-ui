import { act, createRef, useState, type ReactElement } from "react";
import { expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from "../../../../elements/collapsible/react/collapsible.js";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from "../../../../elements/dropdown-menu/react/dropdown-menu.js";
import { DropdownMenuItem } from "../../../../elements/dropdown-menu/react/dropdown-menu-item.js";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "../../../../elements/popover/react/popover.js";
import {
    SelectionArea,
    SelectionAreaItem,
} from "../../../../elements/selection-area/react/selection-area.js";
import {
    TreeItem,
    TreeItemContent,
    TreeItemTrigger,
} from "../../../../elements/tree-view/react/tree-item.js";
import { TreeView } from "../../../../elements/tree-view/react/tree-view.js";
import { ActionDialModule } from "../../../action-dial-module/react/action-dial-module.js";
import { AutoCompleteModule } from "../../../auto-complete-module/react/auto-complete-module.js";
import { CommandModule } from "../../../command-module/react/command-module.js";
import { DatePickerModule } from "../../../date-time-picker-module/react/date-picker-module.js";
import { InlineCitation } from "../../../inline-citation/react/inline-citation.js";
import { SelectModule } from "../../../select-module/react/select-module.js";
import { ActionBar, ActionBarClose, ActionBarCount } from "../action-bar.js";

/** A button that selects, and the bar for what is selected. */
function Files(): ReactElement {
    const [count, setCount] = useState(0);

    return (
        <>
            <button type="button" id="pick" onClick={() => setCount(count + 1)}>
                Pick
            </button>
            <ActionBar
                label="Files"
                open={count > 0}
                onOpenChange={() => setCount(0)}
            >
                <ActionBarCount>{count} selected</ActionBarCount>
                <button type="button">Move</button>
                <ActionBarClose />
            </ActionBar>
        </>
    );
}

/** Mounts the files and gives what the bar holds. */
function drawn() {
    const { host } = mount(<Files />);
    const pick = host.querySelector("#pick") as HTMLButtonElement;

    return {
        pick,
        bar: () =>
            document.querySelector("[data-slot=action-bar]") as HTMLElement,
        status: () => document.querySelector("[role=status]")?.textContent,
    };
}

test("opens without taking focus, says the count, and Escape closes it", async () => {
    const { pick, bar, status } = drawn();
    expect(bar().dataset["state"]).toBe("closed");
    expect(bar().parentElement).toBe(document.body);

    await act(() => userEvent.click(pick));
    expect(bar().dataset["state"]).toBe("open");
    expect(document.activeElement).toBe(pick);
    await vi.waitFor(() => {
        expect(status()).toBe("1 selected");
    });

    await act(() => userEvent.keyboard("{Escape}"));
    expect(bar().dataset["state"]).toBe("closed");
    expect(status()).toBe("");
});

test("a close from inside gives focus back", async () => {
    const { pick, bar } = drawn();
    await act(() => userEvent.click(pick));

    await act(() => userEvent.keyboard("{Tab}"));
    const close = document.querySelector("[aria-label='Clear selection']") as HTMLElement;
    // The bar is at the end of the body, one Tab after the button.
    expect(bar().contains(document.activeElement)).toBe(true);
    await act(() => userEvent.keyboard("{End}{Enter}"));

    expect(close.closest("[data-state]")).not.toBeNull();
    expect(bar().dataset["state"]).toBe("closed");
    expect(document.activeElement).toBe(pick);
});

test("Escape that a layer or another handler used leaves the bar open", async () => {
    const onOpenChange = vi.fn();
    mount(
        <>
            <div role="menu" tabIndex={0}>
                Menu
            </div>
            <input onKeyDown={(event) => event.preventDefault()} />
            <ActionBar label="Files" onOpenChange={onOpenChange}>
                <button type="button">Move</button>
            </ActionBar>
        </>,
    );

    (document.querySelector("[role=menu]") as HTMLElement).focus();
    await act(() => userEvent.keyboard("{Escape}"));
    (document.querySelector("input") as HTMLInputElement).focus();
    await act(() => userEvent.keyboard("{Escape}"));
    expect(onOpenChange).not.toHaveBeenCalled();
});

test("a Close with words of its own is named by them, and runs your onClick", async () => {
    const onClick = vi.fn();
    const onFocus = vi.fn();
    const onOpenChange = vi.fn();
    mount(
        <ActionBar
            label="Files"
            inline
            onFocus={onFocus}
            onOpenChange={onOpenChange}
        >
            <ActionBarClose onClick={onClick}>Done</ActionBarClose>
        </ActionBar>,
    );
    const close = document.querySelector("[data-slot=action-bar-close]") as HTMLElement;

    await act(() => userEvent.click(close));
    expect(close.hasAttribute("aria-label")).toBe(false);
    expect(onClick).toHaveBeenCalledOnce();
    expect(onFocus).toHaveBeenCalled();
    expect(onOpenChange).toHaveBeenCalledWith(false);
});

test("a Close shows its label in place of the X", () => {
    mount(
        <ActionBar label="Files" inline>
            <ActionBarClose label="Done" size="sm" />
        </ActionBar>,
    );
    const close = document.querySelector("[data-slot=action-bar-close]") as HTMLElement;

    expect(close.textContent).toBe("Done");
    expect(close.hasAttribute("aria-label")).toBe(false);
});

test("Escape that ends the composition of a word leaves the bar open", () => {
    const onOpenChange = vi.fn();
    const { host } = mount(
        <>
            <input />
            <ActionBar label="Files" onOpenChange={onOpenChange} />
        </>,
    );
    const field = host.querySelector("input") as HTMLInputElement;
    /** Sends Escape from the field, while a word is composed or not. */
    const escape = (isComposing: boolean): void => {
        field.dispatchEvent(
            new KeyboardEvent("keydown", {
                key: "Escape",
                bubbles: true,
                isComposing,
            }),
        );
    };

    escape(true);
    expect(onOpenChange).not.toHaveBeenCalled();
    escape(false);
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false);
});

test("a Part outside an ActionBar says where it belongs", () => {
    expect(() => mount(<ActionBarCount>1</ActionBarCount>)).toThrow("ActionBarCount must be inside an ActionBar.");
});

test("the ref of a count gives its element", () => {
    const ref = createRef<HTMLSpanElement>();
    mount(
        <ActionBar label="Files" inline>
            <ActionBarCount ref={ref}>2 selected</ActionBarCount>
        </ActionBar>,
    );

    expect(ref.current?.textContent).toBe("2 selected");
});

test("a Close is busy while the promise of its onClick is not kept", async () => {
    mount(
        <ActionBar label="Files" open>
            <ActionBarClose onClick={() => new Promise(() => undefined)} />
        </ActionBar>,
    );
    const close = document.querySelector("[data-slot=action-bar-close]") as HTMLElement;
    await userEvent.click(close);
    await expect.poll(() => close.getAttribute("aria-busy")).toBe("true");
});

test("Escape in the search field of a Command on the page closes the bar", async () => {
    const onOpenChange = vi.fn();
    const { host } = mount(
        <>
            <CommandModule label="Actions" options={["Copy"]} />
            <ActionBar label="Picked" onOpenChange={onOpenChange} />
        </>,
    );
    const field = host.querySelector("[role=combobox]") as HTMLElement;
    expect(field.ariaExpanded).toBe("true");
    act(() => {
        field.focus();
    });

    await act(() => userEvent.keyboard("{Escape}"));
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false);
});

test("Escape in the SelectionArea whose items are picked closes the bar", async () => {
    const onOpenChange = vi.fn();
    const { host } = mount(
        <>
            <SelectionArea
                label="Files"
                picked={["a"]}
                onPickedChange={() => undefined}
            >
                <SelectionAreaItem id="a">a.ts</SelectionAreaItem>
            </SelectionArea>
            <ActionBar label="Picked" onOpenChange={onOpenChange} />
        </>,
    );
    act(() => {
        (host.querySelector("[role=listbox]") as HTMLElement).focus();
    });

    await act(() => userEvent.keyboard("{Escape}"));
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false);
});

test.each<[string, ReactElement]>([
    [
        "tree branch",
        <TreeView label="Files" defaultExpanded={["src"]}>
            <TreeItem value="src">
                <TreeItemTrigger>src</TreeItemTrigger>
                <TreeItemContent>
                    <TreeItem value="a">
                        <TreeItemTrigger>a.ts</TreeItemTrigger>
                    </TreeItem>
                </TreeItemContent>
            </TreeItem>
        </TreeView>,
    ],
    [
        "title of a section",
        <Collapsible defaultOpen>
            <CollapsibleTrigger>Files</CollapsibleTrigger>
            <CollapsibleContent>a.ts</CollapsibleContent>
        </Collapsible>,
    ],
])("Escape on an open %s closes the bar", async (_, control) => {
    const onOpenChange = vi.fn();
    const { host } = mount(
        <>
            {control}
            <ActionBar label="Files" onOpenChange={onOpenChange} />
        </>,
    );
    const opener = host.querySelector("[aria-expanded=true]") as HTMLElement;
    act(() => {
        opener.focus();
    });

    await act(() => userEvent.keyboard("{Escape}"));
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false);
});

test.each<[string, ReactElement]>([
    [
        "Popover",
        <Popover>
            <PopoverTrigger>Open</PopoverTrigger>
            <PopoverContent aria-label="Filters">None</PopoverContent>
        </Popover>,
    ],
    ["Select", <SelectModule label="Letter" options={["a"]} />],
    [
        "DropdownMenu",
        <DropdownMenu>
            <DropdownMenuTrigger>Open</DropdownMenuTrigger>
            <DropdownMenuContent>
                <DropdownMenuItem>Copy</DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>,
    ],
    ["DatePicker", <DatePickerModule label="Day" />],
    ["AutoComplete", <AutoCompleteModule label="City" options={["Rome"]} />],
    ["ActionDial", <ActionDialModule label="Add" links={["Page"]} />],
    [
        "InlineCitation",
        <InlineCitation sources={[{ url: "https://react.dev" }]} />,
    ],
])(
    "Escape on the open trigger of a %s is for its layer",
    async (_, control) => {
        const onOpenChange = vi.fn();
        const { host } = mount(
            <>
                {control}
                <ActionBar label="Files" onOpenChange={onOpenChange} />
            </>,
        );
        const opener = host.querySelector("[aria-expanded]") as HTMLElement;
        await act(() => userEvent.click(opener));
        await expect.poll(() => opener.ariaExpanded).toBe("true");
        act(() => {
            opener.focus();
        });

        await act(() => userEvent.keyboard("{Escape}"));
        expect(onOpenChange).not.toHaveBeenCalled();
        await expect.poll(() => opener.ariaExpanded).toBe("false");
    },
);

test("a Close whose children draw nothing is a cross named Clear selection", () => {
    const { host } = mount(
        <ActionBar label="Files" inline>
            <ActionBarClose>{false}</ActionBarClose>
            <ActionBarClose label="Done">{false}</ActionBarClose>
        </ActionBar>,
    );
    const [cross, done] = host.querySelectorAll("button");

    expect(cross).toHaveAccessibleName("Clear selection");
    expect(cross?.querySelector("svg")).not.toBeNull();
    expect(done).toHaveAccessibleName("Done");
});

test("a Close with words is as wide as they are, and a square with the X", () => {
    const { host, redraw } = mount(
        <ActionBar label="Files" inline>
            <ActionBarClose label="Clear selection" />
        </ActionBar>,
    );
    const size = (): string | null =>
        (
            host.querySelector("[data-slot=action-bar-close]") as HTMLElement
        ).getAttribute("class");

    expect(size()).toContain("h-8 px-3");
    redraw(
        <ActionBar label="Files" inline>
            <ActionBarClose />
        </ActionBar>,
    );
    expect(size()).toContain("size-8");
});
