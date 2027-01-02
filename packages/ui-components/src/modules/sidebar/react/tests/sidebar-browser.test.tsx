import type { ReactElement } from "react";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { renderToStaticMarkup } from "react-dom/server";
import { conformanceOf } from "linen-ui";
import { sidebarDefinition } from "../../core/sidebar-definition.js";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import { draw } from "../../../../tests/core/draw.js";
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupAction,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarInset,
    SidebarMenu,
    SidebarMenuAction,
    SidebarMenuBadge,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarMenuSkeleton,
    SidebarMenuSub,
    SidebarMenuSubButton,
    SidebarMenuSubItem,
    SidebarProvider,
    SidebarRail,
    SidebarTrigger,
    useSidebar,
    type SidebarProviderPropsType,
    type SidebarPropsType,
} from "../sidebar.js";
import { SidebarModule } from "../sidebar-module.js";

/** The column or Sheet of the Sidebar. */
const sidebarOf = (): HTMLElement =>
    document.querySelector("[data-slot=sidebar]") as HTMLElement;

/** The strip at the edge. */
const railOf = (): HTMLElement | null =>
    document.querySelector("[data-slot=sidebar-rail]");

/** A button that asks through the hook. */
function Toggle() {
    const { toggle, isMobile } = useSidebar();

    return (
        <button type="button" onClick={toggle}>
            {isMobile ? "narrow" : "wide"}
        </button>
    );
}

/** A Sidebar with one of each Part. */
function app(
    provider: SidebarProviderPropsType = {},
    sidebar: SidebarPropsType = {},
) {
    return (
        <SidebarProvider breakpoint={0} {...provider}>
            <Sidebar {...sidebar}>
                <SidebarHeader>Acme</SidebarHeader>
                <SidebarContent>
                    <SidebarGroup label="Pages">
                        <SidebarGroupAction aria-label="Add page">
                            +
                        </SidebarGroupAction>
                        <SidebarMenu>
                            <SidebarMenuItem>
                                <SidebarMenuButton
                                    href="#inbox"
                                    active
                                    tooltip="Inbox"
                                >
                                    <span>Inbox</span>
                                </SidebarMenuButton>
                                <SidebarMenuBadge>4</SidebarMenuBadge>
                                <SidebarMenuAction aria-label="More">
                                    …
                                </SidebarMenuAction>
                            </SidebarMenuItem>
                            <SidebarMenuItem>
                                <SidebarMenuButton active asChild>
                                    <a href="#router">
                                        <span>Router</span>
                                    </a>
                                </SidebarMenuButton>
                                <SidebarMenuSub>
                                    <SidebarMenuSubItem>
                                        <SidebarMenuSubButton active>
                                            Drafts
                                        </SidebarMenuSubButton>
                                    </SidebarMenuSubItem>
                                    <SidebarMenuSubItem>
                                        <SidebarMenuSubButton>
                                            Sent
                                        </SidebarMenuSubButton>
                                    </SidebarMenuSubItem>
                                </SidebarMenuSub>
                            </SidebarMenuItem>
                            <SidebarMenuItem>
                                <SidebarMenuSkeleton />
                            </SidebarMenuItem>
                        </SidebarMenu>
                    </SidebarGroup>
                    <SidebarGroup>
                        <SidebarGroupLabel>Own words</SidebarGroupLabel>
                    </SidebarGroup>
                </SidebarContent>
                <SidebarFooter>Ada</SidebarFooter>
                <SidebarRail />
            </Sidebar>
            <SidebarInset>
                <SidebarTrigger />
                <Toggle />
                <input aria-label="Plain" />
                <div aria-label="Rich" contentEditable tabIndex={0} />
            </SidebarInset>
        </SidebarProvider>
    );
}

const trigger = () => page.getByRole("button", { name: "Toggle sidebar" });

test("the trigger, the hook and the rail fold it, and the Parts are named", async () => {
    const onOpenChange = vi.fn();
    const onClick = vi.fn();
    const { host } = mount(app({ onOpenChange }));

    await expect
        .element(page.getByRole("complementary", { name: "Sidebar" }))
        .toBeVisible();
    await expect
        .element(page.getByRole("group", { name: "Pages" }))
        .toBeVisible();
    await expect
        .element(page.getByRole("group", { name: "Own words" }))
        .toBeVisible();
    const inbox = page.getByRole("link", { name: "Inbox" }).element();
    expect(inbox.getAttribute("aria-current")).toBe("page");
    expect(
        page
            .getByRole("link", { name: "Router" })
            .element()
            .getAttribute("aria-current"),
    ).toBe("page");
    const drafts = page.getByRole("button", { name: "Drafts" }).element();
    expect(drafts.hasAttribute("aria-current")).toBe(false);
    expect(drafts.hasAttribute("data-active")).toBe(true);
    const sent = page.getByRole("button", { name: "Sent" }).element();
    expect(sent.hasAttribute("data-active")).toBe(false);
    expect(trigger().element().getAttribute("aria-controls")).toBe(
        sidebarOf().id,
    );
    expect(conformanceOf(sidebarDefinition).run({ root: host })).toEqual([]);

    await userEvent.click(trigger());
    expect(sidebarOf().dataset["collapsed"]).toBe("offcanvas");
    await expect.element(trigger()).toHaveAttribute("aria-expanded", "false");
    expect(onOpenChange).toHaveBeenLastCalledWith(false);

    await userEvent.click(page.getByRole("button", { name: "wide" }));
    expect(sidebarOf().dataset["collapsed"]).toBeUndefined();

    (railOf() as HTMLElement).click();
    await expect.poll(() => sidebarOf().dataset["collapsed"]).toBe("offcanvas");
    expect(railOf()?.tabIndex).toBe(-1);
    expect(onClick).not.toHaveBeenCalled();
});

test("its middle and the page beside it are tab stops while they have more than they show", async () => {
    const tree = (height: number) => (
        <div style={{ height: 300 }}>
            <SidebarProvider breakpoint={0}>
                <Sidebar>
                    <SidebarContent>
                        <div style={{ height, flexShrink: 0 }}>Links</div>
                    </SidebarContent>
                </Sidebar>
                <SidebarInset>
                    <div style={{ height, flexShrink: 0 }}>Words</div>
                </SidebarInset>
            </SidebarProvider>
        </div>
    );
    const stops = () =>
        ["content", "inset"].map(
            (name) =>
                document.querySelector<HTMLElement>(
                    `[data-slot=sidebar-${name}]`,
                )?.tabIndex,
        );
    const { redraw } = mount(tree(2000));
    await stylePage();
    await expect.poll(stops).toEqual([0, 0]);

    redraw(tree(40));
    await expect.poll(stops).toEqual([-1, -1]);
});

test("folded out of sight it takes no focus, and the rail stays", () => {
    const shown = draw(
        renderToStaticMarkup(
            <SidebarProvider defaultOpen={false}>
                <Sidebar>
                    <a href="#x" data-target="">
                        Page
                    </a>
                    <SidebarRail />
                </Sidebar>
            </SidebarProvider>,
        ),
    );

    shown.focus();
    expect(document.activeElement).not.toBe(shown);
    expect(getComputedStyle(railOf() as Element).visibility).toBe("visible");
});

test("folded to icons a row with a badge is still a square", () => {
    const row = draw(
        renderToStaticMarkup(
            <SidebarProvider breakpoint={0} defaultOpen={false}>
                <Sidebar collapsible="icon">
                    <SidebarMenu>
                        <SidebarMenuItem>
                            <SidebarMenuButton data-target="">
                                <span>Inbox</span>
                            </SidebarMenuButton>
                            <SidebarMenuBadge>4</SidebarMenuBadge>
                        </SidebarMenuItem>
                    </SidebarMenu>
                </Sidebar>
            </SidebarProvider>,
        ),
    );

    expect(row.getBoundingClientRect().width).toBe(32);
});

test("a long name ends before the badge and the action of its row", () => {
    const row = draw(
        renderToStaticMarkup(
            <SidebarProvider breakpoint={0}>
                <Sidebar>
                    <SidebarMenu>
                        <SidebarMenuItem data-target="">
                            <SidebarMenuButton>
                                <span>
                                    The name of a page that is cut short
                                </span>
                            </SidebarMenuButton>
                            <SidebarMenuAction aria-label="More">
                                …
                            </SidebarMenuAction>
                            <SidebarMenuBadge>12</SidebarMenuBadge>
                        </SidebarMenuItem>
                    </SidebarMenu>
                </Sidebar>
            </SidebarProvider>,
        ),
    );
    const edges = (selector: string) =>
        (row.querySelector(selector) as Element).getBoundingClientRect();
    const badge = edges("[data-slot=sidebar-menu-badge]");

    expect(edges("button span").right).toBeLessThanOrEqual(badge.left);
    expect(badge.right).toBeLessThanOrEqual(
        edges("[data-slot=sidebar-menu-action]").left,
    );
});

test("folded to icons it keeps the names and shows the tooltip", async () => {
    // Room on the left, or the words would turn to the other side.
    const room = {
        collapsible: "icon",
        side: "end",
        style: { width: 100, marginLeft: 200 },
    } as const;
    mount(app({ defaultOpen: false }, room));

    expect(sidebarOf().dataset["collapsed"]).toBe("icon");
    const inbox = page.getByRole("link", { name: "Inbox" });
    await userEvent.hover(inbox);
    await expect.element(page.getByRole("tooltip")).toHaveTextContent("Inbox");
    expect(page.getByRole("tooltip").element().dataset["side"]).toBe("left");
    inbox.element().focus();

    await userEvent.click(trigger());
    expect(sidebarOf().dataset["collapsed"]).toBeUndefined();
    expect(page.getByRole("tooltip").query()).toBeNull();
    // The same button as before, not a new one.
    expect(page.getByRole("link", { name: "Inbox" }).element()).toBe(
        inbox.element(),
    );
});

test("a row with a tooltip keeps the data-slot of the app", () => {
    const { host } = mount(
        <>
            <SidebarMenuButton tooltip="Inbox">Inbox</SidebarMenuButton>
            <SidebarMenuButton tooltip="Sent" {...{ "data-slot": "app-link" }}>
                Sent
            </SidebarMenuButton>
        </>,
    );

    expect(
        [...host.querySelectorAll("button")].map(
            (button) => button.dataset["slot"],
        ),
    ).toEqual(["sidebar-menu-button", "app-link"]);
});

test("the tooltip of a start side points to the content, and none never folds", async () => {
    const { redraw } = mount(
        app({ defaultOpen: false }, { collapsible: "icon" }),
    );
    await userEvent.hover(page.getByRole("link", { name: "Inbox" }));
    await expect.element(page.getByRole("tooltip")).toBeVisible();
    expect(page.getByRole("tooltip").element().dataset["side"]).toBe("right");

    redraw(app({ open: false }, { collapsible: "none" }));
    expect(sidebarOf().dataset["collapsed"]).toBeUndefined();
});

test("the shortcut toggles, from a plain field too, but not from rich text", async () => {
    const onOpenChange = vi.fn();
    mount(app({ onOpenChange }));
    const press = () => userEvent.keyboard("{Control>}b{/Control}");

    await userEvent.click(page.getByRole("textbox", { name: "Plain" }));
    await press();
    expect(onOpenChange).toHaveBeenCalledTimes(1);

    (document.querySelector("[aria-label=Rich]") as HTMLElement).focus();
    await press();
    expect(onOpenChange).toHaveBeenCalledTimes(1);
});

test("an empty shortcut turns the keys off", async () => {
    const onOpenChange = vi.fn();
    mount(app({ onOpenChange, shortcut: "" }));

    await userEvent.keyboard("{Control>}b{/Control}");
    expect(onOpenChange).not.toHaveBeenCalled();
});

test("a shortcut that is not modifiers and one key throws", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(() => mount(app({ shortcut: "cmd+b" }))).toThrow('Shortcut "cmd+b" is not modifiers and one key');
    spy.mockRestore();
});

test("a shortcut with no Control leaves every field its keys", async () => {
    const onOpenChange = vi.fn();
    mount(app({ onOpenChange, shortcut: "b" }));

    await userEvent.click(page.getByRole("textbox", { name: "Plain" }));
    await userEvent.keyboard("b");
    expect(onOpenChange).not.toHaveBeenCalled();
    trigger().element().focus();
    await userEvent.keyboard("b");
    expect(onOpenChange).toHaveBeenCalledOnce();
});

test("on a narrow screen it is a Sheet that a link closes", async () => {
    const onOpenChange = vi.fn();
    const onClick = vi.fn();
    const { redraw } = mount(
        app({ breakpoint: 100_000, onOpenChange }, { onClick }),
    );
    const dialog = () => sidebarOf() as HTMLDialogElement;

    await expect.element(page.getByText("narrow")).toBeVisible();
    expect(dialog().open).toBe(false);
    expect(railOf()).toBeNull();
    await expect.element(trigger()).toHaveAttribute("aria-expanded", "false");

    await userEvent.click(trigger());
    await expect.poll(() => dialog().open).toBe(true);
    await expect
        .element(page.getByRole("dialog", { name: "Sidebar" }))
        .toBeVisible();

    await userEvent.click(page.getByRole("button", { name: "Drafts" }));
    expect(dialog().open).toBe(true);
    await userEvent.click(page.getByRole("link", { name: "Router" }));
    await expect.poll(() => dialog().open).toBe(false);
    expect(onClick).toHaveBeenCalledTimes(2);

    // A screen that grows drops the Sheet, so it does not come back open.
    await userEvent.click(trigger());
    await expect.poll(() => dialog().open).toBe(true);
    redraw(app({ breakpoint: 0, onOpenChange }));
    expect(sidebarOf().tagName).toBe("ASIDE");
    redraw(app({ breakpoint: 100_000, onOpenChange }));
    expect(dialog().open).toBe(false);
    expect(onOpenChange).not.toHaveBeenCalled();
});

test("the Sheet has a button that closes it", async () => {
    mount(app({ breakpoint: 100_000 }, { closeLabel: "Shut" }));
    await userEvent.click(trigger());
    const close = page.getByRole("button", { name: "Shut" });
    close.element().focus();
    await userEvent.keyboard("{Enter}");

    await expect
        .poll(() => (sidebarOf() as HTMLDialogElement).open)
        .toBe(false);
});

test("the callbacks of a trigger and a rail run, and a Part needs its root", async () => {
    const onTriggerClick = vi.fn();
    const onRailClick = vi.fn((event: React.MouseEvent) => {
        event.preventDefault();
    });
    mount(
        <SidebarProvider breakpoint={0}>
            <Sidebar>
                <SidebarRail onClick={onRailClick} />
            </Sidebar>
            <SidebarTrigger onClick={onTriggerClick}>Menu</SidebarTrigger>
        </SidebarProvider>,
    );
    (railOf() as HTMLElement).click();
    expect(onRailClick).toHaveBeenCalledOnce();
    expect(sidebarOf().dataset["collapsed"]).toBeUndefined();
    await userEvent.click(page.getByRole("button", { name: "Menu" }));
    expect(onTriggerClick).toHaveBeenCalledOnce();

    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(() => mount(<SidebarTrigger />)).toThrow("inside a SidebarProvider");
    expect(() => mount(<SidebarGroupLabel />)).toThrow("inside a SidebarGroup");
    spy.mockRestore();
});

test("a SidebarModule folded to icons shows the first letter and a tooltip", async () => {
    mount(
        <SidebarModule
            breakpoint={0}
            defaultOpen={false}
            collapsible="icon"
            links={["Reports"]}
            hrefs={["#reports"]}
        >
            The page
        </SidebarModule>,
    );
    const link = page.getByRole("link", { name: "Reports" });

    expect(
        link.element().querySelector("[aria-hidden=true]")?.textContent,
    ).toBe("R");
    await userEvent.hover(link);
    await expect
        .element(page.getByRole("tooltip"))
        .toHaveTextContent("Reports");
});

test("the button of a SidebarModule is named, in the words of the app when it gives them", () => {
    const { host, redraw } = mount(<SidebarModule links={["Home"]} />);
    const name = (): string | null | undefined =>
        host
            .querySelector("[data-slot=sidebar-trigger]")
            ?.getAttribute("aria-label");
    expect(name()).toBe("Toggle sidebar");

    redraw(<SidebarModule links={["Home"]} triggerLabel="Menu latéral" />);
    expect(name()).toBe("Menu latéral");
});

test("a button that shows the current place keeps the aria-current of the app", () => {
    mount(
        <SidebarMenuButton active aria-current>
            Themes
        </SidebarMenuButton>,
    );

    expect(
        page
            .getByRole("button", { name: "Themes" })
            .element()
            .getAttribute("aria-current"),
    ).toBe("true");
});

test("a SidebarModule that never folds has a button and keys for the Sheet only", async () => {
    const onOpenChange = vi.fn();
    const draw = (breakpoint: number) => (
        <SidebarModule
            breakpoint={breakpoint}
            collapsible="none"
            links={["Home"]}
            onOpenChange={onOpenChange}
        />
    );
    const press = () => userEvent.keyboard("{Control>}b{/Control}");
    const { redraw } = mount(draw(0));
    await stylePage();
    expect(trigger().query()).toBeNull();
    await press();
    expect(onOpenChange).not.toHaveBeenCalled();

    redraw(draw(100_000));
    const dialog = () => sidebarOf() as HTMLDialogElement;
    await expect.element(trigger()).toHaveAttribute("aria-expanded", "false");
    await press();
    await expect.poll(() => dialog().open).toBe(true);
    await press();
    await expect.poll(() => dialog().open).toBe(false);
    await userEvent.click(trigger());
    await expect.poll(() => dialog().open).toBe(true);
    expect(onOpenChange).not.toHaveBeenCalled();
});

test("a link of a SidebarModule with an empty address leads to no page", () => {
    const { host } = mount(
        <SidebarModule
            breakpoint={0}
            links={["Soon", "Web"]}
            hrefs={["", "#web"]}
        />,
    );

    expect(
        [...host.querySelectorAll("[data-slot=sidebar-menu-button]")].map(
            (link) => link.getAttribute("href"),
        ),
    ).toEqual([null, "#web"]);
});

test("a trigger with words is named by them, and one with an icon by its own name", () => {
    const { host } = mount(
        <SidebarProvider breakpoint={0}>
            <SidebarTrigger>
                <svg aria-hidden="true" />
                <span>Menu</span>
            </SidebarTrigger>
            <SidebarTrigger label="Pages" />
            <SidebarTrigger>
                <svg aria-hidden="true" />
            </SidebarTrigger>
            <SidebarTrigger aria-label="Menu of pages">Menu</SidebarTrigger>
        </SidebarProvider>,
    );
    const buttons = [...host.querySelectorAll("button")];

    expect(buttons.map((button) => button.getAttribute("aria-label"))).toEqual([
        null,
        null,
        "Toggle sidebar",
        "Menu of pages",
    ]);
    expect(buttons[1]?.textContent).toBe("Pages");
});

test("a Sidebar that never folds has no trigger or rail on a wide screen", async () => {
    const view = (collapsible: SidebarPropsType["collapsible"]) => (
        <SidebarProvider breakpoint={0}>
            <Sidebar collapsible={collapsible}>
                <SidebarRail />
            </Sidebar>
            <SidebarInset>
                <SidebarTrigger />
            </SidebarInset>
        </SidebarProvider>
    );
    const { redraw } = mount(view("none"));
    await stylePage();
    expect(trigger().query()).toBeNull();
    expect(railOf()?.checkVisibility()).toBe(false);

    redraw(view("icon"));
    expect(trigger().query()).not.toBeNull();
    expect(railOf()?.checkVisibility()).toBe(true);
});

/** A page with a Sidebar, in the page of another, each in a box under a header. */
function nested(outer: SidebarPropsType, inner: SidebarPropsType) {
    const level = (sidebar: SidebarPropsType, children?: ReactElement) => (
        <SidebarProvider breakpoint={0} className="flex-col">
            <header>
                <SidebarTrigger />
            </header>
            <div>
                <Sidebar {...sidebar} />
                <SidebarInset>{children}</SidebarInset>
            </div>
        </SidebarProvider>
    );

    return level(outer, level(inner));
}

/** The elements of a `data-slot`, the outer one first. */
const slotsIn = (root: HTMLElement, slot: string): readonly HTMLElement[] => [
    ...root.querySelectorAll<HTMLElement>(`[data-slot=sidebar-${slot}]`),
];

test.each([
    ["none", "icon"],
    ["icon", "none"],
    ["none", "none"],
    ["offcanvas", "icon"],
] as const)(
    "a trigger follows its own Sidebar, also in the server HTML (%s around %s)",
    (outer, inner) => {
        const tree = nested({ collapsible: outer }, { collapsible: inner });
        const shown = [outer !== "none", inner !== "none"];
        /** Whether each trigger shows. */
        const triggers = (root: HTMLElement) =>
            slotsIn(root, "trigger").map((item) => item.checkVisibility());

        draw(renderToStaticMarkup(tree));
        expect(triggers(document.body)).toEqual(shown);

        // The CSS of the server HTML is still on the page.
        expect(triggers(mount(tree).host)).toEqual(shown);
    },
);

test.each([
    ["inset", "sidebar"],
    ["sidebar", "inset"],
    ["inset", "inset"],
    ["sidebar", "floating"],
] as const)(
    "the content is a card beside its own inset Sidebar alone (%s around %s)",
    (outer, inner) => {
        draw(
            renderToStaticMarkup(
                nested({ variant: outer }, { variant: inner }),
            ),
        );
        const cards = [outer === "inset", inner === "inset"];

        expect(
            slotsIn(document.body, "inset").map(
                (item) => getComputedStyle(item).marginTop,
            ),
        ).toEqual(cards.map((card) => (card ? "8px" : "0px")));
        expect(
            slotsIn(document.body, "provider").map(
                (item) =>
                    getComputedStyle(item).backgroundColor !==
                    "rgba(0, 0, 0, 0)",
            ),
        ).toEqual(cards);
    },
);
