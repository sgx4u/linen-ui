import type { ReactElement } from "react";
import { expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { AutoCompleteModule } from "../../modules/auto-complete-module/react/auto-complete-module.js";
import { ColorPickerModule } from "../../modules/color-picker-module/react/color-picker-module.js";
import { ContextMenuModule } from "../../modules/context-menu-module/react/context-menu-module.js";
import { DateTimePickerModule } from "../../modules/date-time-picker-module/react/date-time-picker-module.js";
import { DropdownMenuModule } from "../../modules/dropdown-menu-module/react/dropdown-menu-module.js";
import { PopoverModule } from "../../modules/popover-module/react/popover-module.js";
import { SelectModule } from "../../modules/select-module/react/select-module.js";
import { TimePickerModule } from "../../modules/time-picker-module/react/time-picker-module.js";
import { DropdownMenuItem } from "../../elements/dropdown-menu/react/dropdown-menu-item.js";
import { mount } from "../mount.js";

const item = <DropdownMenuItem>Copy</DropdownMenuItem>;

test.each<[string, ReactElement, "left" | "right"]>([
    [
        "Select",
        <SelectModule key="a" label="Field" options={["One", "Two"]} />,
        "left",
    ],
    [
        "AutoComplete",
        <AutoCompleteModule key="b" label="Field" options={["One", "Two"]} />,
        "left",
    ],
    ["DateTimePicker", <DateTimePickerModule key="c" label="Field" />, "left"],
    ["TimePicker", <TimePickerModule key="d" label="Field" />, "left"],
    ["ColorPicker", <ColorPickerModule key="e" label="Field" />, "left"],
    [
        "DropdownMenu",
        <DropdownMenuModule
            key="f"
            label="Field"
            items={[{ value: "copy", content: "Copy" }]}
        />,
        "left",
    ],
    [
        "Popover",
        <PopoverModule key="h" title="Filters" triggerLabel="Field" />,
        "left",
    ],
    [
        "ContextMenu",
        <ContextMenuModule key="g" label="Menu" items={item}>
            <button type="button">Field</button>
        </ContextMenuModule>,
        "right",
    ],
])(
    "the page and the box around an open %s do not scroll, until it closes",
    async (_name, field, button) => {
        mount(
            <div data-testid="box" style={{ overflow: "auto", height: 300 }}>
                {field}
                <div style={{ height: 900 }} />
            </div>,
        );
        /** The overflow of the page and of the box. */
        const held = (): string[] =>
            [document.documentElement, page.getByTestId("box").element()].map(
                (element) => getComputedStyle(element).overflowY,
            );

        expect(held()).toEqual(["visible", "auto"]);
        await userEvent.click(page.getByText("Field").first(), { button });
        if (document.querySelector(":popover-open") === null) {
            // Alone, the arrow moves the hour of a TimePicker.
            await userEvent.keyboard("{Alt>}{ArrowDown}{/Alt}");
        }
        expect(document.querySelector(":popover-open")).not.toBeNull();
        expect(held()).toEqual(["hidden", "hidden"]);

        await userEvent.keyboard("{Escape}");
        await expect.poll(held).toEqual(["visible", "auto"]);
    },
);
