/**
 * What a Component reads of the page while an app keeps its element, as the React
 * Compiler makes an app do. The state of the app changes what is in the Component
 * or beside it, and not its Props, so the Component is not drawn again.
 */

import { act, createContext, useContext, type ReactNode } from "react";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import {
    Breadcrumb,
    BreadcrumbItem,
} from "../../elements/breadcrumb/react/breadcrumb.js";
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
} from "../../elements/carousel/react/carousel.js";
import { ColorPickerFields } from "../../elements/color-picker/react/color-field-parts.js";
import { ColorPicker } from "../../elements/color-picker/react/color-picker.js";
import { Link } from "../../elements/link/react/link.js";
import {
    Menubar,
    MenubarContent,
    MenubarMenu,
    MenubarTrigger,
} from "../../elements/menubar/react/menubar.js";
import { Sheet, SheetContent } from "../../elements/sheet/react/sheet.js";
import {
    Sortable,
    SortableGroup,
    SortableItem,
} from "../../elements/sortable/react/sortable.js";
import { Tab, TabList, Tabs } from "../../elements/tabs/react/tabs.js";
import {
    TimePicker,
    TimePickerTrigger,
} from "../../elements/time-picker/react/time-picker.js";
import {
    Tour,
    TourContent,
    TourTitle,
} from "../../elements/tour/react/tour.js";
import {
    ActionBar,
    ActionBarCount,
} from "../../modules/action-bar/react/action-bar.js";
import { EmojiPickerModule } from "../../modules/emoji-picker-module/react/emoji-picker-module.js";
import {
    Questionnaire,
    QuestionnaireItem,
    QuestionnaireProgress,
    QuestionnaireTitle,
} from "../../modules/questionnaire/react/questionnaire.js";
import { SelectModule } from "../../modules/select-module/react/select-module.js";
import { ShowMore } from "../../modules/show-more/react/show-more.js";
import { TimePickerModule } from "../../modules/time-picker-module/react/time-picker-module.js";
import { TreeSelect } from "../../modules/tree-select/react/tree-select.js";
import { mount } from "../mount.js";
import { stylePage } from "../style-page.js";
import { swipe } from "../swipe.js";

const Changed = createContext(false);

/** Draws `from`, and `to` once the state of the app has changed. */
function Switch({
    from,
    to,
}: {
    readonly from: ReactNode;
    readonly to: ReactNode;
}): ReactNode {
    return useContext(Changed) ? to : from;
}

/** Draws a tree, and gives how to change the state around it. */
function keep(tree: ReactNode): {
    readonly host: HTMLElement;
    readonly change: (changed?: boolean) => void;
} {
    const { host, redraw } = mount(<Changed value={false}>{tree}</Changed>);

    return {
        host,
        change(changed = true) {
            redraw(<Changed value={changed}>{tree}</Changed>);
        },
    };
}

/** Waits until the page has told of every size that changed. */
async function settle(): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 100));
}

test("the Tab stop of a row of tabs leaves one that is disabled", async () => {
    const { change } = keep(
        <Tabs defaultValue="one">
            <TabList label="Parts">
                <Switch
                    from={<Tab value="one">One</Tab>}
                    to={
                        <Tab value="one" disabled>
                            One
                        </Tab>
                    }
                />
                <Tab value="two">Two</Tab>
            </TabList>
        </Tabs>,
    );
    const second = page.getByRole("tab", { name: "Two" });
    expect(second.element().tabIndex).toBe(-1);

    change();

    await expect.element(second).toHaveAttribute("tabindex", "0");
});

test("the Tab stop of a Menubar leaves a button that is gone, and its menu closes", async () => {
    const { change } = keep(
        <Menubar label="Main">
            <Switch
                from={
                    <MenubarMenu>
                        <MenubarTrigger>File</MenubarTrigger>
                        <MenubarContent>Save</MenubarContent>
                    </MenubarMenu>
                }
                to={null}
            />
            <MenubarMenu>
                <MenubarTrigger>Edit</MenubarTrigger>
                <MenubarContent>Undo</MenubarContent>
            </MenubarMenu>
        </Menubar>,
    );
    await page.getByRole("menuitem", { name: "File" }).click();
    const second = page.getByRole("menuitem", { name: "Edit" });
    expect(second.element().tabIndex).toBe(-1);

    change();

    await expect.element(second).toHaveAttribute("tabindex", "0");
});

test("a lifted item is dropped when its list is disabled", async () => {
    const values = { todo: ["write"] };
    const item = (
        <SortableItem key="write" value="write">
            Write
        </SortableItem>
    );
    const { host, change } = keep(
        <SortableGroup values={values} onValuesChange={() => undefined}>
            <Switch
                from={
                    <Sortable list="todo" label="To do">
                        {item}
                    </Sortable>
                }
                to={
                    <Sortable list="todo" label="To do" disabled>
                        {item}
                    </Sortable>
                }
            />
        </SortableGroup>,
    );
    const row = host.querySelector("li") as HTMLElement;
    row.focus();
    await userEvent.keyboard(" ");
    expect(row.dataset["state"]).toBe("lifted");

    change();

    await expect.poll(() => row.dataset["state"]).toBeUndefined();
});

test("a Tour goes to its part when that comes into the page, and leaves it", async () => {
    const { host, change } = keep(
        <>
            <Switch
                from={null}
                to={
                    <p id="late" style={{ width: 100 }}>
                        Late
                    </p>
                }
            />
            <Tour defaultOpen steps={[{ target: "#late", title: "Late" }]}>
                <TourContent>
                    <TourTitle />
                </TourContent>
            </Tour>
        </>,
    );
    const light = host.querySelector("[data-slot=tour-spotlight]") as HTMLElement;
    expect(light.style.width).toBe("");

    change();
    await expect.poll(() => light.style.width).toBe("112px");

    change(false);
    await expect.poll(() => light.style.width).toBe("");
});

test("the steps of a Breadcrumb come back from its menu when one gets shorter", async () => {
    const { host, change } = keep(
        <div>
            <Breadcrumb>
                <BreadcrumbItem>
                    <Link href="/">Home</Link>
                </BreadcrumbItem>
                <BreadcrumbItem>
                    <Link href="/docs">
                        <Switch from={"Documentation ".repeat(5)} to="Docs" />
                    </Link>
                </BreadcrumbItem>
                <BreadcrumbItem>Breadcrumb</BreadcrumbItem>
            </Breadcrumb>
        </div>,
    );
    await stylePage();
    (host.firstElementChild as HTMLElement).style.width = "350px";
    const more = () => host.querySelector("[data-slot=breadcrumb-more]");
    await expect.poll(more).not.toBeNull();
    await settle();

    change();

    await expect.poll(more).toBeNull();
});

test("a ShowMore finds words that grow, and a control in what is cut", async () => {
    const { host, change } = keep(
        <div style={{ width: 200, lineHeight: "20px" }}>
            <ShowMore lines={1}>
                <Switch
                    from="One line"
                    to={
                        <>
                            {"Words on many lines. ".repeat(10)}
                            <a href="/more">Link</a>
                        </>
                    }
                />
            </ShowMore>
        </div>,
    );
    await stylePage();
    await settle();
    expect(host.querySelector("button")).toBeNull();

    change();

    await expect.poll(() => host.querySelector("button")).not.toBeNull();
    expect(host.querySelector("a")?.inert).toBe(true);
});

test("a ShowMore cuts off a control that comes later", async () => {
    const words = "Words on many lines. ".repeat(10);
    const { host, change } = keep(
        <div style={{ width: 200 }}>
            <ShowMore lines={1}>
                {words}
                <Switch from={null} to={<a href="/more">Link</a>} />
            </ShowMore>
        </div>,
    );
    await stylePage();
    await settle();

    change();

    await expect.poll(() => host.querySelector("a")?.inert).toBe(true);
});

test("an ActionBar says the number that changes inside its words", async () => {
    const { change } = keep(
        <ActionBar label="Selected">
            <ActionBarCount>
                <Switch from="1" to="2" /> selected
            </ActionBarCount>
        </ActionBar>,
    );
    const status = page.getByRole("status");
    await expect.element(status).toHaveTextContent("1 selected");

    change();

    await expect.element(status).toHaveTextContent("2 selected");
});

test("a Questionnaire follows the order of its questions", async () => {
    const one = (
        <QuestionnaireItem key="one" name="one">
            <QuestionnaireTitle>One</QuestionnaireTitle>
        </QuestionnaireItem>
    );
    const two = (
        <QuestionnaireItem key="two" name="two">
            <QuestionnaireTitle>Two</QuestionnaireTitle>
        </QuestionnaireItem>
    );
    const { host, change } = keep(
        <Questionnaire defaultStep="one">
            <QuestionnaireProgress />
            <Switch from={[one, two]} to={[two, one]} />
        </Questionnaire>,
    );
    const at = () =>
        host.querySelector("[data-slot=questionnaire-progress]")?.textContent;
    await expect.poll(at).toContain("1 of 2");

    change();

    await expect.poll(at).toContain("2 of 2");
});

test("a Carousel measures slides that come later", async () => {
    const row = (
        <>
            <CarouselContent>
                <Switch
                    from={[<CarouselItem key="One">One</CarouselItem>]}
                    to={["One", "Two", "Three"].map((name) => (
                        <CarouselItem key={name}>{name}</CarouselItem>
                    ))}
                />
            </CarouselContent>
            <CarouselNext />
        </>
    );
    /** The app gives the number of slides, and keeps what is inside. */
    function Rooms(): ReactNode {
        return (
            <Carousel
                label="Rooms"
                count={useContext(Changed) ? 3 : 1}
                style={{ width: 300 }}
            >
                {row}
            </Carousel>
        );
    }
    const { change } = keep(<Rooms />);
    await stylePage();
    const next = page.getByRole("button", { name: "Next slide" });
    await expect.element(next).toBeDisabled();
    await settle();

    change();

    await expect.element(next).toBeEnabled();
});

test("a finger drags a Sheet to its edge after the page turned to right to left", async () => {
    const onOpenChange = vi.fn();
    const { host } = mount(
        <Sheet defaultOpen onOpenChange={onOpenChange}>
            <SheetContent aria-label="Menu">Words</SheetContent>
        </Sheet>,
    );
    const sheet = document.querySelector("dialog") as HTMLElement;
    host.dir = "rtl";
    sheet.dir = "rtl";

    await swipe(sheet, [[-400, 0]]);

    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false);
});

/** Gives a control with a label elsewhere on the page, whose words change. */
function labelled(control: ReactNode, id = "field"): ReactNode {
    return (
        <>
            <label htmlFor={id}>
                <Switch from="Start" to="Début" />
            </label>
            {control}
        </>
    );
}

test.each([
    ["TimePicker", <TimePickerModule key="time" id="field" />],
    [
        "ColorPicker",
        <ColorPicker key="color" id="field">
            <ColorPickerFields />
        </ColorPicker>,
    ],
])("the name of a %s follows its label", async (_, control) => {
    const { host, change } = keep(labelled(control));
    const name = () =>
        host.querySelector("[role=group]")?.getAttribute("aria-label");
    expect(name()).toBe("Start");

    change();

    await expect.poll(name).toBe("Début");
});

const items = [{ value: "one", label: "One" }];
test.each([
    ["TimePicker", <TimePickerModule key="time" id="field" />],
    ["Select", <SelectModule key="select" id="field" options={items} />],
    ["TreeSelect", <TreeSelect key="tree" id="field" items={items} />],
    ["EmojiPicker", <EmojiPickerModule key="emoji" id="field" />],
])("the layer of a %s has the words of its label", async (name, control) => {
    const { host, change } = keep(labelled(control));
    const opener = host.querySelector("[aria-haspopup]") as HTMLButtonElement;
    const layer = () =>
        host
            .querySelector(
                name === "Select" ? "[role=listbox]" : "[role=dialog]",
            )
            ?.getAttribute("aria-label");
    act(() => {
        opener.click();
    });
    await expect.poll(layer).toBe("Start");
    await userEvent.keyboard("{Escape}");
    await expect.poll(layer).toBeUndefined();

    change();
    // The page hears of the new words before a user can press.
    await new Promise((resolve) => setTimeout(resolve));
    act(() => {
        opener.click();
    });

    await expect.poll(layer).toBe("Début");
});

test.each([
    [
        "TimePicker",
        <TimePicker key="time" id="field">
            <TimePickerTrigger />
        </TimePicker>,
    ],
    ["EmojiPicker", <EmojiPickerModule key="emoji" id="field" />],
])("a label that comes later names the button of a %s", async (_, control) => {
    const { host, change } = keep(
        <>
            <Switch from={null} to={<label htmlFor="field">Start</label>} />
            {control}
        </>,
    );
    const button = host.querySelector("#field") as HTMLElement;
    expect(button.ariaLabel).not.toBeNull();

    change();

    await expect.poll(() => button.ariaLabel).toBeNull();
});
