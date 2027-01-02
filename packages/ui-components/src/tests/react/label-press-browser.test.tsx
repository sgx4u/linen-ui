import type { ReactElement } from "react";
import { expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "../../elements/select/react/select.js";
import { ColorPickerModule } from "../../modules/color-picker-module/react/color-picker-module.js";
import { DatePickerModule } from "../../modules/date-time-picker-module/react/date-picker-module.js";
import { DateRangePickerModule } from "../../modules/date-time-picker-module/react/date-range-picker-module.js";
import { DateTimePickerModule } from "../../modules/date-time-picker-module/react/date-time-picker-module.js";
import { FieldModule } from "../../modules/field-module/react/field-module.js";
import { MultiSelectModule } from "../../modules/select-module/react/multi-select-module.js";
import { SelectModule } from "../../modules/select-module/react/select-module.js";
import { TreeSelect } from "../../modules/tree-select/react/tree-select.js";
import { mount } from "../mount.js";

const select = (
    <Select>
        <SelectTrigger>
            <SelectValue>Pick one</SelectValue>
        </SelectTrigger>
        <SelectContent>
            <SelectItem value="one">One</SelectItem>
        </SelectContent>
    </Select>
);

test.each<[string, ReactElement]>([
    ["SelectModule", <SelectModule label="Field" options={["One", "Two"]} />],
    [
        "MultiSelectModule",
        <MultiSelectModule label="Field" options={["One"]} />,
    ],
    ["DatePickerModule", <DatePickerModule label="Field" />],
    ["DateTimePickerModule", <DateTimePickerModule label="Field" />],
    ["DateRangePickerModule", <DateRangePickerModule label="Field" />],
    ["ColorPickerModule", <ColorPickerModule label="Field" />],
    [
        "TreeSelect",
        <TreeSelect label="Field" items={[{ value: "a", label: "A" }]} />,
    ],
    [
        "Select in a FieldModule",
        <FieldModule label="Field">{select}</FieldModule>,
    ],
    [
        "Select in a label",
        <label>
            <span>Field</span>
            {select}
        </label>,
    ],
])(
    "a press on the label of an open %s closes it, and does not open it again",
    async (_name, field) => {
        const { host } = mount(field);
        const button = host.querySelector("button[aria-expanded]") as Element;
        const label = [...host.querySelectorAll("label, label span")]
            .filter(({ textContent }) => textContent === "Field")
            .at(-1) as Element;
        const states: unknown[] = [];
        const watch = new MutationObserver(() => {
            states.push(button.getAttribute("aria-expanded"));
        });
        watch.observe(button, { attributeFilter: ["aria-expanded"] });

        await userEvent.click(button);
        await expect.poll(() => states).toEqual(["true"]);
        await userEvent.click(label);
        await new Promise((resolve) => setTimeout(resolve, 50));
        watch.disconnect();

        expect(states).toEqual(["true", "false"]);
    },
);
