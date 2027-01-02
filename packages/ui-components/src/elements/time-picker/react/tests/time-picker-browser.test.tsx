import { act, type FormEvent } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { conformanceOf } from "linen-ui";
import { timePickerDefinition } from "../../core/time-picker-definition.js";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import { TimeColumns } from "../time-columns.js";
import { Field, FieldControl, FieldLabel } from "../../../field/react/field.js";
import { TimePickerModule } from "../../../../modules/time-picker-module/react/time-picker-module.js";
import { timeText } from "../time-picker.js";

const style = document.createElement("style");
beforeEach(() => {
    style.textContent = `
        [role=listbox] { position: relative; height: 100px; width: 60px;
            overflow-y: auto; }
        [role=option] { height: 20px; }
    `;
    document.head.append(style);
});
afterEach(() => {
    style.remove();
});
import {
    PickerFieldContent,
    PickerField,
    PickerFieldTrigger,
} from "../picker-field.js";
import {
    TimePickerColumns,
    TimePickerContent,
    TimePicker,
    TimePickerInput,
    TimePickerStepper,
    TimePickerTrigger,
} from "../time-picker.js";
import { TimeStepper } from "../time-stepper.js";
import { TimeSegment } from "../time-segment.js";

/** The button that opens the layer of the only TimePicker. */
const opener = () => page.getByRole("button", { name: "Choose a time" });
/** What the field shows, part by part. */
function shown(): string {
    return [
        ...document.querySelectorAll<HTMLInputElement>("[data-slot=time-picker-input] [data-slot=time-segment]"),
    ]
        .map((part) => part.value || part.textContent)
        .join(" ");
}

/** The column with a name. */
function column(name: string): HTMLElement {
    return page.getByRole("listbox", { name }).element() as HTMLElement;
}

/** An option of a column. */
function option(name: string, text: string): HTMLElement {
    return [
        ...column(name).querySelectorAll<HTMLElement>("[role=option]"),
    ].find((one) => one.textContent === text) as HTMLElement;
}

/** What a column has chosen. */
function selected(name: string): string | null | undefined {
    return column(name).querySelector("[aria-selected=true]")?.textContent;
}

test("the button opens the columns, a press chooses at once and Escape closes", async () => {
    const onValueChange = vi.fn();
    const { host } = mount(
        <form>
            <TimePickerModule
                aria-label="Start"
                name="start"
                onValueChange={onValueChange}
            />
        </form>,
    );
    const form = host.querySelector("form") as HTMLFormElement;
    const button = opener();

    expect(
        page.getByRole("group", { name: "Start" }).element().textContent,
    ).toContain("Choose a time");
    expect(new FormData(form).has("start")).toBe(false);
    await userEvent.click(button);

    expect(button.element().getAttribute("aria-expanded")).toBe("true");
    const dialog = page.getByRole("dialog", { name: "Start" }).element();
    expect(button.element().getAttribute("aria-controls")).toBe(dialog.id);
    await expect.poll(() => document.activeElement).toBe(column("Hour"));
    expect(column("Hour").hasAttribute("aria-activedescendant")).toBe(false);

    await userEvent.click(option("Hour", "02"));
    expect(onValueChange).toHaveBeenLastCalledWith("02:00");
    await userEvent.click(option("Minute", "30"));
    expect(onValueChange).toHaveBeenLastCalledWith("02:30");
    expect(new FormData(form).get("start")).toBe("02:30");
    expect(
        document.getElementById(
            column("Hour").getAttribute("aria-activedescendant") as string,
        ),
    ).toBe(option("Hour", "02"));
    expect(conformanceOf(timePickerDefinition).run({ root: host })).toEqual([]);

    await userEvent.keyboard("{Escape}");
    const named = opener();
    await expect.poll(() => host.querySelector("[role=dialog]")).toBeNull();
    expect(document.activeElement).toBe(named.element());

    await userEvent.click(named);
    await userEvent.click(named);
    await expect.poll(() => host.querySelector("[role=dialog]")).toBeNull();
});

test("the chosen time is in the middle of its column as the layer opens", async () => {
    mount(<TimePickerModule aria-label="Start" defaultValue="14:30" />);

    await userEvent.click(opener());

    // The 15th option of 20 pixels, in the middle of 100.
    await expect.poll(() => column("Hour").scrollTop).toBe(240);
    await userEvent.click(option("Hour", "12"));
    await expect.poll(() => column("Hour").scrollTop).toBe(200);
});

test("the keys of a column choose at once, among the times that are allowed", async () => {
    const onValueChange = vi.fn();
    const { redraw } = mount(
        <TimeColumns
            value="10:15"
            min="09:30"
            max="11:15"
            minuteStep={15}
            onValueChange={onValueChange}
        />,
    );

    expect(option("Hour", "08").getAttribute("aria-disabled")).toBe("true");
    expect(option("Hour", "12").getAttribute("aria-disabled")).toBe("true");
    expect(option("Hour", "09").hasAttribute("aria-disabled")).toBe(false);
    column("Hour").focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(onValueChange).toHaveBeenLastCalledWith("11:15");
    await userEvent.keyboard("{ArrowUp}");
    expect(onValueChange).toHaveBeenLastCalledWith("09:30");
    await userEvent.keyboard("{Home}");
    expect(onValueChange).toHaveBeenLastCalledWith("09:30");
    await userEvent.keyboard("{End}");
    expect(onValueChange).toHaveBeenLastCalledWith("11:15");
    onValueChange.mockClear();
    await userEvent.keyboard("a");
    expect(onValueChange).not.toHaveBeenCalled();
    column("Minute").focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(onValueChange).toHaveBeenLastCalledWith("10:30");

    // A time after the last one goes back to it.
    redraw(
        <TimeColumns
            value="10:45"
            min="09:30"
            max="11:15"
            minuteStep={15}
            onValueChange={onValueChange}
        />,
    );
    column("Hour").focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(onValueChange).toHaveBeenLastCalledWith("11:15");
});

test("twelve hours have a column for the half of the day, and seconds one of their own", async () => {
    const onValueChange = vi.fn();
    const { redraw } = mount(
        <TimeColumns
            value="14:30:05"
            hour12
            seconds
            onValueChange={onValueChange}
        />,
    );

    expect(selected("Hour")).toBe("02");
    expect(selected("Second")).toBe("05");
    expect(selected("AM or PM")).toBe("PM");
    await userEvent.click(option("Hour", "12"));
    expect(onValueChange).toHaveBeenLastCalledWith("12:30:05");
    await userEvent.click(option("AM or PM", "AM"));
    expect(onValueChange).toHaveBeenLastCalledWith("02:30:05");
    await userEvent.click(option("Second", "09"));
    expect(onValueChange).toHaveBeenLastCalledWith("14:30:09");

    redraw(
        <TimeColumns value="" hour12 seconds onValueChange={onValueChange} />,
    );
    expect(document.querySelector("[aria-selected=true]")).toBeNull();
    await userEvent.click(option("Minute", "05"));
    expect(onValueChange).toHaveBeenLastCalledWith("00:05:00");
});

test("the time of the parent is shown in words, and the form leaves a disabled field out", () => {
    const { host } = mount(
        <form>
            <TimePickerModule
                aria-label="Start"
                name="start"
                value="14:30"
                hour12
                disabled
            />
        </form>,
    );
    const form = host.querySelector("form") as HTMLFormElement;

    expect(shown()).toBe("02 30 PM");
    for (const control of host.querySelectorAll<HTMLInputElement>("[role=group] :is(input, button)")) {
        expect(control.disabled).toBe(true);
    }
    expect(new FormData(form).has("start")).toBe(false);
});

test("a time is written as it is, or from 1 to 12", () => {
    expect(timeText("14:30", false)).toBe("14:30");
    expect(timeText("", true)).toBe("");
    expect(timeText("14:30", true)).toMatch(/^2:30\sPM$/);
    expect(timeText("00:05:09", true)).toMatch(/^12:05:09\sAM$/);
});

test("the layer of a field named by a Label alone is named by the button", async () => {
    const { host } = mount(
        <>
            <label htmlFor="shade">Shade</label>
            <PickerField id="shade" text="red" values={["red"]}>
                <PickerFieldTrigger state="danger" />
                <PickerFieldContent>
                    <button type="button">Pick</button>
                </PickerFieldContent>
            </PickerField>
            <PickerField text="" values={[]} placeholder="Other">
                <PickerFieldTrigger />
                <PickerFieldContent />
            </PickerField>
        </>,
    );
    const button = host.querySelector("#shade") as HTMLElement;

    expect(button.getAttribute("aria-invalid")).toBe("true");
    await userEvent.click(button);

    await expect
        .element(page.getByRole("dialog", { name: "Shade" }))
        .toBeVisible();
    await expect.poll(() => document.activeElement?.textContent).toBe("Pick");
});

test("the Parts composed by hand choose a time, and take classes and Props", async () => {
    const onValueChange = vi.fn();
    const onClick = vi.fn();
    const ref = vi.fn();
    mount(
        <TimePicker
            aria-label="Start"
            defaultValue="09:00"
            onValueChange={onValueChange}
        >
            <TimePickerTrigger
                icon={null}
                className="w-64"
                data-testid="trigger"
                onClick={onClick}
            />
            <TimePickerContent className="p-6" data-testid="layer" ref={ref}>
                <TimePickerColumns className="gap-4" data-testid="columns" />
            </TimePickerContent>
        </TimePicker>,
    );
    const trigger = page.getByTestId("trigger");
    expect(trigger.element().className).toContain("w-64");
    expect(trigger.element().querySelector("svg")).toBeNull();

    await userEvent.click(trigger);
    expect(onClick).toHaveBeenCalledOnce();
    await expect.element(page.getByTestId("layer")).toBeVisible();
    expect(ref).toHaveBeenCalledWith(page.getByTestId("layer").element());
    expect(page.getByTestId("layer").element().className).toContain("p-6");
    expect(page.getByTestId("columns").element().className).toContain("gap-4");
    await userEvent.click(page.getByRole("option", { name: "10" }).first());
    expect(onValueChange).toHaveBeenLastCalledWith("10:00");
});

test("a prevented click keeps the layer shut, and a Part needs its root", async () => {
    mount(
        <PickerField text="" values={[]} placeholder="Pick">
            <PickerFieldTrigger
                onClick={(event) => {
                    event.preventDefault();
                }}
            >
                Own words
            </PickerFieldTrigger>
            <PickerFieldContent>Never</PickerFieldContent>
        </PickerField>,
    );

    await userEvent.click(page.getByRole("combobox", { name: "Pick" }));
    expect(document.querySelector("[role=dialog]")).toBeNull();
    for (const [part, root] of [
        [<PickerFieldTrigger key="a" />, "PickerFieldTrigger"],
        [<TimePickerTrigger key="b" />, "TimePickerTrigger"],
        [<TimePickerContent key="c" />, "TimePickerContent"],
        [<TimePickerColumns key="d" />, "TimePickerColumns"],
        [<TimePickerInput key="e" />, "TimePickerInput"],
        [<TimePickerStepper key="f" />, "TimePickerStepper"],
    ] as const) {
        expect(() => renderToString(part)).toThrow(`${root} must be inside`);
    }
});

test("a time is typed part by part, and each goes on to the next", async () => {
    const onValueChange = vi.fn();
    mount(
        <TimePickerModule
            label="Start"
            defaultValue="06:00"
            hour12
            onValueChange={onValueChange}
        />,
    );

    // A press on the Label goes to the hour.
    await userEvent.click(page.getByText("Start"));
    await userEvent.keyboard("0915p");
    expect(shown()).toBe("09 15 PM");
    expect(onValueChange.mock.calls.flat()).toEqual([
        "09:00",
        "09:15",
        "21:15",
    ]);

    // One digit that fits no other goes on at once, and one on its own waits.
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}7");
    expect(shown()).toBe("07 15 PM");
    await userEvent.keyboard("3");
    expect(onValueChange).toHaveBeenLastCalledWith("19:15");
    await userEvent.tab();
    // Any minute, not only those of the step.
    expect(onValueChange).toHaveBeenLastCalledWith("19:03");

    // An hour of 24 brings its half.
    await userEvent.keyboard("a{ArrowLeft}{ArrowLeft}14");
    expect(shown()).toBe("02 03 PM");

    // The half of the day turns by its keys and by a press.
    const half = page.getByRole("spinbutton", { name: "AM or PM" });
    await userEvent.click(half);
    expect(shown()).toBe("02 03 AM");
    await userEvent.keyboard(" ");
    expect(shown()).toBe("02 03 PM");
    await userEvent.keyboard("{Enter}");
    expect(shown()).toBe("02 03 AM");
});

test("the arrows move a part, and the minutes take the hour with them", async () => {
    const onValueChange = vi.fn();
    mount(
        <TimePickerModule
            aria-label="Start"
            defaultValue="09:55"
            max="10:30"
            onValueChange={onValueChange}
        />,
    );

    await userEvent.click(page.getByRole("spinbutton", { name: "Minute" }));
    await userEvent.keyboard("{ArrowUp}");
    expect(onValueChange).toHaveBeenLastCalledWith("10:00");
    await userEvent.keyboard("{ArrowLeft}{ArrowUp}");
    expect(onValueChange).toHaveBeenLastCalledWith("10:30");
    await userEvent.keyboard("{Alt>}{ArrowDown}{/Alt}");
    await expect
        .element(page.getByRole("dialog", { name: "Start" }))
        .toBeVisible();
});

test("a Label of its own names the field, and a form gets a time of Enter", async () => {
    const onSubmit = vi.fn((event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        return new FormData(event.currentTarget).get("start");
    });
    mount(
        <form onSubmit={onSubmit}>
            <label htmlFor="start">Opens at</label>
            <TimePickerModule id="start" name="start" defaultValue="09:00" />
            <button type="submit">Save</button>
        </form>,
    );

    await expect
        .element(page.getByRole("group", { name: "Opens at" }))
        .toBeVisible();
    await userEvent.click(page.getByText("Opens at"));
    await userEvent.keyboard("1{Enter}");
    expect(onSubmit).toHaveReturnedWith("01:00");
});

test("scrolling a column chooses the number in its middle", async () => {
    const onValueChange = vi.fn();
    mount(<TimeColumns value="10:00" onValueChange={onValueChange} />);
    const box = column("Hour");
    await expect.poll(() => box.scrollTop).toBe(160);

    // Without the user, it moves nothing.
    box.scrollTop = 200;
    await new Promise((resolve) => setTimeout(resolve, 200));
    expect(onValueChange).not.toHaveBeenCalled();

    box.dispatchEvent(new WheelEvent("wheel", { bubbles: true }));
    box.scrollTop = 240;
    await expect.poll(() => onValueChange.mock.lastCall).toEqual(["14:00"]);
});

test("a column scrolled to a time the parent refuses goes back to its own", async () => {
    const onValueChange = vi.fn();
    mount(<TimeColumns value="10:00" onValueChange={onValueChange} />);
    const box = column("Hour");
    await expect.poll(() => box.scrollTop).toBe(160);

    box.dispatchEvent(new WheelEvent("wheel", { bubbles: true }));
    box.scrollTop = 240;

    await expect.poll(() => onValueChange.mock.calls).toEqual([["14:00"]]);
    await expect.poll(() => box.scrollTop).toBe(160);
    expect(selected("Hour")).toBe("10");
});

test("the stepper moves a time by its arrows, and stops at the last time", async () => {
    const onValueChange = vi.fn();
    mount(
        <TimePickerModule
            aria-label="Start"
            view="stepper"
            defaultValue="09:55"
            max="13:00"
            hour12
            stepperProps={{ className: "gap-4" }}
            onValueChange={onValueChange}
        />,
    );
    await userEvent.click(opener());
    const press = async (name: string): Promise<void> => {
        await userEvent.click(page.getByRole("button", { name, exact: true }));
    };

    await press("Minute up");
    expect(onValueChange).toHaveBeenLastCalledWith("10:00");
    await press("Hour down");
    expect(onValueChange).toHaveBeenLastCalledWith("09:00");
    await press("AM or PM up");
    expect(onValueChange).toHaveBeenLastCalledWith("13:00");
    expect(
        page
            .getByRole("button", { name: "Hour up" })
            .element()
            .getAttribute("aria-disabled"),
    ).toBe("true");
    expect(document.querySelector(".gap-4")?.getAttribute("data-slot")).toBe("time-picker-stepper");
});

test("a TimeStepper on its own shows no time until one is chosen", async () => {
    const onValueChange = vi.fn();
    mount(
        <TimeStepper
            aria-label="Start"
            value=""
            seconds
            hour12
            onValueChange={onValueChange}
        />,
    );

    const half = page.getByRole("spinbutton", { name: "AM or PM" });
    expect(half.element().textContent).toBe("--");
    await userEvent.click(half);
    expect(onValueChange).toHaveBeenLastCalledWith("12:00:00");
});

test("a field with no time shows its placeholder until focus is in it", async () => {
    mount(
        <div style={{ width: 160 }}>
            <TimePickerModule aria-label="Start" hour12 />
        </div>,
    );
    await stylePage();
    const placeholder = page.getByText("Choose a time");
    const segments = document.querySelector("[data-slot=time-picker-input] [dir=ltr]") as HTMLElement;

    await expect.element(placeholder).toBeVisible();
    expect(getComputedStyle(segments).opacity).toBe("0");
    const box = placeholder.element().getBoundingClientRect();
    const button = opener().element().getBoundingClientRect();
    expect(box.right).toBeLessThanOrEqual(button.left);

    // Below the words is the hour.
    await userEvent.click(page.getByRole("group", { name: "Start" }), {
        position: { x: 20, y: 20 },
    });
    await expect.element(placeholder).not.toBeVisible();
    expect(getComputedStyle(segments).opacity).toBe("1");
    expect(document.activeElement?.getAttribute("aria-label")).toBe("Hour");
});

test("a minute typed goes to the nearest step of a minuteStep that is given", async () => {
    mount(
        <TimePickerModule
            aria-label="Start"
            defaultValue="09:00"
            minuteStep={15}
        />,
    );

    await userEvent.click(page.getByRole("spinbutton", { name: "Minute" }));
    await userEvent.keyboard("20");
    expect(shown()).toBe("09 15");
    await userEvent.keyboard("59");
    expect(shown()).toBe("09 45");
});

test("the arrows up and down open the layer from its button, unless the key is taken", async () => {
    mount(
        <>
            <PickerField text="" values={[]} placeholder="Kept">
                <PickerFieldTrigger
                    onKeyDown={(event) => {
                        event.preventDefault();
                    }}
                />
                <PickerFieldContent>Never</PickerFieldContent>
            </PickerField>
            <PickerField text="" values={[]} placeholder="Pick">
                <PickerFieldTrigger />
                <PickerFieldContent>
                    {(close) => (
                        <button type="button" onClick={close}>
                            Done
                        </button>
                    )}
                </PickerFieldContent>
            </PickerField>
        </>,
    );
    const layer = () => document.querySelector("[role=dialog]");

    (
        page.getByRole("combobox", { name: "Kept" }).element() as HTMLElement
    ).focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(layer()).toBeNull();

    (
        page.getByRole("combobox", { name: "Pick" }).element() as HTMLElement
    ).focus();
    await userEvent.keyboard("a");
    expect(layer()).toBeNull();

    for (const key of ["{ArrowDown}", "{ArrowUp}"]) {
        await userEvent.keyboard(key);
        await expect.poll(layer).not.toBeNull();
        // A function for its content can close it.
        await userEvent.click(page.getByRole("button", { name: "Done" }));
        await expect.poll(layer).toBeNull();
    }
});

test("a column scrolled to a time that is not allowed goes back to the chosen one", async () => {
    const onValueChange = vi.fn();
    mount(
        <TimeColumns value="10:00" max="11:00" onValueChange={onValueChange} />,
    );
    const box = column("Hour");
    await expect.poll(() => box.scrollTop).toBe(160);

    box.dispatchEvent(new WheelEvent("wheel", { bubbles: true }));
    box.scrollTop = 300;

    await expect.poll(() => box.scrollTop).toBe(160);
    expect(onValueChange).not.toHaveBeenCalled();
});

test("a press on the field goes to the hour, unless the press is taken", async () => {
    mount(
        <>
            <TimePickerModule aria-label="Start" defaultValue="09:00" />
            <TimePicker aria-label="Kept" defaultValue="09:00">
                <TimePickerInput
                    onClick={(event) => {
                        event.preventDefault();
                    }}
                />
            </TimePicker>
        </>,
    );
    /** Presses the field itself, beside its parts. */
    const press = (name: string): void => {
        (page.getByRole("group", { name }).element() as HTMLElement).click();
    };

    press("Kept");
    expect(document.activeElement).toBe(document.body);
    press("Start");
    expect(document.activeElement?.getAttribute("aria-label")).toBe("Hour");
});

test("seconds are typed, a colon goes on and the arrow down steps back", async () => {
    const onValueChange = vi.fn();
    mount(
        <TimePickerModule
            aria-label="Start"
            defaultValue="09:10:00"
            seconds
            onValueChange={onValueChange}
        />,
    );

    await userEvent.click(page.getByRole("spinbutton", { name: "Hour" }));
    // No hour starts with 28, so the last digit counts.
    await userEvent.keyboard("28");
    expect(onValueChange).toHaveBeenLastCalledWith("08:10:00");
    await userEvent.keyboard("{ArrowLeft}{ArrowDown}");
    expect(onValueChange).toHaveBeenLastCalledWith("07:10:00");
    await userEvent.keyboard(":");
    expect(document.activeElement?.getAttribute("aria-label")).toBe("Minute");
    await userEvent.keyboard(":45");
    expect(onValueChange).toHaveBeenLastCalledWith("07:10:45");
});

test.each([
    ["10:30", "08:00", {}, "10:30"],
    ["09:30", "", {}, "09:30"],
    ["1:30", "08:00", {}, "01:30"],
    ["9:30p", "08:00", { hour12: true }, "21:30"],
    ["09:10:45", "08:00:00", { seconds: true }, "09:10:45"],
    ["9.30", "08:00", {}, "09:30"],
    ["9p", "08:20", {}, "09:20"],
    // The arrows move the digit that is shown.
    ["1{ArrowUp}", "09:00", {}, "02:00"],
    ["{ArrowRight}1{ArrowUp}", "09:30", {}, "09:05"],
])("%s typed over %j", async (keys, before, look, expected) => {
    const onValueChange = vi.fn();
    mount(
        <TimePickerModule
            label="Start"
            defaultValue={before}
            onValueChange={onValueChange}
            {...look}
        />,
    );

    await userEvent.click(page.getByText("Start"));
    await userEvent.keyboard(keys);
    await userEvent.tab();

    expect(onValueChange).toHaveBeenLastCalledWith(expected);
    expect(onValueChange).not.toHaveBeenCalledWith("");
});

test("a part with no other beside it chooses as soon as it is whole", async () => {
    const onValueChange = vi.fn();
    mount(
        <TimeSegment part="hour" value="09:00" onValueChange={onValueChange} />,
    );

    await userEvent.click(page.getByRole("spinbutton", { name: "Hour" }));
    await userEvent.keyboard("29");

    expect(onValueChange).toHaveBeenLastCalledWith("09:00");
    await userEvent.keyboard("17");
    expect(onValueChange).toHaveBeenLastCalledWith("17:00");
});

test("Backspace takes the time away, but only the digit that was typed last", async () => {
    const onValueChange = vi.fn();
    mount(
        <TimePickerModule
            hour12
            label="Start"
            defaultValue="14:30"
            onValueChange={onValueChange}
        />,
    );
    await userEvent.click(page.getByRole("spinbutton", { name: "Hour" }));
    await userEvent.keyboard("1{Backspace}9{Tab}");
    expect(onValueChange).toHaveBeenLastCalledWith("21:30");

    await userEvent.keyboard("{Backspace}");
    expect(onValueChange).toHaveBeenLastCalledWith("");
    expect(shown().trim()).toBe("--");

    // That was the half of the day. The number of a part does it too.
    await userEvent.click(page.getByRole("spinbutton", { name: "Hour" }));
    await userEvent.keyboard("9");
    expect(onValueChange).toHaveBeenLastCalledWith("09:00");
    await userEvent.keyboard("{Backspace}");
    expect(onValueChange).toHaveBeenLastCalledWith("");
});

test.each(["Backspace", "Delete"])(
    "%s takes the time away from a part whose digit is gone",
    async (key) => {
        const onValueChange = vi.fn();
        mount(
            <TimePickerModule
                label="Start"
                defaultValue="14:30"
                onValueChange={onValueChange}
            />,
        );
        await userEvent.click(page.getByRole("spinbutton", { name: "Hour" }));
        await userEvent.keyboard("1{Backspace}");
        expect(onValueChange).not.toHaveBeenCalled();

        await userEvent.keyboard(`{${key}}{${key}}{Tab}`);
        expect(onValueChange.mock.calls).toEqual([[""]]);
        expect(shown()).toBe(" ");
    },
);

test("a time in words has the halves of the day the app names", () => {
    mount(
        <TimePicker
            aria-label="Start"
            hour12
            defaultValue="14:30"
            labels={{ pm: "Nachm." }}
        >
            <TimePickerTrigger />
        </TimePicker>,
    );

    expect(
        document.querySelector("[data-slot=time-picker-trigger]")?.textContent,
    ).toContain("2:30 Nachm.");
    expect(timeText("09:05", true, { am: "vorm." })).toBe("9:05 vorm.");
});

test("a pasted time is the whole time, and other words are left out", async () => {
    const onValueChange = vi.fn();
    mount(
        <TimePickerModule
            aria-label="Start"
            hour12
            minuteStep={15}
            defaultValue="09:00"
            onValueChange={onValueChange}
        />,
    );
    const part = (name: string): HTMLElement =>
        page.getByRole("spinbutton", { name }).element() as HTMLElement;
    /** Pastes a text into a part, and tells whether the browser puts it in. */
    const paste = (name: string, text: string): boolean => {
        const clipboardData = new DataTransfer();
        clipboardData.setData("text", text);
        let left = false;
        act(() => {
            part(name).focus();
            left = part(name).dispatchEvent(
                new ClipboardEvent("paste", {
                    bubbles: true,
                    cancelable: true,
                    clipboardData,
                }),
            );
        });

        return left;
    };

    expect(paste("Hour", " 14:30 ")).toBe(false);
    expect(onValueChange).toHaveBeenLastCalledWith("14:30");
    expect(shown()).toBe("02 30 PM");
    expect(paste("Minute", "8:50 am")).toBe(false);
    expect(onValueChange).toHaveBeenLastCalledWith("08:45");
    expect(paste("AM or PM", "2:15 pm")).toBe(false);
    expect(onValueChange).toHaveBeenLastCalledWith("14:15");

    onValueChange.mockClear();
    expect(paste("Hour", "2026-12-31")).toBe(false);
    expect(paste("Hour", "tomorrow")).toBe(false);
    expect(paste("Hour", "10")).toBe(true);
    expect(onValueChange).not.toHaveBeenCalled();
    expect(shown()).toBe("02 15 PM");
});

test("a disabled field takes no pasted time", () => {
    const onValueChange = vi.fn();
    mount(
        <TimePickerModule
            aria-label="Start"
            hour12
            disabled
            defaultValue="09:00"
            onValueChange={onValueChange}
        />,
    );
    const clipboardData = new DataTransfer();
    clipboardData.setData("text", "22:15");
    // The browser sends a paste to this part, because it is no field.
    page.getByRole("spinbutton", { name: "AM or PM" })
        .element()
        .dispatchEvent(
            new ClipboardEvent("paste", { bubbles: true, clipboardData }),
        );

    expect(onValueChange).not.toHaveBeenCalled();
});

test("in a disabled fieldset the half of the day takes no press, key or pasted time", async () => {
    const onValueChange = vi.fn();
    mount(
        <fieldset disabled>
            <TimePickerModule
                aria-label="Start"
                hour12
                defaultValue="09:00"
                onValueChange={onValueChange}
            />
        </fieldset>,
    );
    const half = page.getByRole("spinbutton", { name: "AM or PM" });

    await userEvent.click(half);
    (half.element() as HTMLElement).focus();
    await userEvent.keyboard("p{ArrowUp}{Enter}{Backspace}");
    const clipboardData = new DataTransfer();
    clipboardData.setData("text", "22:15");
    act(() => {
        half.element().dispatchEvent(
            new ClipboardEvent("paste", { bubbles: true, clipboardData }),
        );
    });

    expect(onValueChange).not.toHaveBeenCalled();
    expect(shown()).toBe("09 00 AM");
});

test("in a disabled fieldset the columns take no press, key or scroll", async () => {
    const onValueChange = vi.fn();
    mount(
        <fieldset disabled>
            <TimeColumns value="10:00" onValueChange={onValueChange} />
        </fieldset>,
    );
    const box = column("Hour");
    await expect.poll(() => box.scrollTop).toBe(160);

    await userEvent.click(option("Hour", "11"));
    box.focus();
    await userEvent.keyboard("{ArrowDown}");
    box.dispatchEvent(new WheelEvent("wheel", { bubbles: true }));
    box.scrollTop = 240;

    // The chosen hour comes back to the middle.
    await expect.poll(() => box.scrollTop).toBe(160);
    expect(onValueChange).not.toHaveBeenCalled();
});

test.each([
    ["500", "17:00"],
    ["500p", "17:00"],
    ["215p", "14:15"],
    ["1115", "11:15"],
    ["400a", "09:00"],
])("in twelve hours from 09:00 to 17:30, %s is %s", async (keys, expected) => {
    const onValueChange = vi.fn();
    mount(
        <TimePickerModule
            label="Start"
            defaultValue="09:00"
            min="09:00"
            max="17:30"
            hour12
            onValueChange={onValueChange}
        />,
    );

    await userEvent.click(page.getByText("Start"));
    await userEvent.keyboard(keys);

    expect(onValueChange).toHaveBeenLastCalledWith(expected);
});

test("empty columns offer the times from the first one that is allowed", async () => {
    const onValueChange = vi.fn();
    const { redraw } = mount(
        <TimeColumns
            value=""
            min="13:20"
            max="21:00"
            hour12
            seconds
            onValueChange={onValueChange}
        />,
    );

    expect(option("Hour", "12").getAttribute("aria-disabled")).toBe("true");
    expect(option("Hour", "01").hasAttribute("aria-disabled")).toBe(false);
    expect(option("Minute", "15").getAttribute("aria-disabled")).toBe("true");
    expect(column("Hour").querySelector("[aria-selected=true]")).toBeNull();
    for (const [name, text] of [
        ["Hour", "03"],
        ["Hour", "01"],
        ["Minute", "45"],
        ["Second", "30"],
        ["AM or PM", "PM"],
    ] as const)
        await userEvent.click(option(name, text));
    expect(onValueChange.mock.calls).toEqual([
        ["15:00:00"],
        ["13:20:00"],
        ["13:45:00"],
        ["13:20:30"],
        ["13:20:00"],
    ]);

    // A half chosen first is its start, not hours after it.
    onValueChange.mockClear();
    redraw(
        <TimeColumns
            value=""
            min="09:07"
            hour12
            onValueChange={onValueChange}
        />,
    );
    expect(
        [...column("Minute").children].map(({ textContent }) => textContent),
    ).not.toContain("07");
    await userEvent.click(option("AM or PM", "PM"));
    expect(onValueChange.mock.calls).toEqual([["12:00"]]);
});

test("an hour that fits neither half goes to the nearest time", async () => {
    const onValueChange = vi.fn();
    mount(
        <TimeStepper
            aria-label="Start"
            value="09:00"
            min="09:00"
            max="11:30"
            hour12
            onValueChange={onValueChange}
        />,
    );

    await userEvent.click(page.getByRole("spinbutton", { name: "Hour" }));
    await userEvent.keyboard("7");

    expect(onValueChange.mock.calls).toEqual([["09:00"]]);
});

test("a callback ref hears of the field and of the button once, not at each render", () => {
    const field = vi.fn();
    const button = vi.fn();
    const draw = (value: string) => (
        <>
            <TimePicker aria-label="Start" value={value}>
                <TimePickerInput ref={field} />
            </TimePicker>
            <TimePicker aria-label="End" value={value}>
                <TimePickerTrigger ref={button} />
            </TimePicker>
        </>
    );
    const { redraw } = mount(draw("09:00"));
    redraw(draw("10:00"));

    expect(field).toHaveBeenCalledOnce();
    expect(button).toHaveBeenCalledOnce();
});

test("a required field with no time keeps its form, and focus goes to the hour or the button", async () => {
    const onSubmit = vi.fn();
    const { redraw } = mount(
        <form onSubmit={onSubmit}>
            <TimePickerModule aria-label="Start" required />
            <button type="submit">Save</button>
        </form>,
    );
    const save = page.getByRole("button", { name: "Save" });
    await userEvent.click(save);
    expect(document.activeElement?.getAttribute("aria-label")).toBe("Hour");

    redraw(
        <form onSubmit={onSubmit}>
            <TimePicker key="button" aria-label="End" required>
                <TimePickerTrigger />
            </TimePicker>
            <button type="submit">Save</button>
        </form>,
    );
    await userEvent.click(save);
    await expect
        .element(page.getByRole("combobox", { name: "End" }))
        .toHaveFocus();
    expect(onSubmit).not.toHaveBeenCalled();
});

test("a letter held with Control leaves the half of the day as it is", async () => {
    const onValueChange = vi.fn();
    mount(
        <TimePickerModule
            aria-label="Start"
            hour12
            defaultValue="14:30"
            onValueChange={onValueChange}
        />,
    );

    (
        page
            .getByRole("spinbutton", { name: "AM or PM" })
            .element() as HTMLElement
    ).focus();
    await userEvent.keyboard("{Control>}a{/Control}");

    expect(onValueChange).not.toHaveBeenCalled();
});

test.each([null, false])("an input with the icon %s has no button", (icon) => {
    const { host } = mount(
        <TimePicker aria-label="Start" defaultValue="09:00">
            <TimePickerInput icon={icon} />
            <TimePickerContent />
        </TimePicker>,
    );

    expect(host.querySelector("button")).toBeNull();
});

test.each(["1:30", "1.30"])(
    "%s typed in the hour gives both parts",
    async (text) => {
        const onValueChange = vi.fn();
        mount(
            <TimePickerModule
                aria-label="Start"
                defaultValue="08:00"
                onValueChange={onValueChange}
            />,
        );

        await userEvent.click(page.getByRole("spinbutton", { name: "Hour" }));
        await userEvent.keyboard(text);
        expect(onValueChange).toHaveBeenLastCalledWith("01:30");
    },
);

test.each([" ", "{PageDown}", "{PageUp}"])(
    "the key %j does not scroll a column away from the chosen number",
    async (key) => {
        const onValueChange = vi.fn();
        mount(<TimeColumns value="10:00" onValueChange={onValueChange} />);
        const box = column("Hour");
        await expect.poll(() => box.scrollTop).toBe(160);

        box.focus();
        await userEvent.keyboard(key);
        await new Promise((resolve) => setTimeout(resolve, 300));

        expect(box.scrollTop).toBe(160);
        expect(onValueChange).not.toHaveBeenCalled();
    },
);

test.each([
    [
        "a required Field",
        <Field key="field" required>
            <FieldLabel>Opens at</FieldLabel>
            <FieldControl>
                <TimePickerModule />
            </FieldControl>
        </Field>,
    ],
    [
        "a label around it",
        <label key="label">
            Opens at <TimePickerModule />
        </label>,
    ],
])(
    "%s names the field and its layer with its own words alone",
    async (_, field) => {
        const { host } = mount(field);
        const name = (role: string) =>
            host.querySelector(`[role=${role}]`)?.getAttribute("aria-label");

        expect(name("group")).toBe("Opens at");
        await userEvent.click(opener());
        await expect.poll(() => name("dialog")).toBe("Opens at");
        expect(name("group")).toBe("Opens at");
    },
);

test("empty columns open at the first time that is allowed, with nothing chosen", async () => {
    const onValueChange = vi.fn();
    const { redraw } = mount(
        <TimePickerModule
            aria-label="Start"
            min="18:20"
            onValueChange={onValueChange}
        />,
    );
    await userEvent.click(opener());

    // The options 18 and 4 of 20 pixels, in the middle of 100.
    await expect.poll(() => column("Hour").scrollTop).toBe(320);
    await expect.poll(() => column("Minute").scrollTop).toBe(40);
    expect(selected("Hour")).toBeUndefined();
    expect(column("Hour").hasAttribute("aria-activedescendant")).toBe(false);
    expect(onValueChange).not.toHaveBeenCalled();

    // The first time can change while the layer is open.
    redraw(
        <TimePickerModule
            aria-label="Start"
            min="09:00"
            onValueChange={onValueChange}
        />,
    );
    await expect.poll(() => column("Hour").scrollTop).toBe(140);
    expect(onValueChange).not.toHaveBeenCalled();
});

test("empty columns scrolled to a time that is not allowed go back to the first one that is", async () => {
    const onValueChange = vi.fn();
    mount(<TimeColumns value="" min="18:00" onValueChange={onValueChange} />);
    const box = column("Hour");
    await expect.poll(() => box.scrollTop).toBe(320);

    box.dispatchEvent(new WheelEvent("wheel", { bubbles: true }));
    box.scrollTop = 60;
    await expect.poll(() => box.scrollTop).toBe(320);
    expect(onValueChange).not.toHaveBeenCalled();
});

test("empty columns of twelve hours open at the first hour that is allowed", async () => {
    mount(<TimeColumns value="" min="18:00" hour12 onValueChange={vi.fn()} />);

    await expect.poll(() => column("Hour").scrollTop).toBe(80);
});

test("a column with no time that is allowed opens at its top and chooses nothing", async () => {
    const onValueChange = vi.fn();
    mount(
        <TimeColumns
            value=""
            min="20:00"
            max="10:00"
            onValueChange={onValueChange}
        />,
    );
    const box = column("Hour");

    expect(
        box.querySelectorAll("[role=option]:not([aria-disabled=true])"),
    ).toHaveLength(0);
    expect(box.scrollTop).toBe(0);

    box.focus();
    await userEvent.keyboard("{ArrowDown}{End}");
    expect(onValueChange).not.toHaveBeenCalled();
});
