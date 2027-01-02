import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { conformanceOf } from "linen-ui";
import { tabsDefinition } from "../../core/tabs-definition.js";
import { mount } from "../../../../tests/mount.js";
import {
    TabsModule,
    type TabsModulePropsType,
} from "../../../../modules/tabs-module/react/tabs-module.js";
import { Tab, TabList, Tabs } from "../tabs.js";
import { TabPanel } from "../tab-panel.js";

const settings = (props: TabsModulePropsType) => (
    <TabsModule {...props}>
        <TabList label="Settings">
            <Tab value="account">Account</Tab>
            <Tab value="locked" disabled>
                Locked
            </Tab>
            <Tab value="billing">Billing</Tab>
        </TabList>
        <TabPanel value="account">
            <input aria-label="Name" />
        </TabPanel>
        <TabPanel value="billing" keepMounted>
            <input aria-label="Card" />
        </TabPanel>
    </TabsModule>
);

const tab = (name: string): HTMLElement =>
    page.getByRole("tab", { name }).element() as HTMLElement;
const panelText = (host: HTMLElement): string[] =>
    [
        ...host.querySelectorAll<HTMLElement>("[role=tabpanel]:not([hidden])"),
    ].map((panel) => panel.querySelector("input")?.ariaLabel ?? "");

test("a press chooses a tab, and its panel is labelled by it", async () => {
    const onValueChange = vi.fn();
    const { host } = mount(
        settings({ defaultValue: "account", onValueChange }),
    );
    expect(panelText(host)).toEqual(["Name"]);

    await userEvent.click(tab("Billing"));

    expect(onValueChange).toHaveBeenLastCalledWith("billing");
    expect(panelText(host)).toEqual(["Card"]);
    expect(tab("Billing").getAttribute("aria-selected")).toBe("true");
    const panel = host.querySelector("[role=tabpanel]") as HTMLElement;
    expect(tab("Billing").getAttribute("aria-controls")).toBe(panel.id);
    expect(panel.getAttribute("aria-labelledby")).toBe(tab("Billing").id);
    expect(tab("Account").hasAttribute("aria-controls")).toBe(false);
    expect(conformanceOf(tabsDefinition).run({ root: host })).toEqual([]);
});

test("a kept panel keeps what was typed while another is shown", async () => {
    mount(settings({ defaultValue: "billing" }));
    const card = (): HTMLInputElement =>
        page
            .getByRole("textbox", { name: "Card" })
            .element() as HTMLInputElement;
    await userEvent.fill(card(), "4242");

    await userEvent.click(tab("Account"));
    await userEvent.click(tab("Billing"));

    expect(card().value).toBe("4242");
});

test("only the chosen tab is a tab stop, and the arrows choose another, past a disabled one", async () => {
    const onValueChange = vi.fn();
    mount(settings({ defaultValue: "account", onValueChange }));
    expect([tab("Account").tabIndex, tab("Billing").tabIndex]).toEqual([0, -1]);

    tab("Account").focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(tab("Billing"));
    expect(onValueChange).toHaveBeenLastCalledWith("billing");
    await userEvent.keyboard("{Home}");
    expect(document.activeElement).toBe(tab("Account"));
    await userEvent.keyboard("{End}");
    expect(document.activeElement).toBe(tab("Billing"));
    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(tab("Billing"));
});

test("vertical tabs move with the up and down arrows", async () => {
    mount(
        settings({
            defaultValue: "account",
            orientation: "vertical",
            variant: "underline",
        }),
    );

    expect(
        page
            .getByRole("tablist", { name: "Settings" })
            .element()
            .getAttribute("aria-orientation"),
    ).toBe("vertical");
    tab("Account").focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(tab("Billing"));
});

test("with no chosen tab every tab is a stop, and a parent decides which is chosen", async () => {
    const onValueChange = vi.fn();
    const { host, redraw } = mount(settings({ onValueChange }));
    expect([tab("Account").tabIndex, tab("Billing").tabIndex]).toEqual([0, 0]);
    expect(panelText(host)).toEqual([]);
    expect(host.querySelector("[role=tablist] > span")).toBeNull();

    redraw(settings({ value: "account", onValueChange }));
    await userEvent.click(tab("Billing"));

    expect(onValueChange).toHaveBeenLastCalledWith("billing");
    expect(panelText(host)).toEqual(["Name"]);
    expect(host.querySelector("[role=tablist] > span")).not.toBeNull();
});

test("a part outside Tabs is an error", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});

    expect(() => mount(<TabList label="x" />)).toThrow("TabList must be inside a Tabs.");
    expect(() => mount(<Tab value="a" />)).toThrow("Tab must be inside a Tabs.");
    expect(() => mount(<TabPanel value="a" />)).toThrow("TabPanel must be inside a Tabs.");

    error.mockRestore();
});

test("Parts composed by hand take native props, and preventDefault keeps a tab unchosen", async () => {
    const onKeyDown = vi.fn();
    const { host } = mount(
        <Tabs defaultValue="a" id="root" className="gap-9">
            <TabList label="Letters" data-kind="row" onKeyDown={onKeyDown}>
                <Tab value="a">Ant</Tab>
                <Tab
                    value="b"
                    className="px-9"
                    onClick={(event) => {
                        event.preventDefault();
                    }}
                >
                    Bee
                </Tab>
            </TabList>
            <TabPanel value="a" lang="en" tabIndex={-1} className="p-9">
                Ants.
            </TabPanel>
        </Tabs>,
    );

    await userEvent.click(tab("Bee"));
    await userEvent.keyboard("{Shift}");

    expect(tab("Ant").getAttribute("aria-selected")).toBe("true");
    expect(tab("Bee").className).toContain("px-9");
    expect(onKeyDown).toHaveBeenCalled();
    expect(host.querySelector("#root")?.className).toContain("gap-9");
    expect(host.querySelector("[data-kind=row]")).not.toBeNull();
    const panel = host.querySelector("[lang]") as HTMLElement;
    expect([panel.tabIndex, panel.className]).toEqual([
        -1,
        expect.stringContaining("p-9"),
    ]);
});

test("a row that is too long scrolls to the chosen tab, and the page stays", () => {
    const names = Array.from({ length: 20 }, (_, index) => `Tab ${index}`);
    /** Tabs far down the page, in a row with place for a few. */
    const long = (value: string) => (
        <div style={{ paddingTop: 3000 }}>
            <Tabs value={value}>
                <TabList
                    label="Many"
                    style={{ display: "flex", width: 200, overflow: "auto" }}
                >
                    {names.map((name) => (
                        <Tab key={name} value={name} style={{ flexShrink: 0 }}>
                            {name}
                        </Tab>
                    ))}
                </TabList>
            </Tabs>
        </div>
    );
    /** Whether the chosen tab is inside the row. */
    const isInView = (): boolean => {
        const row = document
            .querySelector("[role=tablist]")
            ?.getBoundingClientRect() as DOMRect;
        const chosen = document
            .querySelector("[aria-selected=true]")
            ?.getBoundingClientRect() as DOMRect;

        return chosen.left >= row.left - 1 && chosen.right <= row.right + 1;
    };
    const { redraw } = mount(long("Tab 15"));
    expect(isInView()).toBe(true);

    redraw(long("Tab 2"));
    expect(isInView()).toBe(true);
    expect(window.scrollY).toBe(0);
});

test("a row whose tabs come later scrolls to the chosen one, and then stays where the user scrolls it", () => {
    /** A narrow row with the first tabs of many. */
    const row = (count: number) => (
        <Tabs value="Tab 15">
            <TabList
                label="Many"
                style={{ display: "flex", width: 200, overflow: "auto" }}
            >
                {Array.from({ length: count }, (_, index) => (
                    <Tab
                        key={index}
                        value={`Tab ${index}`}
                        style={{ flexShrink: 0 }}
                    >
                        Tab {index}
                    </Tab>
                ))}
            </TabList>
        </Tabs>
    );
    const { host, redraw } = mount(row(0));
    const list = host.querySelector("[role=tablist]") as HTMLElement;

    redraw(row(20));
    const view = list.getBoundingClientRect();
    const chosen = tab("Tab 15").getBoundingClientRect();
    expect(chosen.left).toBeGreaterThanOrEqual(view.left - 1);
    expect(chosen.right).toBeLessThanOrEqual(view.right + 1);

    list.scrollLeft = 0;
    redraw(row(21));
    expect(list.scrollLeft).toBe(0);
});

test("the marker says whether the chosen tab is after the last one", () => {
    const row = (value: string) => (
        <Tabs value={value} variant="pill">
            <TabList label="Teas">
                <Tab value="a">A</Tab>
                <Tab value="b">B</Tab>
                <Tab value="c">C</Tab>
            </TabList>
        </Tabs>
    );
    const { host, redraw } = mount(row("b"));
    const isNext = (): boolean | undefined =>
        host.querySelector("[data-slot=tab-marker]")?.hasAttribute("data-next");

    expect(isNext()).toBe(false);
    redraw(row("c"));
    expect(isNext()).toBe(true);
    redraw(row("a"));
    expect(isNext()).toBe(false);
    redraw(row(""));
    redraw(row("b"));
    expect(isNext()).toBe(true);
});

test("a row that is too long fades the edges that hide tabs, and one that stands does not", async () => {
    /** Tabs in a row with place for a few. */
    const long = (orientation: "horizontal" | "vertical") => (
        <Tabs defaultValue="Tab 0" orientation={orientation}>
            <TabList
                label="Many"
                style={{ display: "flex", width: 200, overflow: "auto" }}
            >
                {Array.from({ length: 20 }, (_, index) => (
                    <Tab
                        key={index}
                        value={`Tab ${index}`}
                        style={{ flexShrink: 0 }}
                    >
                        Tab {index}
                    </Tab>
                ))}
            </TabList>
        </Tabs>
    );
    const { host, redraw } = mount(long("horizontal"));
    const hints = () => [
        ...host.querySelectorAll<HTMLElement>("[data-slot=scroll-area-hint]"),
    ];
    const row = host.querySelector("[role=tablist]") as HTMLElement;
    await expect.poll(() => hints().length).toBe(1);

    hints()[0]?.click();
    await expect.poll(() => hints().length).toBe(2);
    expect(row.scrollLeft).toBeGreaterThan(0);
    expect(tab("Tab 0").getAttribute("aria-selected")).toBe("true");

    const wheel = new WheelEvent("wheel", { deltaY: 9999, cancelable: true });
    row.dispatchEvent(wheel);
    expect(wheel.defaultPrevented).toBe(true);
    await expect.poll(() => hints().length).toBe(1);

    redraw(long("vertical"));
    await expect.poll(() => hints().length).toBe(0);
});

test("the keys pass over a tab that is hidden, which is no tab stop either", async () => {
    const onValueChange = vi.fn();
    mount(
        <Tabs defaultValue="a" onValueChange={onValueChange}>
            <TabList label="Settings">
                <Tab value="a">A</Tab>
                <Tab value="b" hidden>
                    B
                </Tab>
                <Tab value="c">C</Tab>
                <Tab value="d" style={{ display: "none" }}>
                    D
                </Tab>
            </TabList>
        </Tabs>,
    );
    tab("A").focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(tab("C"));
    await userEvent.keyboard("{Home}{End}");
    expect(document.activeElement).toBe(tab("C"));
    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(tab("A"));
    expect(onValueChange.mock.calls).toEqual([["c"], ["a"], ["c"], ["a"]]);
});

test("Tab reaches a tab that shows when the chosen one is hidden", () => {
    const { redraw } = mount(rowWithHidden(true));
    expect(tab("B").tabIndex).toBe(0);

    redraw(rowWithHidden(false));
    expect(tab("A").tabIndex).toBe(0);
    expect(tab("B").tabIndex).toBe(-1);
});

test("a chosen tab that a style hides gives the stop to one that shows", async () => {
    mount(rowWithHidden(false));
    tab("A").style.display = "none";

    await expect.poll(() => tab("B").tabIndex).toBe(0);
});

/** Two tabs, the chosen one of which can be hidden. */
const rowWithHidden = (hidden: boolean) => (
    <Tabs value="a">
        <TabList label="Settings">
            <Tab value="a" hidden={hidden}>
                A
            </Tab>
            <Tab value="b">B</Tab>
        </TabList>
    </Tabs>
);

test("a row drawn while it is hidden has a tab stop when it shows", () => {
    const { host } = mount(
        <div hidden>
            <Tabs value="gone">
                <TabList label="Settings">
                    <Tab value="a">A</Tab>
                    <Tab value="b">B</Tab>
                </TabList>
            </Tabs>
        </div>,
    );
    (host.firstElementChild as HTMLElement).hidden = false;

    expect([tab("A").tabIndex, tab("B").tabIndex]).toEqual([0, -1]);
});
