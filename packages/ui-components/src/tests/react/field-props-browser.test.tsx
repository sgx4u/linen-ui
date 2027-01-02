import type { FocusEvent, ReactElement } from "react";
import { expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { FileInput } from "../../elements/file-input/react/file-input.js";
import {
    ImageInput,
    ImageInputDropzone,
} from "../../elements/file-input/react/image-input.js";
import { InputOtp } from "../../elements/input-otp/react/input-otp.js";
import { RadioGroup } from "../../elements/radio-group/react/radio-group.js";
import { Rating } from "../../elements/rating/react/rating.js";
import {
    SignaturePad,
    SignaturePadArea,
} from "../../elements/signature-pad/react/signature-pad.js";
import { Slider } from "../../elements/slider/react/slider.js";
import { ToggleGroup } from "../../elements/toggle-group/react/toggle-group.js";
import { AutoCompleteModule } from "../../modules/auto-complete-module/react/auto-complete-module.js";
import { ColorPickerModule } from "../../modules/color-picker-module/react/color-picker-module.js";
import { DatePickerModule } from "../../modules/date-time-picker-module/react/date-picker-module.js";
import { DateRangePickerModule } from "../../modules/date-time-picker-module/react/date-range-picker-module.js";
import { DateTimePickerModule } from "../../modules/date-time-picker-module/react/date-time-picker-module.js";
import { DualListboxModule } from "../../modules/dual-listbox-module/react/dual-listbox-module.js";
import { MultiSelectModule } from "../../modules/select-module/react/multi-select-module.js";
import { SelectModule } from "../../modules/select-module/react/select-module.js";
import { TagsInput } from "../../modules/tags-input/react/tags-input.js";
import { TimePickerModule } from "../../modules/time-picker-module/react/time-picker-module.js";
import { mount } from "../mount.js";

/** The built-in Props every field takes. */
type FieldPropsType = {
    readonly required?: boolean;
    readonly autoFocus?: boolean;
    readonly "aria-invalid"?: boolean;
    readonly onFocus?: (event: FocusEvent<HTMLElement>) => void;
    readonly onBlur?: (event: FocusEvent<HTMLElement>) => void;
};

const file = new File(["a"], "a.png", { type: "image/png" });

/** A field without a value and with one. */
type FieldType = readonly [
    name: string,
    empty: (props: FieldPropsType) => ReactElement,
    filled: (props: FieldPropsType) => ReactElement,
];

/** Those that ask for nothing: a value is always there, or none is fine. */
const freeFields: readonly FieldType[] = [
    [
        "ColorPickerModule",
        (props) => <ColorPickerModule label="A" {...props} />,
        (props) => <ColorPickerModule label="A" {...props} />,
    ],
    [
        "Slider",
        (props) => <Slider label="A" {...props} />,
        (props) => <Slider label="A" {...props} />,
    ],
    [
        "ToggleGroup",
        (props) => <ToggleGroup label="A" options={["x"]} {...props} />,
        (props) => <ToggleGroup label="A" options={["x"]} {...props} />,
    ],
];

const fields: readonly FieldType[] = [
    [
        "SelectModule",
        (props) => (
            <SelectModule label="A" name="a" options={["x"]} {...props} />
        ),
        (props) => (
            <SelectModule
                label="A"
                name="a"
                options={["x"]}
                defaultValue="x"
                {...props}
            />
        ),
    ],
    [
        "MultiSelectModule",
        (props) => <MultiSelectModule label="A" options={["x"]} {...props} />,
        (props) => (
            <MultiSelectModule
                label="A"
                options={["x"]}
                defaultValue={["x"]}
                {...props}
            />
        ),
    ],
    [
        "DualListboxModule",
        (props) => <DualListboxModule label="A" options={["x"]} {...props} />,
        (props) => (
            <DualListboxModule
                label="A"
                options={["x"]}
                defaultValue={["x"]}
                {...props}
            />
        ),
    ],
    [
        "DatePickerModule",
        (props) => <DatePickerModule label="A" {...props} />,
        (props) => (
            <DatePickerModule label="A" defaultValue="2026-12-26" {...props} />
        ),
    ],
    [
        "DateRangePickerModule",
        (props) => <DateRangePickerModule label="A" {...props} />,
        (props) => (
            <DateRangePickerModule
                label="A"
                defaultValue={["2026-12-26", "2026-12-28"]}
                {...props}
            />
        ),
    ],
    [
        "DateTimePickerModule",
        (props) => <DateTimePickerModule label="A" {...props} />,
        (props) => (
            <DateTimePickerModule
                label="A"
                defaultValue="2026-12-26T14:30"
                {...props}
            />
        ),
    ],
    [
        "TimePickerModule",
        (props) => <TimePickerModule label="A" {...props} />,
        (props) => (
            <TimePickerModule label="A" defaultValue="14:30" {...props} />
        ),
    ],
    [
        "InputOtp",
        (props) => <InputOtp label="A" {...props} />,
        (props) => <InputOtp label="A" defaultValue="123456" {...props} />,
    ],
    [
        "Rating",
        (props) => <Rating label="A" {...props} />,
        (props) => <Rating label="A" defaultValue={3} {...props} />,
    ],
    [
        "RadioGroup",
        (props) => <RadioGroup label="A" options={["x"]} {...props} />,
        (props) => (
            <RadioGroup label="A" options={["x"]} defaultValue="x" {...props} />
        ),
    ],
    [
        "SignaturePad",
        (props) => (
            <SignaturePad label="A" {...props}>
                <SignaturePadArea />
            </SignaturePad>
        ),
        (props) => (
            <SignaturePad label="A" defaultValue="M0 0l0 0" {...props}>
                <SignaturePadArea />
            </SignaturePad>
        ),
    ],
    [
        "FileInput",
        (props) => <FileInput {...props}>Drop</FileInput>,
        (props) => (
            <FileInput value={[file]} {...props}>
                Drop
            </FileInput>
        ),
    ],
    [
        "ImageInput",
        (props) => (
            <ImageInput label="A" {...props}>
                <ImageInputDropzone />
            </ImageInput>
        ),
        (props) => (
            <ImageInput label="A" defaultValue="/a.png" {...props}>
                <ImageInputDropzone />
            </ImageInput>
        ),
    ],
];

test.each(fields)(
    "a required %s is checked by the browser",
    (_, empty, filled) => {
        const { host } = mount(<form>{empty({ required: true })}</form>);
        const form = host.querySelector("form") as HTMLFormElement;
        expect(form.reportValidity()).toBe(false);
        // The browser gives focus to what the user has to fill in.
        expect(host.contains(document.activeElement)).toBe(true);
        expect(
            (document.activeElement as HTMLElement).dataset["slot"],
        ).not.toBe("required-value");
        expect(
            host.querySelector("[aria-required=true], input:required"),
        ).not.toBeNull();

        const other = mount(<form>{filled({ required: true })}</form>);
        const filledForm = other.host.querySelector("form") as HTMLFormElement;
        expect(filledForm.checkValidity()).toBe(true);
    },
);

test.each([...fields, ...freeFields])(
    "%s takes focus, says so, and can be wrong",
    async (_, empty) => {
        const onFocus = vi.fn();
        const onBlur = vi.fn();
        const { host } = mount(
            <>
                {empty({
                    autoFocus: true,
                    "aria-invalid": true,
                    onFocus,
                    onBlur,
                })}
                <button type="button">After</button>
            </>,
        );
        expect(host.contains(document.activeElement)).toBe(true);
        expect(onFocus).toHaveBeenCalledOnce();
        expect(onBlur).not.toHaveBeenCalled();
        expect(host.querySelector("[aria-invalid=true]")).not.toBeNull();

        await userEvent.click(
            [...host.querySelectorAll("button")].at(-1) as Element,
        );
        expect(onBlur).toHaveBeenCalledOnce();
    },
);

test("focus that goes from the hour to the minute is no blur of the TimePicker", async () => {
    const onFocus = vi.fn();
    const onBlur = vi.fn();
    mount(
        <TimePickerModule
            label="A"
            autoFocus
            onFocus={onFocus}
            onBlur={onBlur}
        />,
    );
    await userEvent.keyboard("{ArrowRight}");
    expect(onFocus).toHaveBeenCalledOnce();
    expect(onBlur).not.toHaveBeenCalled();
});

test("an AutoComplete and a TagsInput give onChange what is typed", async () => {
    const heard = vi.fn(
        (event: { target: { value: string } }) => event.target.value,
    );
    const { host } = mount(
        <>
            <AutoCompleteModule label="A" options={["x"]} onChange={heard} />
            <TagsInput label="B" onChange={heard} />
            <TagsInput label="C" options={["x"]} onChange={heard} />
        </>,
    );
    for (const [index, field] of [
        ...host.querySelectorAll("input"),
    ].entries()) {
        await userEvent.type(field, String(index));
    }
    expect(heard.mock.results.map(({ value }) => value as string)).toEqual([
        "0",
        "1",
        "2",
    ]);
});
