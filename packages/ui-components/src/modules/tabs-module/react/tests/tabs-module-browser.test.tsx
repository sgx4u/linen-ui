import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { Tab, TabList } from "../../../../elements/tabs/react/tabs.js";
import { mount } from "../../../../tests/mount.js";
import { TabsModule } from "../tabs-module.js";

const tab = (name: string): HTMLElement =>
    page.getByRole("tab", { name }).element() as HTMLElement;

test("words make the row, and the first tab starts chosen", () => {
    mount(<TabsModule label="Settings" tabs={["Account", "Billing"]} />);

    expect(tab("Account").getAttribute("aria-selected")).toBe("true");
});

test("items make the row and the panels, and their Props come last", async () => {
    const { host } = mount(
        <TabsModule
            label="Settings"
            listProps={{ id: "row" }}
            triggerProps={{ className: "p-9", title: "Every" }}
            contentProps={{ className: "m-9" }}
            items={[
                { value: "account", label: "Account", content: "Name" },
                {
                    value: "billing",
                    label: "Billing",
                    content: "Cards",
                    triggerProps: { title: "Own" },
                    contentProps: { title: "Cards panel" },
                },
            ]}
        />,
    );
    expect(tab("Account").getAttribute("aria-selected")).toBe("true");
    expect(host.querySelector("#row")?.getAttribute("role")).toBe("tablist");
    expect([tab("Account").title, tab("Billing").title]).toEqual([
        "Every",
        "Own",
    ]);
    expect(tab("Account").className).toContain("p-9");

    await userEvent.click(tab("Billing"));

    const panel = host.querySelector("[role=tabpanel]") as HTMLElement;
    expect(panel.textContent).toBe("Cards");
    expect(panel.className).toContain("m-9");
});

test("items that come or change later leave the first one chosen", async () => {
    const onValueChange = vi.fn();
    const draw = (...names: string[]) => (
        <TabsModule
            label="Files"
            items={names.map((name) => ({
                value: name,
                label: name,
                content: `About ${name}`,
                triggerProps: { disabled: name === "off" },
            }))}
            onValueChange={onValueChange}
        />
    );
    const { host, redraw } = mount(draw());
    const shown = (): (string | null | undefined)[] => [
        host.querySelector("[role=tab][aria-selected=true]")?.textContent,
        host.querySelector("[role=tabpanel]")?.textContent,
    ];
    expect(shown()).toEqual([undefined, undefined]);

    redraw(draw("off", "a", "b"));
    expect(shown()).toEqual(["a", "About a"]);
    await userEvent.click(tab("a"));
    expect(onValueChange).not.toHaveBeenCalled();
    await userEvent.click(tab("b"));
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("b");
    redraw(draw("c", "b"));
    expect(shown()).toEqual(["b", "About b"]);
    redraw(draw("c"));
    expect(shown()).toEqual(["c", "About c"]);
});

test("tabs that come later leave the first one chosen", () => {
    const { redraw } = mount(<TabsModule label="Settings" tabs={[]} />);
    redraw(<TabsModule label="Settings" tabs={["Account", "Billing"]} />);

    expect(tab("Account").getAttribute("aria-selected")).toBe("true");
});

test("a value of the app stays, and so does one for a row in the children", () => {
    const { host, redraw } = mount(
        <TabsModule label="Settings" tabs={["Account"]} value="Billing" />,
    );
    expect(tab("Account").getAttribute("aria-selected")).toBe("false");

    redraw(
        <TabsModule key="own" defaultValue="billing">
            <TabList label="Settings">
                <Tab value="account">Account</Tab>
                <Tab value="billing">Billing</Tab>
            </TabList>
        </TabsModule>,
    );
    expect(
        host.querySelector("[role=tab][aria-selected=true]")?.textContent,
    ).toBe("Billing");
});
