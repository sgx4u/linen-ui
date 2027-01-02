import { act, type ReactElement } from "react";
import { expect, test } from "vitest";
import { mount } from "../mount.js";
import { AutoCompleteModule } from "../../modules/auto-complete-module/react/auto-complete-module.js";
import { CommandModule } from "../../modules/command-module/react/command-module.js";
import { DatePickerModule } from "../../modules/date-time-picker-module/react/date-picker-module.js";
import { DropdownMenuModule } from "../../modules/dropdown-menu-module/react/dropdown-menu-module.js";
import { EmojiPickerModule } from "../../modules/emoji-picker-module/react/emoji-picker-module.js";
import { SelectModule } from "../../modules/select-module/react/select-module.js";
import { TimePickerModule } from "../../modules/time-picker-module/react/time-picker-module.js";
import { TreeSelect } from "../../modules/tree-select/react/tree-select.js";

const options = ["One", "Two"];
const fields: Readonly<Record<string, ReactElement>> = {
    Select: <SelectModule label="Field" options={options} />,
    AutoComplete: <AutoCompleteModule label="Field" options={options} />,
    DatePicker: <DatePickerModule label="Field" />,
    TreeSelect: (
        <TreeSelect
            label="Field"
            searchable
            items={[{ value: "one", label: "One" }]}
        />
    ),
    EmojiPicker: <EmojiPickerModule aria-label="Field" />,
    DropdownMenu: (
        <DropdownMenuModule
            label="Field"
            items={[{ value: "copy", content: "Copy" }]}
        />
    ),
    Command: <CommandModule label="Field" options={options} />,
    TimePicker: <TimePickerModule label="Field" defaultValue="09:30" />,
};

type ModifierType = "altKey" | "ctrlKey" | "metaKey";
const all: readonly ModifierType[] = ["altKey", "ctrlKey", "metaKey"];

/** Gives the keys that `element` takes from the browser, such as `altKey ArrowUp`. */
function taken(
    element: HTMLElement,
    modifiers: readonly ModifierType[],
): readonly string[] {
    act(() => {
        element.focus();
    });

    return modifiers.flatMap((modifier) =>
        ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"]
            .filter((key) => {
                const event = new KeyboardEvent("keydown", {
                    key,
                    [modifier]: true,
                    bubbles: true,
                    cancelable: true,
                });
                act(() => {
                    element.dispatchEvent(event);
                });

                return event.defaultPrevented;
            })
            .map((key) => `${modifier} ${key}`),
    );
}

/** Draws a field and gives the control of it that takes the keys. */
function draw(name: string, selector: string): HTMLElement {
    const { host } = mount(fields[name]);

    return host.querySelector(selector) as HTMLElement;
}

// Alt and an arrow open a list, as they do a native `select`.
test.each([
    ["Select", "[role=combobox]"],
    ["AutoComplete", "input"],
    ["DatePicker", "button"],
    ["TreeSelect", "button"],
    ["EmojiPicker", "button"],
    ["DropdownMenu", "button"],
])(
    "the closed %s leaves an arrow with Ctrl or Meta to the browser",
    (name, selector) => {
        const control = draw(name, selector);

        expect(taken(control, ["ctrlKey", "metaKey"])).toEqual([]);
        expect(document.querySelector(":popover-open")).toBeNull();
        expect(taken(control, ["altKey"])).not.toEqual([]);
        expect(document.querySelector(":popover-open")).not.toBeNull();
    },
);

test.each([
    ["Select", "[role=combobox]", "[role=combobox]"],
    ["AutoComplete", "input", "input"],
    ["Command", "", "input"],
    ["EmojiPicker", "button", "input[type=search]"],
    ["TreeSelect", "button", "[popover] input"],
    ["TimePicker", "button", "[role=listbox]"],
])(
    "the open %s leaves an arrow with Alt, Ctrl or Meta to the browser",
    async (name, opener, selector) => {
        const { host } = mount(fields[name]);
        if (opener !== "") {
            act(() => {
                host.querySelector<HTMLElement>(opener)?.click();
            });
        }
        await expect
            .poll(() => document.querySelector(selector))
            .not.toBeNull();
        const control = document.querySelector(selector) as HTMLElement;
        const at = control.getAttribute("aria-activedescendant");

        expect(taken(control, all)).toEqual([]);
        expect(control.getAttribute("aria-activedescendant")).toBe(at);
        expect(document.activeElement).toBe(control);
    },
);

test("a part of a time leaves an arrow with Alt, Ctrl or Meta to the browser", () => {
    // Alt and the down arrow open its list.
    expect(taken(draw("TimePicker", "[role=spinbutton]"), all)).toEqual([
        "altKey ArrowDown",
    ]);
});
