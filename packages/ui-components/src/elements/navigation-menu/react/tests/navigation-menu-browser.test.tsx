import { useState, type ReactElement, type ReactNode } from "react";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { conformanceOf } from "linen-ui";
import { navigationMenuDefinition } from "../../core/navigation-menu-definition.js";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import {
    NavigationMenu,
    NavigationMenuCard,
    NavigationMenuCardMedia,
    NavigationMenuColumns,
    NavigationMenuContent,
    NavigationMenuDescription,
    NavigationMenuFooter,
    NavigationMenuGroup,
    NavigationMenuIcon,
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuList,
    NavigationMenuPreview,
    NavigationMenuPreviews,
    NavigationMenuTitle,
    NavigationMenuTrigger,
    type NavigationMenuContentPropsType,
    type NavigationMenuPropsType,
} from "../navigation-menu.js";
import { takesAltArrows } from "../../../../tests/takes-alt-arrows.js";

/** A menu of two panels and one link, with a button after it. */
function Menu({
    duration = "0.05s",
    ...props
}: NavigationMenuPropsType & { readonly duration?: string }): ReactElement {
    return (
        <>
            <NavigationMenu {...props}>
                <NavigationMenuList>
                    <NavigationMenuItem value="start">
                        <NavigationMenuTrigger>Start</NavigationMenuTrigger>
                        <NavigationMenuContent
                            style={{ transitionDuration: duration }}
                        >
                            <p>Begin here</p>
                            <NavigationMenuLink href="#intro">
                                Intro
                            </NavigationMenuLink>
                            <NavigationMenuLink href="#install">
                                Install
                            </NavigationMenuLink>
                        </NavigationMenuContent>
                    </NavigationMenuItem>
                    <NavigationMenuItem value="parts">
                        <NavigationMenuTrigger>Parts</NavigationMenuTrigger>
                        <NavigationMenuContent
                            style={{ transitionDuration: duration }}
                        >
                            <NavigationMenuLink href="#button">
                                Button
                            </NavigationMenuLink>
                        </NavigationMenuContent>
                    </NavigationMenuItem>
                    <NavigationMenuItem>
                        <NavigationMenuLink href="#docs" active>
                            Docs
                        </NavigationMenuLink>
                    </NavigationMenuItem>
                </NavigationMenuList>
            </NavigationMenu>
            <button type="button">Elsewhere</button>
        </>
    );
}

const button = (name: string): HTMLElement =>
    page.getByRole("button", { name }).element() as HTMLElement;
const link = (name: string): HTMLElement =>
    page.getByRole("link", { name }).element() as HTMLElement;
/** Whether the panel of this trigger is shown. */
const shown = (name: string): boolean =>
    document
        .getElementById(button(name).getAttribute("aria-controls") as string)
        ?.matches(":popover-open") === true;
const expanded = (name: string): string | null =>
    button(name).getAttribute("aria-expanded");

test("it is a named nav whose closed panels are hidden but in the page", () => {
    const { host } = mount(<Menu />);

    expect(host.querySelector("nav")?.getAttribute("aria-label")).toBe("Main");
    expect(host.textContent).toContain("Begin here");
    expect(shown("Start")).toBe(false);
    expect(expanded("Start")).toBe("false");
    expect(link("Docs").getAttribute("aria-current")).toBe("page");
    expect(conformanceOf(navigationMenuDefinition).run({ root: host })).toEqual(
        [],
    );
});

test("the keys open, go into the panel, along the row and back", async () => {
    mount(<Menu />);
    // The pointer may be where another test left it, which opens a panel.
    await userEvent.hover(page.getByRole("button", { name: "Elsewhere" }));
    await expect.poll(() => shown("Start")).toBe(false);

    button("Start").focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(button("Start"));
    await userEvent.keyboard("{Enter}");
    await expect.poll(() => shown("Start")).toBe(true);
    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(link("Intro"));
    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(link("Install"));

    await userEvent.keyboard("{Escape}");
    await expect.poll(() => shown("Start")).toBe(false);
    expect(document.activeElement).toBe(button("Start"));

    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    expect(document.activeElement).toBe(link("Docs"));
    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(button("Start"));

    // Tab goes into the panel and out to the next entry.
    await userEvent.keyboard("{Enter}{Tab}");
    expect(document.activeElement).toBe(link("Intro"));
    await userEvent.keyboard("{Tab}{Tab}");
    expect(document.activeElement).toBe(button("Parts"));
    expect(shown("Start")).toBe(true);

    // Focus that leaves the whole menu closes it.
    button("Elsewhere").focus();
    await expect.poll(() => shown("Start")).toBe(false);
});

test("a press toggles, and a press on a link or outside closes", async () => {
    const onValueChange = vi.fn();
    mount(<Menu onValueChange={onValueChange} />);

    button("Start").click();
    await expect.poll(() => shown("Start")).toBe(true);
    expect(onValueChange).toHaveBeenLastCalledWith("start");
    button("Start").click();
    await expect.poll(() => shown("Start")).toBe(false);

    button("Start").click();
    await userEvent.click(page.getByRole("link", { name: "Intro" }));
    await expect.poll(() => shown("Start")).toBe(false);

    button("Start").click();
    await expect.poll(() => shown("Start")).toBe(true);
    await userEvent.click(page.getByText("Begin here"));
    expect(shown("Start")).toBe(true);
    await userEvent.click(page.getByRole("button", { name: "Elsewhere" }));
    await expect.poll(() => shown("Start")).toBe(false);
    expect(onValueChange).toHaveBeenLastCalledWith("");
});

test("the pointer opens, switches, keeps a press open and closes by leaving", async () => {
    mount(<Menu />);
    const trigger = (name: string) => page.getByRole("button", { name });

    await userEvent.hover(trigger("Start"));
    await expect.poll(() => shown("Start")).toBe(true);
    await userEvent.click(trigger("Start"));
    expect(shown("Start")).toBe(true);
    await userEvent.click(trigger("Start"));
    await expect.poll(() => shown("Start")).toBe(false);
    await userEvent.unhover(trigger("Start"));

    await userEvent.hover(trigger("Start"));
    await expect.poll(() => shown("Start")).toBe(true);
    await userEvent.hover(page.getByRole("link", { name: "Intro" }));
    await userEvent.hover(trigger("Parts"));
    await expect.poll(() => shown("Parts")).toBe(true);
    expect(shown("Start")).toBe(false);

    await userEvent.hover(trigger("Elsewhere"));
    await expect.poll(() => shown("Parts")).toBe(false);
});

test("a finger does not hover, and keyboard focus keeps a panel open", async () => {
    mount(<Menu />);
    const fire = (type: string, pointerType: string): void => {
        button("Start").dispatchEvent(
            new PointerEvent(type, { bubbles: true, pointerType }),
        );
    };

    fire("pointerover", "touch");
    await new Promise((done) => setTimeout(done, 250));
    expect(shown("Start")).toBe(false);

    button("Elsewhere").focus();
    button("Start").focus({ focusVisible: true } as FocusOptions);
    await userEvent.keyboard("{Enter}");
    await expect.poll(() => shown("Start")).toBe(true);
    fire("pointerout", "mouse");
    await new Promise((done) => setTimeout(done, 300));
    expect(shown("Start")).toBe(true);
});

test("a pointer that only passes over a trigger with the focus opens nothing", async () => {
    mount(<Menu />);
    button("Start").focus({ focusVisible: true } as FocusOptions);
    for (const type of ["pointerover", "pointerout"]) {
        button("Start").dispatchEvent(
            new PointerEvent(type, { bubbles: true, pointerType: "mouse" }),
        );
    }
    await new Promise((done) => setTimeout(done, 300));

    expect(shown("Start")).toBe(false);
});

/** What the panel of this trigger animates, as keyframes. */
function framesOf(name: string): ComputedKeyframe[][] {
    const panel = document.getElementById(
        button(name).getAttribute("aria-controls") as string,
    ) as HTMLElement;

    return panel
        .getAnimations({ subtree: true })
        .filter((animation) => animation.constructor === Animation)
        .map((animation) =>
            (animation.effect as KeyframeEffect).getKeyframes(),
        );
}

test.each([
    ["ltr", "horizontal", "48px", "-48px"],
    ["rtl", "horizontal", "-48px", "48px"],
    ["ltr", "vertical", "0px 48px", "0px -48px"],
] as const)(
    "in %s and %s the next panel moves from the one before",
    async (dir, orientation, forward, back) => {
        function Controlled(): ReactNode {
            const [value, setValue] = useState("start");

            return (
                <div dir={dir}>
                    <Menu
                        orientation={orientation}
                        value={value}
                        onValueChange={setValue}
                    />
                </div>
            );
        }
        mount(<Controlled />);
        await expect.poll(() => shown("Start")).toBe(true);
        expect(framesOf("Start")).toEqual([]);

        button("Parts").click();
        await expect.poll(() => shown("Parts")).toBe(true);
        const [surface, content] = framesOf("Parts");
        expect(surface?.[0]).toHaveProperty("width");
        expect(String(content?.[0]?.["translate"])).toContain(forward);

        button("Start").click();
        await expect.poll(() => shown("Start")).toBe(true);
        expect(String(framesOf("Start")[1]?.[0]?.["translate"])).toContain(
            back,
        );
    },
);

test.each([
    ["rtl", "{ArrowLeft}"],
    ["ltr", "{ArrowRight}"],
])(
    "in %s a column opens beside, by the arrow towards the end of the line",
    async (dir, into) => {
        mount(
            <div dir={dir}>
                <Menu orientation="vertical" defaultValue="parts" />
            </div>,
        );
        await expect.poll(() => shown("Parts")).toBe(true);

        button("Parts").focus();
        expect(takesAltArrows()).toBe(false);
        await userEvent.keyboard(into);
        expect(document.activeElement).toBe(link("Button"));
        button("Parts").focus();
        await userEvent.keyboard("{ArrowUp}");
        expect(document.activeElement).toBe(button("Start"));
    },
);

test("with no duration, as under reduced motion, a panel just swaps", async () => {
    mount(<Menu defaultValue="start" duration="0s" />);
    await expect.poll(() => shown("Start")).toBe(true);

    button("Parts").click();
    await expect.poll(() => shown("Parts")).toBe(true);
    expect(framesOf("Parts")).toEqual([]);
});

test("your handlers run first and can stop ours", async () => {
    const onKeyDown = vi.fn();
    const onBlur = vi.fn();
    const panel = vi.fn();
    mount(
        <NavigationMenu label="Site" onBlur={onBlur} defaultValue="a">
            <NavigationMenuList
                onKeyDown={(event) => {
                    onKeyDown();
                    if (event.key === "End") event.preventDefault();
                }}
            >
                <NavigationMenuItem value="a">
                    <NavigationMenuTrigger
                        onClick={(event) => {
                            event.preventDefault();
                        }}
                        onKeyDown={(event) => {
                            event.preventDefault();
                        }}
                        onPointerEnter={panel}
                        onPointerLeave={panel}
                    >
                        One
                    </NavigationMenuTrigger>
                    <NavigationMenuContent
                        onClick={panel}
                        onKeyDown={panel}
                        onPointerEnter={panel}
                        onPointerLeave={panel}
                    >
                        <NavigationMenuLink href="#a">
                            Inside
                        </NavigationMenuLink>
                    </NavigationMenuContent>
                </NavigationMenuItem>
            </NavigationMenuList>
        </NavigationMenu>,
    );

    await userEvent.click(page.getByRole("button", { name: "One" }));
    expect(shown("One")).toBe(true);
    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(button("One"));
    await userEvent.hover(page.getByRole("link", { name: "Inside" }));
    link("Inside").focus();
    await userEvent.keyboard("{ArrowDown}{End}");
    await userEvent.unhover(page.getByRole("link", { name: "Inside" }));
    link("Inside").blur();

    expect(onKeyDown).toHaveBeenCalled();
    expect(onBlur).toHaveBeenCalled();
    expect(panel).toHaveBeenCalled();
});

test("a Part outside its root says so", () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);

    expect(() => mount(<NavigationMenuList />)).toThrow("NavigationMenuList must be inside a NavigationMenu.");
    expect(() =>
        mount(
            <NavigationMenu>
                <NavigationMenuTrigger>One</NavigationMenuTrigger>
            </NavigationMenu>,
        ),
    ).toThrow("NavigationMenuTrigger must be inside a NavigationMenuItem.");
});

/** A menu 600px wide with one mega panel of every Part. */
function MegaMenu({
    width,
    ...props
}: NavigationMenuPropsType &
    Pick<NavigationMenuContentPropsType, "width">): ReactElement {
    return (
        <NavigationMenu
            style={{ width: 600, marginInlineStart: 40 }}
            {...props}
        >
            <NavigationMenuList>
                <NavigationMenuItem value="library">
                    <NavigationMenuTrigger>Library</NavigationMenuTrigger>
                    <NavigationMenuContent
                        width={width}
                        style={{ transitionDuration: "0s" }}
                    >
                        <NavigationMenuColumns>
                            <NavigationMenuGroup title="Blocks" columns="2">
                                <NavigationMenuLink href="#chat" preview="chat">
                                    <NavigationMenuIcon>#</NavigationMenuIcon>
                                    <NavigationMenuTitle>
                                        Chat
                                    </NavigationMenuTitle>
                                    <NavigationMenuDescription>
                                        Messages and tools
                                    </NavigationMenuDescription>
                                </NavigationMenuLink>
                                <NavigationMenuLink href="#tree" preview="tree">
                                    Tree
                                </NavigationMenuLink>
                            </NavigationMenuGroup>
                            <NavigationMenuPreviews defaultValue="chat">
                                <NavigationMenuPreview value="chat">
                                    A chat
                                </NavigationMenuPreview>
                                <NavigationMenuPreview value="tree">
                                    A tree
                                </NavigationMenuPreview>
                            </NavigationMenuPreviews>
                            <NavigationMenuCard href="#new">
                                <NavigationMenuCardMedia>
                                    Picture
                                </NavigationMenuCardMedia>
                                <NavigationMenuTitle>New</NavigationMenuTitle>
                            </NavigationMenuCard>
                        </NavigationMenuColumns>
                        <NavigationMenuFooter>
                            <NavigationMenuLink href="#all">
                                All
                            </NavigationMenuLink>
                        </NavigationMenuFooter>
                    </NavigationMenuContent>
                </NavigationMenuItem>
            </NavigationMenuList>
        </NavigationMenu>
    );
}

const panel = (): HTMLElement =>
    document.querySelector("[data-slot=navigation-menu-content]") as HTMLElement;

test("a panel is as wide as the menu or as the window", async () => {
    await page.viewport(900, 700);
    const first = mount(<MegaMenu width="menu" defaultValue="library" />);
    await stylePage();
    const nav = first.host.querySelector("nav") as HTMLElement;
    await expect.poll(() => panel().getBoundingClientRect().width).toBe(600);
    expect(panel().getBoundingClientRect().left).toBe(
        nav.getBoundingClientRect().left,
    );

    first.redraw(<MegaMenu width="screen" defaultValue="library" />);
    await stylePage();
    await expect
        .poll(() => panel().getBoundingClientRect().width)
        .toBe(document.documentElement.clientWidth);
    expect(panel().getBoundingClientRect().left).toBe(0);
});

test("a panel beside a vertical menu keeps its own width", async () => {
    mount(
        <MegaMenu
            width="screen"
            orientation="vertical"
            defaultValue="library"
        />,
    );
    await stylePage();

    await expect.poll(() => shown("Library")).toBe(true);
    expect(panel().getBoundingClientRect().left).toBeGreaterThan(0);
});

test("the backdrop starts under the menu and lets the page be pressed", async () => {
    const { host } = mount(<MegaMenu backdrop defaultValue="library" />);
    await stylePage();
    const nav = host.querySelector("nav") as HTMLElement;

    await expect.poll(() => shown("Library")).toBe(true);
    const dim = getComputedStyle(panel(), "::backdrop");
    // The page moved when its CSS came, as it does when it is resized.
    window.dispatchEvent(new Event("resize"));
    expect(parseFloat(dim.top)).toBeCloseTo(
        nav.getBoundingClientRect().bottom,
        0,
    );
    expect(dim.pointerEvents).toBe("none");
});

test("a group is a list with its title as its name, and a card is a link", async () => {
    mount(<MegaMenu defaultValue="library" />);
    await stylePage();

    const list = page.getByRole("list", { name: "Blocks" });
    expect(list.getByRole("listitem").elements()).toHaveLength(2);
    // The icon and the picture are not in the names.
    expect(
        page
            .getByRole("link", { name: "Chat Messages and tools", exact: true })
            .elements(),
    ).toHaveLength(1);
    expect(
        page.getByRole("link", { name: "New", exact: true }).elements(),
    ).toHaveLength(1);
});

test("the preview follows the pointer and the focus", async () => {
    await page.viewport(900, 700);
    mount(<MegaMenu defaultValue="library" />);
    await stylePage();
    const seen = (words: string): string =>
        getComputedStyle(page.getByText(words).element()).visibility;

    expect(seen("A chat")).toBe("visible");
    await userEvent.hover(page.getByRole("link", { name: "Tree" }));
    await expect.poll(() => seen("A chat")).toBe("hidden");
    expect(seen("A tree")).toBe("visible");

    link("Chat Messages and tools").focus();
    await expect.poll(() => seen("A tree")).toBe("hidden");

    // A link without a preview keeps the last one.
    link("All").focus();
    expect(seen("A chat")).toBe("visible");
});

test("a preview outside its panel says so", () => {
    expect(() => mount(<NavigationMenuPreviews defaultValue="chat" />)).toThrow("inside a NavigationMenuContent");
    expect(() => mount(<NavigationMenuPreview value="chat" />)).toThrow("inside a NavigationMenuPreviews");
});

test("every panel is as far from the bar, also with space in the bar", async () => {
    await page.viewport(900, 700);
    const { host, redraw } = mount(
        <MegaMenu defaultValue="library" style={{ padding: 12, width: 600 }} />,
    );
    await stylePage();
    const nav = host.querySelector("nav") as HTMLElement;
    const gap = (): number =>
        panel().getBoundingClientRect().top -
        nav.getBoundingClientRect().bottom;
    await expect.poll(gap).toBe(8);

    redraw(
        <MegaMenu
            width="menu"
            defaultValue="library"
            style={{ padding: 12, width: 600 }}
        />,
    );
    await expect.poll(gap).toBe(8);
});

test("a disabled trigger opens nothing under the pointer, and a group has no empty item", async () => {
    const { host } = mount(
        <>
            <NavigationMenu>
                <NavigationMenuList>
                    <NavigationMenuItem>
                        <NavigationMenuTrigger disabled>
                            Start
                        </NavigationMenuTrigger>
                        <NavigationMenuContent>
                            Begin here
                        </NavigationMenuContent>
                    </NavigationMenuItem>
                </NavigationMenuList>
            </NavigationMenu>
            <NavigationMenuGroup>
                {false}
                {null}
                <a href="#a">A</a>
            </NavigationMenuGroup>
        </>,
    );
    await userEvent.hover(button("Start"), { force: true });
    await new Promise((done) => setTimeout(done, 300));

    expect(button("Start").getAttribute("aria-expanded")).toBe("false");
    expect(
        host.querySelectorAll("[data-slot=navigation-menu-group] li"),
    ).toHaveLength(1);
});

test("the backdrop ends over a menu that opens its panel upwards", async () => {
    const { host } = mount(
        <MegaMenu
            backdrop
            defaultValue="library"
            style={{ width: 600, position: "fixed", bottom: 0 }}
        />,
    );
    await stylePage();
    const nav = host.querySelector("nav") as HTMLElement;

    await expect.poll(() => panel().dataset["side"]).toBe("top");
    window.dispatchEvent(new Event("resize"));
    const dim = getComputedStyle(panel(), "::backdrop");
    expect(parseFloat(dim.top)).toBe(0);
    expect(parseFloat(dim.bottom)).toBeCloseTo(
        window.innerHeight - nav.getBoundingClientRect().top,
        0,
    );
});

test("the backdrop of a vertical menu covers the whole page", async () => {
    mount(<MegaMenu backdrop orientation="vertical" defaultValue="library" />);
    await stylePage();

    await expect.poll(() => shown("Library")).toBe(true);
    expect(panel().style.getPropertyValue("--dim-top")).toBe("");
    expect(panel().style.getPropertyValue("--dim-bottom")).toBe("");
});

test("the keys pass over an entry that is hidden, as on a narrow page", async () => {
    mount(
        <NavigationMenu>
            <NavigationMenuList>
                {["One", "Two", "Three"].map((name) => (
                    <NavigationMenuItem
                        key={name}
                        style={name === "Three" ? { display: "none" } : {}}
                    >
                        <NavigationMenuLink href="#entry">
                            {name}
                        </NavigationMenuLink>
                    </NavigationMenuItem>
                ))}
            </NavigationMenuList>
        </NavigationMenu>,
    );

    link("One").focus();
    await userEvent.keyboard("{End}");
    expect(document.activeElement).toBe(link("Two"));
    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(link("One"));
});
