import { act, useState, type ReactElement } from "react";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { mount } from "../mount.js";
import {
    Field,
    FieldControl,
    FieldError,
    FieldHint,
    FieldLabel,
    type FieldControlType,
} from "../../elements/field/react/field.js";
import { InputOtp } from "../../elements/input-otp/react/input-otp.js";
import { Input } from "../../elements/input/react/input.js";
import {
    Pagination,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from "../../elements/pagination/react/pagination.js";
import { PaginationJump } from "../../elements/pagination/react/pagination-jump.js";
import { Rating } from "../../elements/rating/react/rating.js";
import { Resizable } from "../../elements/resizable/react/resizable.js";
import { ResizablePanel } from "../../elements/resizable/react/resizable.js";
import {
    SelectionArea,
    SelectionAreaItem,
} from "../../elements/selection-area/react/selection-area.js";
import { Slider } from "../../elements/slider/react/slider.js";
import { Stepper } from "../../elements/stepper/react/stepper.js";
import { Step, StepTitle } from "../../elements/stepper/react/step.js";
import { TabList, Tab, Tabs } from "../../elements/tabs/react/tabs.js";
import { TabPanel } from "../../elements/tabs/react/tab-panel.js";
import { Timer } from "../../elements/timer/react/timer.js";
import { Virtualizer } from "../../elements/virtualizer/react/virtualizer.js";
import { AttachmentModule } from "../../modules/attachment-module/react/attachment-module.js";
import { CalendarModule } from "../../modules/calendar-module/react/calendar-module.js";
import { RangeCalendarModule } from "../../modules/calendar-module/react/range-calendar-module.js";
import { ColorPickerModule } from "../../modules/color-picker-module/react/color-picker-module.js";
import { DataTableModule } from "../../modules/data-table-module/react/data-table-module.js";
import { FileInputModule } from "../../modules/file-input-module/react/file-input-module.js";
import { FileList } from "../../modules/file-input-module/react/file-input-module.js";
import { ImageInputModule } from "../../modules/file-input-module/react/image-input-module.js";
import { PaginationModule } from "../../modules/pagination-module/react/pagination-module.js";
import { TableModule } from "../../modules/table-module/react/table-module.js";
import { TimePickerModule } from "../../modules/time-picker-module/react/time-picker-module.js";

/** The value of each of the ids an attribute points at, as text. */
function described(control: Element): string {
    return (control.getAttribute("aria-describedby") ?? "")
        .split(" ")
        .map((id) => document.getElementById(id)?.textContent)
        .join(" | ");
}

test("a Field names and describes every kind of control, and says what is wrong", () => {
    const controls: Record<
        string,
        (control: FieldControlType) => ReactElement
    > = {
        input: (control) => <Input {...control} />,
        code: (control) => <InputOtp {...control} label="code" />,
        file: (control) => <FileInputModule {...control} label="Choose" />,
        picture: (control) => <ImageInputModule {...control} label="picture" />,
    };

    for (const [name, draw] of Object.entries(controls)) {
        const { host } = mount(
            <Field required>
                <FieldLabel>{name}</FieldLabel>
                <FieldControl>{draw}</FieldControl>
                <FieldHint>Take care</FieldHint>
                <FieldError>Not right</FieldError>
            </Field>,
        );
        const label = host.querySelector("label") as HTMLLabelElement;
        const control = label.control as HTMLElement;

        expect(control.tagName, name).toBe("INPUT");
        expect(described(control), name).toBe("Take care | Not right");
        expect(control.getAttribute("aria-invalid"), name).toBe("true");
        expect(control.getAttribute("aria-required"), name).toBe("true");
    }
});

test("both thumbs of a range are described, and named in the words of the app", () => {
    mount(
        <>
            <p id="hint">In euros</p>
            <Slider
                label="Price"
                id="price"
                defaultValue={[10, 20]}
                thumbLabels={["from", "to"]}
                aria-describedby="hint"
                aria-invalid
            />
        </>,
    );

    for (const name of ["Price, from", "Price, to"]) {
        const thumb = page.getByRole("slider", { name }).element();
        expect(described(thumb)).toBe("In euros");
        expect(thumb.getAttribute("aria-invalid")).toBe("true");
    }
    expect(document.getElementById("price")?.tagName).toBe("INPUT");
});

test("the words of the Components can be in another language", async () => {
    const { host } = mount(
        <>
            <Rating
                label="Note"
                defaultValue={2}
                readOnly
                valueLabel={(value, max) =>
                    `${String(value)} sur ${String(max)}`
                }
            />
            <Stepper defaultValue={1} doneLabel="Fait">
                <Step>
                    <StepTitle>Panier</StepTitle>
                </Step>
                <Step />
            </Stepper>
            <Timer
                endsAt="2000-01-01T00:00:00Z"
                timeText={({ days }) => `${String(days)} jours`}
                endLabel="Fini"
            />
            <PaginationModule
                count={20}
                defaultPage={10}
                pageLabel={(at) => `Aller à ${String(at)}`}
                gapLabel="Plus"
            />
            <TimePickerModule label="Heure" labels={{ hour: "Heures" }} />
            <AttachmentModule
                title="a.pdf"
                state="failed"
                labels={{ failed: "Perdu" }}
            />
        </>,
    );

    await expect
        .element(page.getByRole("img", { name: "Note: 2 sur 5" }))
        .toBeInTheDocument();
    expect(host.textContent).toContain("Fait: Panier");
    await expect.poll(() => host.textContent).toContain("0 joursFini");
    await expect
        .element(page.getByRole("button", { name: "Aller à 11" }))
        .toBeVisible();
    expect(page.getByRole("img", { name: "Plus" }).all()).toHaveLength(2);
    await userEvent.click(page.getByRole("button", { name: "Choose a time" }));
    await expect
        .element(page.getByRole("listbox", { name: "Heures" }))
        .toBeVisible();
    await expect
        .element(page.getByRole("listbox", { name: "Minute" }))
        .toBeVisible();
    expect(host.textContent).toContain("Perdu");
});

test("the button that comes to an end keeps the focus", async () => {
    mount(
        <>
            <PaginationModule count={2} />
            <CalendarModule
                label="Day"
                defaultValue="2026-12-15"
                max="2027-01-20"
            />
        </>,
    );

    for (const name of ["Next page", "Next month"]) {
        const button = page.getByRole("button", { name });
        await userEvent.click(button);
        await expect.element(button).toHaveFocus();
        expect(button.element().getAttribute("aria-disabled"), name).toBe("true");
    }
    // The month changes away from the focus, so it is said.
    await expect
        .element(page.getByRole("status").getByText("January 2027"))
        .toBeInTheDocument();
});

test("a field to jump to a page keeps the focus as the page changes", async () => {
    /** A field with the page it is on. */
    const Jump = () => {
        const [at, setAt] = useState(1);

        return <PaginationJump count={9} page={at} onPageChange={setAt} />;
    };
    mount(<Jump />);
    const field = page.getByRole("textbox");

    await userEvent.fill(field, "40");
    await userEvent.keyboard("{Enter}");

    await expect.element(field).toHaveValue("9");
    await expect.element(field).toHaveFocus();
});

test("the row of tabs can be reached when the chosen one cannot, and points at panels only", async () => {
    mount(
        <Tabs defaultValue="one">
            <TabList label="Plan">
                <Tab value="one" disabled>
                    One
                </Tab>
                <Tab value="two">Two</Tab>
                <Tab value="three">Three</Tab>
            </TabList>
            <TabPanel value="two">Second</TabPanel>
        </Tabs>,
    );
    const second = page.getByRole("tab", { name: "Two" });

    await userEvent.keyboard("{Tab}");
    await expect.element(second).toHaveFocus();
    await userEvent.click(second);
    expect(second.element().getAttribute("aria-controls")).toBe(
        page.getByRole("tabpanel").element().id,
    );
    const third = page.getByRole("tab", { name: "Three" });
    await userEvent.click(third);
    expect(third.element().hasAttribute("aria-controls")).toBe(false);
});

test("the keyboard finds the picked item of an area, and a disabled one changes nothing", async () => {
    const onPickedChange = vi.fn();
    const items = ["a", "b", "c"];
    /** An area with three items, the second of which is picked. */
    const Area = ({ disabled }: { readonly disabled: boolean }) => (
        <SelectionArea
            label="Files"
            picked={["b"]}
            onPickedChange={onPickedChange}
            disabled={disabled}
        >
            {items.map((id) => (
                <SelectionAreaItem key={id} id={id}>
                    {id}
                </SelectionAreaItem>
            ))}
        </SelectionArea>
    );
    const { redraw } = mount(<Area disabled={false} />);
    const list = page.getByRole("listbox", { name: "Files" });

    await userEvent.keyboard("{Tab}");
    await expect.element(list).toHaveFocus();
    expect(
        document.getElementById(
            list.element().getAttribute("aria-activedescendant") as string,
        )?.textContent,
    ).toBe("b");

    redraw(<Area disabled />);
    expect(list.element().getAttribute("aria-disabled")).toBe("true");
    (page.getByRole("option", { name: "a" }).element() as HTMLElement).click();
    expect(onPickedChange).not.toHaveBeenCalled();
});

test("a box is a stop for the Tab key only while it can scroll", async () => {
    const wide = "A long line of words that does not break".replaceAll(
        " ",
        "\u00a0",
    );
    const { host } = mount(
        <>
            <style>{".scrolls { overflow: auto; }"}</style>
            <div style={{ width: 96 }}>
                <TableModule
                    className="scrolls"
                    caption="Wide"
                    columns={[wide]}
                    rows={["1"]}
                />
            </div>
            <TableModule caption="Narrow" columns={["A"]} rows={["1"]} />
            <Resizable>
                <ResizablePanel className="scrolls" style={{ height: 96 }}>
                    <div style={{ height: 500 }}>Tall</div>
                </ResizablePanel>
                <ResizablePanel>Short</ResizablePanel>
            </Resizable>
        </>,
    );

    await expect
        .element(page.getByRole("region", { name: "Wide" }))
        .toHaveAttribute("tabindex", "0");
    expect(page.getByRole("region", { name: "Narrow" }).all()).toHaveLength(0);
    await expect
        .poll(() => host.querySelectorAll("[tabindex='0']").length)
        .toBe(2);
});

test("an item with the focus stays when it is scrolled out of view", async () => {
    mount(
        <>
            <style>
                {
                    ".relative { position: relative; } .absolute { position: absolute; }"
                }
            </style>
            <Virtualizer
                count={1000}
                itemSize={20}
                aria-label="Log"
                style={{ height: 100, overflow: "auto" }}
            >
                {(index) => <button type="button">Item {index}</button>}
            </Virtualizer>
        </>,
    );
    const box = page.getByRole("region", { name: "Log" }).element();
    const first = page.getByRole("button", { name: "Item 0", exact: true });
    await expect.element(first).toBeVisible();
    (first.element() as HTMLElement).focus();

    act(() => {
        box.scrollTop = 10_000;
    });

    await expect
        .element(page.getByRole("button", { name: "Item 500" }))
        .toBeVisible();
    await expect.element(first).toHaveFocus();
    await userEvent.keyboard("{Tab}");
    await expect.poll(() => first.query()).toBeNull();
});

test("a file that is taken off gives the focus to the next one", async () => {
    /** A list that starts with two files. */
    const Files = () => {
        const [files, setFiles] = useState<readonly File[]>([
            new File([], "a.txt"),
            new File([], "b.txt"),
        ]);

        return <FileList files={files} onFilesChange={setFiles} />;
    };
    mount(<Files />);

    await userEvent.click(page.getByRole("button", { name: "Remove a.txt" }));
    await expect
        .element(page.getByRole("button", { name: "Remove b.txt" }))
        .toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect.element(page.getByRole("list")).toHaveFocus();
});

test("a search in a table without pages says how many rows it found", async () => {
    mount(
        <DataTableModule
            caption="Team"
            columns={["Name"]}
            rows={["Ada", "Grace"]}
        />,
    );

    await userEvent.fill(page.getByRole("searchbox"), "Ada");

    await expect
        .element(page.getByText("1 row", { exact: true }))
        .toBeInTheDocument();
});

test("a range says that several days are chosen, and a color can have a name", async () => {
    mount(
        <>
            <RangeCalendarModule label="Stay" />
            <ColorPickerModule
                label="Shade"
                swatches={[{ color: "#059669", label: "Emerald" }]}
            />
        </>,
    );

    expect(
        page.getByRole("grid").element().getAttribute("aria-multiselectable"),
    ).toBe("true");
    await userEvent.click(page.getByRole("combobox", { name: "Shade" }));
    const square = page.getByRole("slider", { name: "Color" });
    (square.element() as HTMLElement).focus();
    await userEvent.keyboard("{End}");
    await userEvent.keyboard("{PageUp}");
    expect(square.element().getAttribute("aria-valuetext")).toBe("Saturation 100%, brightness 10%");
    await userEvent.click(page.getByRole("button", { name: "Emerald" }));
    await expect
        .element(page.getByRole("combobox", { name: "Shade" }))
        .toHaveTextContent("#059669");
});

test("a Pagination control with words is named by them, and one without by its label", () => {
    const { host } = mount(
        <Pagination count={3} defaultPage={2}>
            <PaginationPrevious>Back</PaginationPrevious>
            <PaginationLink page={1}>First</PaginationLink>
            <PaginationLink page={3} />
            <PaginationNext />
        </Pagination>,
    );
    expect(
        Array.from(host.querySelectorAll("button"), (button) => [
            button.getAttribute("aria-label"),
            button.textContent,
        ]),
    ).toEqual([
        [null, "Back"],
        [null, "First"],
        ["Page 3", "3"],
        ["Next page", ""],
    ]);
});
