/** What every control does in a form or a Field, whatever its look. */

import { act, useState, type ReactElement } from "react";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import {
    AutoComplete,
    AutoCompleteContent,
    AutoCompleteInput,
    AutoCompleteItem,
} from "../../elements/auto-complete/react/auto-complete.js";
import { Input } from "../../elements/input/react/input.js";
import { Rating } from "../../elements/rating/react/rating.js";
import { Select, SelectTrigger } from "../../elements/select/react/select.js";
import { Slider } from "../../elements/slider/react/slider.js";
import {
    ColorPicker,
    ColorPickerTrigger,
} from "../../elements/color-picker/react/color-picker.js";
import {
    TimePicker,
    TimePickerTrigger,
} from "../../elements/time-picker/react/time-picker.js";
import { CommandModule } from "../../modules/command-module/react/command-module.js";
import { DatePickerModule } from "../../modules/date-time-picker-module/react/date-picker-module.js";
import { DateRangePickerModule } from "../../modules/date-time-picker-module/react/date-range-picker-module.js";
import { DateTimePickerModule } from "../../modules/date-time-picker-module/react/date-time-picker-module.js";
import { EmojiPickerModule } from "../../modules/emoji-picker-module/react/emoji-picker-module.js";
import { FieldModule } from "../../modules/field-module/react/field-module.js";
import { PhoneInput } from "../../modules/phone-input/react/phone-input.js";
import { SelectModule } from "../../modules/select-module/react/select-module.js";
import { TagsInput } from "../../modules/tags-input/react/tags-input.js";
import { TimePickerModule } from "../../modules/time-picker-module/react/time-picker-module.js";
import { TreeSelect } from "../../modules/tree-select/react/tree-select.js";
import { mount } from "../mount.js";

const tree = [{ value: "a", label: "A" }];

test.each<[string, ReactElement]>([
    ["SelectModule", <SelectModule options={["a"]} />],
    ["TreeSelect", <TreeSelect items={tree} />],
    ["TagsInput", <TagsInput />],
    ["DatePickerModule", <DatePickerModule />],
    ["DateRangePickerModule", <DateRangePickerModule />],
    ["DateTimePickerModule", <DateTimePickerModule />],
    ["TimePickerModule", <TimePickerModule />],
    ["Input", <Input />],
])("a required Field tells a screen reader so of a %s", (_, control) => {
    const { host } = mount(
        <FieldModule label="Name" required>
            {control}
        </FieldModule>,
    );

    expect(host.querySelectorAll("[aria-required=true]")).toHaveLength(1);
});

test.each<[string, ReactElement]>([
    ["Slider", <Slider label="Volume" />],
    ["Rating", <Rating label="Stars" />],
])("a Field with an error marks a %s as wrong", (_, control) => {
    const { host } = mount(
        <FieldModule label="Name" error="No">
            {control}
        </FieldModule>,
    );

    expect(host.querySelectorAll("[aria-invalid=true]")).toHaveLength(1);
});

test("a control outside its form sends its value with it", () => {
    const { host } = mount(
        <>
            <form id="far" />
            <PhoneInput name="phone" form="far" defaultValue="+14155552671" />
            <TagsInput name="tags" form="far" defaultValue={["a"]} />
            <TreeSelect name="tree" form="far" items={tree} defaultValue="a" />
            <Select name="select" defaultValue="b" required>
                <SelectTrigger form="far" aria-label="Letter" />
            </Select>
            <DatePickerModule
                name="day"
                defaultValue="2026-12-26"
                triggerProps={{ form: "far" }}
            />
            <TimePicker name="time" defaultValue="09:30">
                <TimePickerTrigger form="far" />
            </TimePicker>
            <ColorPicker name="color" defaultValue="#ff0000">
                <ColorPickerTrigger form="far" />
            </ColorPicker>
            <EmojiPickerModule
                name="icon"
                defaultValue="🚀"
                triggerProps={{ form: "far" }}
            />
        </>,
    );
    const form = host.querySelector("form") as HTMLFormElement;

    expect([...new FormData(form)]).toEqual([
        ["phone", "+14155552671"],
        ["tags", "a"],
        ["tree", "a"],
        ["select", "b"],
        ["day", "2026-12-26"],
        ["time", "09:30"],
        ["color", "#ff0000"],
        ["icon", "🚀"],
    ]);
});

test("a form checks a required picker that is outside it", () => {
    const { host } = mount(
        <>
            <form id="far" />
            <DatePickerModule required triggerProps={{ form: "far" }} />
        </>,
    );

    expect(host.querySelector("form")?.checkValidity()).toBe(false);
});

test("a FieldModule takes a control that a Server Component sent", () => {
    // What React gives the browser in place of the element.
    const sent = {
        $$typeof: Symbol.for("react.lazy"),
        _payload: Promise.resolve(),
        _init: () => <Input />,
    } as unknown as ReactElement;
    mount(<FieldModule label="Name">{sent}</FieldModule>);

    expect(page.getByRole("textbox", { name: "Name" }).all()).toHaveLength(1);
});

/** Sends a key that an input method uses for a word it is making. */
function compose(on: Element, key: string): void {
    act(() => {
        on.dispatchEvent(
            new KeyboardEvent("keydown", {
                key,
                isComposing: true,
                bubbles: true,
                cancelable: true,
            }),
        );
    });
}

test("the keys of an input method choose nothing", async () => {
    const onSelect = vi.fn();
    mount(
        <>
            <CommandModule
                label="Commands"
                options={["Delete"]}
                onSelect={onSelect}
            />
            <AutoComplete defaultValue="">
                <AutoCompleteInput label="City" />
                <AutoCompleteContent>
                    <AutoCompleteItem value="Kolkata">Kolkata</AutoCompleteItem>
                </AutoCompleteContent>
            </AutoComplete>
        </>,
    );
    compose(page.getByRole("combobox").first().element(), "Enter");
    expect(onSelect).not.toHaveBeenCalled();

    const city = page.getByRole("combobox", { name: "City" });
    await userEvent.fill(city, "K");
    compose(city.element(), "ArrowDown");
    expect(city.element().getAttribute("aria-activedescendant")).toBeNull();
});

test("Enter in a field of a layer does not send the form around it", async () => {
    const onSubmit = vi.fn((event: { preventDefault: () => void }) => {
        event.preventDefault();
    });
    mount(
        <form onSubmit={onSubmit}>
            <DatePickerModule label="Day" typed />
            <CommandModule label="Commands" options={["Delete"]} />
            <button type="submit">Send</button>
        </form>,
    );
    await userEvent.type(
        page.getByPlaceholder("Search").first(),
        "nothing{Enter}",
    );
    await userEvent.click(page.getByRole("combobox", { name: "Day" }));
    const typed = page.getByRole("textbox", { name: "Type a day" });
    await userEvent.type(typed, "asdf{Enter}");
    compose(typed.element(), "Enter");

    expect(onSubmit).not.toHaveBeenCalled();
});

test("options that come after the focus left do not open", async () => {
    let bring = (): void => {};
    function Late(): ReactElement {
        const [items, setItems] = useState<readonly string[]>([]);

        return (
            <>
                <AutoComplete filtered>
                    <AutoCompleteInput label="City" />
                    <AutoCompleteContent>
                        {items.map((item) => (
                            <AutoCompleteItem key={item} value={item}>
                                {item}
                            </AutoCompleteItem>
                        ))}
                    </AutoCompleteContent>
                </AutoComplete>
                <button
                    ref={() => {
                        bring = () => {
                            setItems(["Kolkata"]);
                        };
                    }}
                >
                    Other
                </button>
            </>
        );
    }
    mount(<Late />);
    const city = page.getByRole("combobox", { name: "City" });
    await userEvent.type(city, "Kol");
    await userEvent.click(page.getByRole("button", { name: "Other" }));
    act(() => {
        bring();
    });

    await expect.element(city).toHaveAttribute("aria-expanded", "false");
});

test("a Rating of the parent sends what it shows after a reset", () => {
    const draw = (value: number) => (
        <form>
            <Rating label="Stars" name="stars" value={value} />
        </form>
    );
    const { host, redraw } = mount(draw(2));
    redraw(draw(4));
    const form = host.querySelector("form") as HTMLFormElement;
    act(() => {
        form.reset();
    });

    expect(new FormData(form).get("stars")).toBe("4");
});

test("removing one of two equal tags by a key keeps the focus on a tag", async () => {
    mount(<TagsInput allowDuplicates defaultValue={["a", "a"]} />);
    const buttons = page.getByRole("button");
    (buttons.first().element() as HTMLElement).focus();
    await userEvent.keyboard("{Delete}");

    expect(buttons.all()).toHaveLength(1);
    await expect.element(buttons).toHaveFocus();
});

test("a shortcut with P does not change the half of the day", async () => {
    mount(<TimePickerModule label="Start" hour12 defaultValue="09:00" />);
    const half = page.getByRole("spinbutton").last();
    (half.element() as HTMLElement).focus();
    act(() => {
        half.element().dispatchEvent(
            new KeyboardEvent("keydown", {
                key: "p",
                ctrlKey: true,
                bubbles: true,
            }),
        );
    });
    expect(half.element().textContent).toBe("AM");
    await userEvent.keyboard("p");
    expect(half.element().textContent).toBe("PM");
});
