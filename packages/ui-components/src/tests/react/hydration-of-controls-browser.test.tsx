/** Every Component a developer composes in JSX, on one page from the server. */

import { StrictMode } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { expect, test, vi } from "vitest";
import { Accordion } from "../../elements/accordion/react/accordion.js";
import { AccordionItemModule } from "../../modules/accordion-module/react/accordion-item-module.js";
import {
    ActionDialModule,
    ActionDialItem,
} from "../../modules/action-dial-module/react/action-dial-module.js";
import { AutoCompleteModule } from "../../modules/auto-complete-module/react/auto-complete-module.js";
import { CalendarModule } from "../../modules/calendar-module/react/calendar-module.js";
import { RangeCalendarModule } from "../../modules/calendar-module/react/range-calendar-module.js";
import {
    CarouselArrows,
    CarouselDots,
} from "../../elements/carousel/react/carousel.js";
import { CarouselModule } from "../../modules/carousel-module/react/carousel-module.js";
import { BarChart } from "../../elements/chart/react/bar-chart.js";
import { AreaChart, LineChart } from "../../elements/chart/react/line-chart.js";
import { PieChart } from "../../elements/chart/react/pie-chart.js";
import { RadarChart } from "../../elements/chart/react/radar-chart.js";
import { RadialChart } from "../../elements/chart/react/radial-chart.js";
import { Checkbox } from "../../elements/checkbox/react/checkbox.js";
import { CollapsibleModule } from "../../modules/collapsible-module/react/collapsible-module.js";
import { ColorPickerModule } from "../../modules/color-picker-module/react/color-picker-module.js";
import { GradientPickerModule } from "../../modules/color-picker-module/react/gradient-picker-module.js";
import { CommandModule } from "../../modules/command-module/react/command-module.js";
import { ContextMenuModule } from "../../modules/context-menu-module/react/context-menu-module.js";
import { DataTable } from "../../elements/data-table/react/data-table.js";
import { useDataTable } from "../../elements/data-table/react/use-data-table.js";
import { DatePickerModule } from "../../modules/date-time-picker-module/react/date-picker-module.js";
import { DateRangePickerModule } from "../../modules/date-time-picker-module/react/date-range-picker-module.js";
import { DateTimePickerModule } from "../../modules/date-time-picker-module/react/date-time-picker-module.js";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from "../../elements/dropdown-menu/react/dropdown-menu.js";
import { DropdownMenuItem } from "../../elements/dropdown-menu/react/dropdown-menu-item.js";
import { DualListboxModule } from "../../modules/dual-listbox-module/react/dual-listbox-module.js";
import { FileInputModule } from "../../modules/file-input-module/react/file-input-module.js";
import { ImageInputModule } from "../../modules/file-input-module/react/image-input-module.js";
import { FieldModule } from "../../modules/field-module/react/field-module.js";
import { useAppForm } from "../../elements/form/react/form.js";
import { GalleryModule } from "../../modules/gallery-module/react/gallery-module.js";
import { HoverCardModule } from "../../modules/hover-card-module/react/hover-card-module.js";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "../../elements/input-group/react/input-group.js";
import { InputOtp } from "../../elements/input-otp/react/input-otp.js";
import { Input } from "../../elements/input/react/input.js";
import { PaginationModule } from "../../modules/pagination-module/react/pagination-module.js";
import {
    Popover,
    PopoverContent,
    PopoverTitle,
    PopoverTrigger,
} from "../../elements/popover/react/popover.js";
import {
    RadioGroup,
    RadioGroupItem,
} from "../../elements/radio-group/react/radio-group.js";
import { Rating } from "../../elements/rating/react/rating.js";
import { MultiSelectModule } from "../../modules/select-module/react/multi-select-module.js";
import { SelectModule } from "../../modules/select-module/react/select-module.js";
import { Slider } from "../../elements/slider/react/slider.js";
import { StepModule } from "../../modules/stepper-module/react/step-module.js";
import { Stepper } from "../../elements/stepper/react/stepper.js";
import { Switch } from "../../elements/switch/react/switch.js";
import { Tab, TabList } from "../../elements/tabs/react/tabs.js";
import { TabsModule } from "../../modules/tabs-module/react/tabs-module.js";
import { TabPanel } from "../../elements/tabs/react/tab-panel.js";
import { Textarea } from "../../elements/textarea/react/textarea.js";
import { TimePickerModule } from "../../modules/time-picker-module/react/time-picker-module.js";
import { Toaster } from "../../elements/toast/react/toaster.js";
import {
    ToggleGroup,
    ToggleGroupItem,
} from "../../elements/toggle-group/react/toggle-group.js";
import { Toggle } from "../../elements/toggle/react/toggle.js";
import { TooltipModule } from "../../modules/tooltip-module/react/tooltip-module.js";
import { TourModule } from "../../modules/tour-module/react/tour-module.js";
import { TreeItemModule } from "../../modules/tree-view-module/react/tree-item-module.js";
import { TreeView } from "../../elements/tree-view/react/tree-view.js";

const options = [
    { value: "a", label: "A" },
    { value: "b", label: "B" },
];
const labels = ["Mon", "Tue", "Wed"];
const series = [
    { name: "Web", values: [1, 3, 2] },
    { name: "Shop", values: [2, 1, 4] },
];
const items = [
    { name: "Phone", value: 60 },
    { name: "Desktop", value: 40 },
];
const picture = {
    src: "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7",
    alt: "A dot",
};
const people = [{ name: "Ada", age: 36 }];

/** The Components that need a hook. */
function Data() {
    const table = useDataTable({
        rows: people,
        idOf: ({ name }) => name,
        columns: [{ id: "name", header: "Name", value: ({ name }) => name }],
    });
    const form = useAppForm({ defaultValues: { city: "Paris" } });

    return (
        <>
            <DataTable caption="People" table={table} pickable />
            <form.AppForm>
                <form.Form>
                    <form.AppField name="city">
                        {(field) => (
                            <field.FormField label="City">
                                {(control) => (
                                    <Input
                                        {...control}
                                        defaultValue={field.state.value}
                                    />
                                )}
                            </field.FormField>
                        )}
                    </form.AppField>
                    <form.FormSubmit>Save</form.FormSubmit>
                </form.Form>
            </form.AppForm>
        </>
    );
}

const page = (
    <StrictMode>
        <FieldModule label="Name">
            {(control) => <Input {...control} />}
        </FieldModule>
        <InputGroup>
            <InputGroupAddon>kg</InputGroupAddon>
            <InputGroupInput aria-label="Weight" />
        </InputGroup>
        <InputOtp label="Code" />
        <Textarea aria-label="Notes" resize="auto" />
        <Checkbox aria-label="Terms" indeterminate />
        <Switch aria-label="News" defaultChecked />
        <Toggle aria-label="Bold">B</Toggle>
        <ToggleGroup label="Alignment" defaultValue={["left"]}>
            <ToggleGroupItem value="left">Left</ToggleGroupItem>
        </ToggleGroup>
        <RadioGroup label="Plan" defaultValue="free">
            <RadioGroupItem value="free">Free</RadioGroupItem>
        </RadioGroup>
        <Rating label="Rating" defaultValue={3} />
        <Slider label="Price" defaultValue={[20, 80]} />
        <FileInputModule label="Files" />
        <ImageInputModule label="Picture" />
        <SelectModule aria-label="Country" options={options} />
        <MultiSelectModule aria-label="Days" options={options} />
        <AutoCompleteModule aria-label="Town" options={options} />
        <DatePickerModule aria-label="Day" />
        <DateRangePickerModule aria-label="Stay" />
        <DateTimePickerModule aria-label="Start" />
        <TimePickerModule aria-label="Opens" />
        <ColorPickerModule aria-label="Color" />
        <GradientPickerModule label="Background" />
        <CalendarModule label="Arrival" />
        <RangeCalendarModule label="Nights" />
        <CommandModule
            label="Commands"
            options={options}
            onSelect={() => undefined}
        />
        <DualListboxModule label="Columns" options={options} />
        <Accordion defaultValue={["a"]}>
            <AccordionItemModule value="a" title="Shipping">
                Two days.
            </AccordionItemModule>
        </Accordion>
        <CollapsibleModule title="More">Words.</CollapsibleModule>
        <TabsModule defaultValue="a">
            <TabList label="Settings">
                <Tab value="a">Account</Tab>
            </TabList>
            <TabPanel value="a">Name.</TabPanel>
        </TabsModule>
        <Stepper defaultValue={1}>
            <StepModule title="Cart" />
            <StepModule title="Address" />
        </Stepper>
        <PaginationModule count={9} />
        <TreeView label="Tree" defaultExpanded={["src"]}>
            <TreeItemModule value="src" label="src">
                <TreeItemModule value="main" label="main" />
            </TreeItemModule>
        </TreeView>
        <Popover defaultOpen>
            <PopoverTrigger>Filters</PopoverTrigger>
            <PopoverContent>
                <PopoverTitle>In stock</PopoverTitle>
            </PopoverContent>
        </Popover>
        <DropdownMenu>
            <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
            <DropdownMenuContent>
                <DropdownMenuItem>Copy</DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
        <ContextMenuModule
            label="File"
            items={<DropdownMenuItem>Rename</DropdownMenuItem>}
        >
            <p id="target">report.pdf</p>
        </ContextMenuModule>
        <TooltipModule label="Help">
            <button type="button">Info</button>
        </TooltipModule>
        <HoverCardModule trigger={<a href="#ada">Ada</a>}>
            First.
        </HoverCardModule>
        <ActionDialModule label="Create">
            <ActionDialItem label="Page">+</ActionDialItem>
        </ActionDialModule>
        <TourModule steps={[{ target: "#target", title: "Here" }]} />
        <Toaster />
        <CarouselModule
            label="Rooms"
            autoPlay={60_000}
            controls={
                <>
                    <CarouselArrows />
                    <CarouselDots />
                </>
            }
        >
            {["One", "Two"]}
        </CarouselModule>
        <GalleryModule label="Pictures" pictures={[picture]} />
        <BarChart label="Bars" labels={labels} series={series} />
        <LineChart label="Lines" labels={labels} series={series} />
        <AreaChart label="Areas" labels={labels} series={series} />
        <RadarChart label="Radar" labels={labels} series={series} />
        <PieChart label="Pie" items={items} />
        <RadialChart label="Radial" items={items} />
        <Data />
    </StrictMode>
);

test("a server page with every control, popup and chart comes alive without a complaint", async () => {
    const complain = vi
        .spyOn(console, "error")
        .mockImplementation(() => undefined);
    const onRecoverableError = vi.fn();
    const host = document.createElement("div");
    host.innerHTML = renderToString(page);
    document.body.append(host);
    const elements = host.querySelectorAll("button, input").length;
    const root = hydrateRoot(host, page, { onRecoverableError });

    try {
        await expect
            .poll(() => document.querySelector(":popover-open")?.textContent)
            .toBe("In stock");
        expect(elements).toBeGreaterThan(100);
        expect(onRecoverableError).not.toHaveBeenCalled();
        expect(complain).not.toHaveBeenCalled();

        // One id twice would tie a name or a panel to the wrong element.
        const ids = Array.from(
            document.querySelectorAll("[id]"),
            ({ id }) => id,
        );
        expect(new Set(ids).size).toBe(ids.length);
        for (const field of host.querySelectorAll("[aria-labelledby], [aria-describedby], [aria-controls]")) {
            for (const name of [
                "aria-labelledby",
                "aria-describedby",
                "aria-controls",
            ]) {
                for (const id of field.getAttribute(name)?.split(" ") ?? []) {
                    expect(
                        document.getElementById(id),
                        `${name} ${id} of ${field.outerHTML.slice(0, 200)}`,
                    ).not.toBeNull();
                }
            }
        }
    } finally {
        root.unmount();
        host.remove();
        complain.mockRestore();
    }
});
