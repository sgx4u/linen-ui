import { useState, type ReactElement } from "react";
import { expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { mount } from "../mount.js";
import { Checkbox } from "../../elements/checkbox/react/checkbox.js";
import { CompareSlider } from "../../elements/compare-slider/react/compare-slider.js";
import {
    ImageInput,
    ImageInputDropzone,
} from "../../elements/file-input/react/image-input.js";
import { InputOtp } from "../../elements/input-otp/react/input-otp.js";
import { Radio } from "../../elements/radio/react/radio.js";
import { RadioGroup } from "../../elements/radio-group/react/radio-group.js";
import { Rating } from "../../elements/rating/react/rating.js";
import { SignaturePad } from "../../elements/signature-pad/react/signature-pad.js";
import { Slider } from "../../elements/slider/react/slider.js";
import { Switch } from "../../elements/switch/react/switch.js";
import { Toggle } from "../../elements/toggle/react/toggle.js";
import { ToggleGroup } from "../../elements/toggle-group/react/toggle-group.js";
import { AutoCompleteModule } from "../../modules/auto-complete-module/react/auto-complete-module.js";
import { CalendarModule } from "../../modules/calendar-module/react/calendar-module.js";
import { ColorPickerModule } from "../../modules/color-picker-module/react/color-picker-module.js";
import { GradientPickerModule } from "../../modules/color-picker-module/react/gradient-picker-module.js";
import { DatePickerModule } from "../../modules/date-time-picker-module/react/date-picker-module.js";
import { DualListboxModule } from "../../modules/dual-listbox-module/react/dual-listbox-module.js";
import { FileInputModule } from "../../modules/file-input-module/react/file-input-module.js";
import { MaskInput } from "../../modules/mask-input/react/mask-input.js";
import { NumberInput } from "../../modules/number-input/react/number-input.js";
import { PasswordInput } from "../../modules/password-input/react/password-input.js";
import { PhoneInput } from "../../modules/phone-input/react/phone-input.js";
import { SearchExpand } from "../../modules/search-expand/react/search-expand.js";
import { MultiSelectModule } from "../../modules/select-module/react/multi-select-module.js";
import { SelectModule } from "../../modules/select-module/react/select-module.js";
import { SelectionAreaModule } from "../../modules/selection-area-module/react/selection-area-module.js";
import { SortableModule } from "../../modules/sortable-module/react/sortable-module.js";
import { TagsInput } from "../../modules/tags-input/react/tags-input.js";
import { TimePickerModule } from "../../modules/time-picker-module/react/time-picker-module.js";
import { TreeSelect } from "../../modules/tree-select/react/tree-select.js";

/** What a form sends, and what a reader sees of the control. */
function stateOf(form: HTMLFormElement): string {
    return JSON.stringify([
        [...new FormData(form)].map(([name, value]) => [
            name,
            value instanceof File ? value.name : value,
        ]),
        [...form.querySelectorAll("[aria-pressed], [aria-selected=true]")].map(
            (item) => [item.textContent, item.getAttribute("aria-pressed")],
        ),
        [...form.querySelectorAll("[role=listbox]")].map(
            (list) => list.textContent,
        ),
        [...form.querySelectorAll("input")].map(({ value }) => value),
    ]);
}

/** Focuses the control that fits a selector, and presses keys. */
const keys =
    (selector: string, pressed: string) =>
    async (form: HTMLFormElement): Promise<void> => {
        (form.querySelector(selector) as HTMLElement).focus();
        await userEvent.keyboard(pressed);
    };

/** Presses what fits a selector. */
const press =
    (selector: string) =>
    async (form: HTMLFormElement): Promise<void> => {
        await userEvent.click(form.querySelector(selector) as Element);
    };

/** Gives a file to the file field. */
const upload = async (form: HTMLFormElement): Promise<void> => {
    await userEvent.upload(
        form.querySelector("input[type=file]") as Element,
        new File(["x"], "a.png", { type: "image/png" }),
    );
};

const words = ["a", "b", "c"];

/** Waits until what a reset starts has run. */
const settled = (): Promise<void> =>
    new Promise((resolve) => {
        setTimeout(resolve, 20);
    });

/** Each control, and how a user changes it. */
const controls: Readonly<
    Record<
        string,
        readonly [ReactElement, (form: HTMLFormElement) => Promise<void>]
    >
> = {
    Slider: [
        <Slider label="A" name="x" defaultValue={40} />,
        keys("input", "{ArrowRight}"),
    ],
    CompareSlider: [
        <CompareSlider label="A" name="x" before="1" after="2" />,
        keys("input", "{ArrowRight}"),
    ],
    Rating: [
        <Rating label="A" name="x" defaultValue={2} />,
        keys("input:checked", "{ArrowRight}"),
    ],
    RadioGroup: [
        <RadioGroup label="A" name="x" options={words} defaultValue="a" />,
        keys("input", "{ArrowDown}"),
    ],
    Switch: [<Switch label="A" name="x" />, press("input")],
    Toggle: [<Toggle label="A" />, press("button")],
    ToggleGroup: [
        <ToggleGroup label="A" options={words} defaultValue={["a"]} />,
        press("button:nth-of-type(2)"),
    ],
    InputOtp: [<InputOtp label="A" name="x" />, keys("input", "12")],
    AutoComplete: [
        <AutoCompleteModule label="A" name="x" options={words} />,
        keys("input", "b"),
    ],
    Select: [
        <SelectModule label="A" name="x" options={words} defaultValue="a" />,
        keys("button", "{Enter}{ArrowDown}{Enter}"),
    ],
    MultiSelect: [
        <MultiSelectModule
            label="A"
            name="x"
            options={words}
            defaultValue={["a"]}
        />,
        keys("button", "{Enter}{ArrowDown}{Enter}{Escape}"),
    ],
    TreeSelect: [
        <TreeSelect
            label="A"
            name="x"
            defaultValue="a"
            items={words.map((value) => ({ value, label: value }))}
        />,
        keys("button", "{Enter}{ArrowDown}{Enter}"),
    ],
    TimePicker: [
        <TimePickerModule label="A" name="x" defaultValue="10:30" />,
        keys("input", "{ArrowUp}"),
    ],
    DatePicker: [
        <DatePickerModule label="A" name="x" defaultValue="2027-02-02" />,
        keys("button", "{Enter}{ArrowRight}{Enter}"),
    ],
    Calendar: [
        <CalendarModule label="A" defaultValue="2027-02-02" />,
        press("[data-day='2027-02-10'], [aria-label*='10']"),
    ],
    ColorPicker: [
        <ColorPickerModule
            label="A"
            name="x"
            defaultValue="#ff0000"
            swatches={["#00ff00"]}
        />,
        async (form) => {
            await press("button")(form);
            await userEvent.click(
                document.querySelector("[data-slot=color-picker-swatch], [aria-label='#00ff00']") as Element,
            );
            await userEvent.keyboard("{Escape}");
        },
    ],
    GradientPicker: [
        <GradientPickerModule label="A" />,
        keys("[aria-label=Angle]", "{ArrowRight}"),
    ],
    DualListbox: [
        <DualListboxModule label="A" options={words} defaultValue={["a"]} />,
        press("[data-slot*=add-all], button[aria-label='Choose all']"),
    ],
    FileInput: [<FileInputModule label="A" name="x" />, upload],
    ImageInput: [
        <ImageInput label="A" name="x">
            <ImageInputDropzone />
        </ImageInput>,
        upload,
    ],
    Tags: [
        <TagsInput label="A" name="x" defaultValue={["a"]} />,
        keys("input:not([type=hidden])", "b{Enter}"),
    ],
    Number: [
        <NumberInput label="A" name="x" defaultValue={3} />,
        keys("input", "{ArrowUp}"),
    ],
    Password: [<PasswordInput label="A" name="x" />, keys("input", "ab")],
    Mask: [<MaskInput label="A" name="x" mask="##-##" />, keys("input", "123")],
    Phone: [
        <PhoneInput label="A" name="x" />,
        keys("input[type=tel]", "4155550123"),
    ],
    Sortable: [
        <SortableModule label="A" name="x" options={words} />,
        keys("button", " {ArrowDown} "),
    ],
    SelectionArea: [
        <SelectionAreaModule label="A" name="x" options={words} />,
        press("[role=option]"),
    ],
};

test.each(Object.entries(controls))(
    "a reset of the form takes %s back",
    async (_, [control, change]) => {
        const { host } = mount(<form>{control}</form>);
        const form = host.querySelector("form") as HTMLFormElement;
        const before = stateOf(form);
        await change(form);
        await expect.poll(() => stateOf(form)).not.toBe(before);

        form.reset();
        await expect.poll(() => stateOf(form)).toBe(before);
    },
);

test("a value the app holds stays, also inside another control", async () => {
    const onValueChange = vi.fn();
    function Held(): ReactElement {
        const [value] = useState(60);

        return (
            <form>
                <Slider
                    label="A"
                    name="x"
                    value={value}
                    onValueChange={onValueChange}
                />
                <SignaturePad
                    label="B"
                    value="M1 1"
                    onValueChange={onValueChange}
                />
            </form>
        );
    }
    const { host } = mount(<Held />);
    const form = host.querySelector("form") as HTMLFormElement;
    form.reset();
    await new Promise((resolve) => setTimeout(resolve, 50));

    expect(new FormData(form).get("x")).toBe("60");
    expect(onValueChange).not.toHaveBeenCalled();
});

test("a reset leaves what the parent holds as it is", async () => {
    const { host } = mount(
        <form>
            <Switch label="On" name="switch" checked />
            <Checkbox label="Box" name="box" checked readOnly />
            <Radio label="Radio" name="radio" value="r" checked readOnly />
            <RadioGroup label="A" name="group" options={words} value="b" />
        </form>,
    );
    const form = host.querySelector("form") as HTMLFormElement;
    const before = [...new FormData(form)];
    expect(before).toHaveLength(4);
    form.reset();
    await settled();
    expect([...new FormData(form)]).toEqual(before);
});

test("a reset gives a RadioGroup with no start an empty string", async () => {
    const onValueChange = vi.fn();
    const { host } = mount(
        <form>
            <RadioGroup
                label="A"
                options={words}
                onValueChange={onValueChange}
            />
        </form>,
    );
    await userEvent.click(host.querySelector("input") as Element);
    (host.querySelector("form") as HTMLFormElement).reset();
    await vi.waitFor(() => {
        expect(onValueChange.mock.calls).toEqual([["a"], [""]]);
    });
});

test("a control outside its form is reset with it", async () => {
    const { host } = mount(
        <>
            <form id="far" />
            <NumberInput
                aria-label="N"
                form="far"
                name="n"
                controls="split"
                defaultValue={2}
            />
            <PhoneInput form="far" name="p" defaultValue="+14155552671" />
            <PasswordInput
                aria-label="W"
                form="far"
                name="w"
                defaultValue="old"
            />
            <TagsInput form="far" name="t" defaultValue={["a"]} />
            <SearchExpand form="far" name="s" defaultValue="docs" />
        </>,
    );
    const form = host.querySelector("form") as HTMLFormElement;
    const before = JSON.stringify([...new FormData(form)]);
    for (const field of host.querySelectorAll<HTMLInputElement>("input:not([type=hidden])")) {
        await userEvent.click(field);
        await userEvent.keyboard("{End}5{Enter}");
    }
    expect(JSON.stringify([...new FormData(form)])).not.toBe(before);
    form.reset();
    await vi.waitFor(() => {
        expect(JSON.stringify([...new FormData(form)])).toBe(before);
    });
});
