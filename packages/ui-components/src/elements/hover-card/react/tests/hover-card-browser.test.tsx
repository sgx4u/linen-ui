import {
    HoverCardContent,
    HoverCard,
    HoverCardTrigger,
} from "../hover-card.js";
import { act } from "react";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { conformanceOf } from "linen-ui";
import { hoverCardDefinition } from "../../core/hover-card-definition.js";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import { HoverCardModule } from "../../../../modules/hover-card-module/react/hover-card-module.js";

/** Whether the card is on the page. */
const shown = (): boolean => document.querySelector("[popover]") !== null;

/** Waits for a time in milliseconds. */
const wait = (ms: number): Promise<void> =>
    new Promise((resolve) => setTimeout(resolve, ms));

test("the card shows after the pointer rests on the link, and hides after it leaves", async () => {
    const { host } = mount(
        <>
            <HoverCardModule
                trigger={<a href="#ada">ada</a>}
                contentProps={{ className: "custom", side: "right" }}
                openDelay={50}
                closeDelay={50}
            >
                Ada wrote the first program.
            </HoverCardModule>
            <div style={{ height: 300 }} />
            <button type="button">Away</button>
        </>,
    );
    const link = page.getByRole("link", { name: "ada" });

    expect(shown()).toBe(false);
    await userEvent.hover(link);
    await expect.poll(shown).toBe(true);
    expect(document.querySelector("[popover]")?.className).toContain("custom");
    expect(conformanceOf(hoverCardDefinition).run({ root: host })).toEqual([]);

    await userEvent.hover(page.getByRole("button", { name: "Away" }));
    await expect.poll(shown).toBe(false);
});

test("it waits a moment by default, and keyboard focus shows it at once", async () => {
    mount(
        <>
            <HoverCardModule trigger={<a href="#ada">ada</a>}>
                About Ada
            </HoverCardModule>
            <button type="button">Away</button>
        </>,
    );
    const link = page.getByRole("link", { name: "ada" });

    await userEvent.hover(link);
    await wait(100);
    expect(shown()).toBe(false);
    await expect.poll(shown).toBe(true);
    await userEvent.hover(page.getByRole("button", { name: "Away" }));
    await expect.poll(shown).toBe(false);

    await userEvent.tab();
    await expect.element(link).toHaveFocus();
    expect(shown()).toBe(true);
    // The link names the card while it is open.
    const details = link.element().getAttribute("aria-details") as string;
    expect(document.getElementById(details)?.textContent).toBe("About Ada");
    await userEvent.keyboard("{Escape}");
    await expect.poll(shown).toBe(false);
    await expect.element(link).toHaveFocus();
    expect(link.element().hasAttribute("aria-details")).toBe(false);

    await userEvent.tab();
    await userEvent.tab({ shift: true });
    await expect.poll(shown).toBe(true);
    await userEvent.tab();
    await expect.poll(shown).toBe(false);
});

test("focus from a press does not show the card", async () => {
    mount(
        <HoverCardModule
            trigger={<button type="button">Ada</button>}
            openDelay={5000}
        >
            About Ada
        </HoverCardModule>,
    );

    await userEvent.click(page.getByRole("button", { name: "Ada" }));
    await wait(50);

    expect(shown()).toBe(false);
});

test("Parts composed by hand show the card, and take classes, Props and handlers", async () => {
    const onPointerEnter = vi.fn();
    const onFocus = vi.fn();
    mount(
        <HoverCard
            openDelay={0}
            className="box"
            onPointerEnter={onPointerEnter}
            onPointerLeave={() => {}}
            onFocus={onFocus}
            onBlur={() => {}}
        >
            <HoverCardTrigger data-kind="who">
                <a href="#ada">ada</a>
            </HoverCardTrigger>
            <HoverCardContent className="custom" data-card="yes">
                About Ada
            </HoverCardContent>
        </HoverCard>,
    );
    const link = page.getByRole("link", { name: "ada" });

    expect(link.element().getAttribute("data-kind")).toBe("who");
    expect(link.element().parentElement?.className).toContain("box");
    await userEvent.hover(link);
    await expect.poll(shown).toBe(true);
    const card = document.querySelector<HTMLElement>("[popover]");
    expect(card?.className).toContain("custom");
    expect(card?.dataset["card"]).toBe("yes");
    expect(onPointerEnter).toHaveBeenCalled();
    (link.element() as HTMLElement).focus();
    expect(onFocus).toHaveBeenCalled();
});

test("a HoverCardContent outside a HoverCard says so", () => {
    const quiet = vi.spyOn(console, "error").mockImplementation(() => {});

    expect(() => mount(<HoverCardContent />)).toThrow("HoverCardContent must be inside a HoverCard.");
    quiet.mockRestore();
});

test("the card has an arrow, and one that is too high for its room scrolls without it", async () => {
    const card = (height: number) => (
        <HoverCardModule trigger={<a href="#ada">ada</a>} openDelay={0}>
            <div style={{ height }}>About Ada</div>
        </HoverCardModule>
    );
    const { redraw } = mount(card(40));
    const classes = () => document.querySelector("[popover]")?.classList;

    await userEvent.hover(page.getByRole("link", { name: "ada" }));
    await expect.poll(shown).toBe(true);
    // This test has no CSS, so the box has no highest height.
    await expect.poll(() => classes()?.contains("before:rotate-45")).toBe(true);
    expect(classes()?.contains("overflow-visible")).toBe(true);

    redraw(card(5000));
    await expect.poll(() => classes()?.contains("overflow-auto")).toBe(true);
    expect(classes()?.contains("before:rotate-45")).toBe(false);
});

test("the card is a tab stop while it has more than it shows", async () => {
    const tree = (height: number) => (
        <HoverCardModule trigger={<a href="#ada">ada</a>}>
            <div style={{ height }}>About Ada</div>
        </HoverCardModule>
    );
    const { redraw } = mount(tree(40));
    const card = () => document.querySelector<HTMLElement>("[popover]");

    await userEvent.tab();
    await expect.poll(shown).toBe(true);
    await stylePage();
    // The arrow sticks out of it, which is not more to read.
    await wait(50);
    expect(card()?.tabIndex).toBe(-1);

    redraw(tree(5000));
    await expect.poll(() => card()?.tabIndex).toBe(0);
    await userEvent.tab();
    expect(document.activeElement).toBe(card());
    await userEvent.keyboard("{Escape}");
    await expect.element(page.getByRole("link", { name: "ada" })).toHaveFocus();
    await expect.poll(shown).toBe(false);
});

test("the card stays while either the pointer or keyboard focus is on it", async () => {
    mount(
        <>
            <HoverCard openDelay={0} closeDelay={0}>
                <HoverCardTrigger>
                    <div data-ui-node="wrapper">
                        <a href="#ada">ada</a>
                    </div>
                </HoverCardTrigger>
                <HoverCardContent>About Ada</HoverCardContent>
            </HoverCard>
            <div style={{ height: 300 }} />
            <button type="button">Away</button>
        </>,
    );
    const link = page.getByRole("link", { name: "ada" });
    const away = page.getByRole("button", { name: "Away" });

    await userEvent.tab();
    await expect.poll(shown).toBe(true);
    // Past a renderer's own box, the link names the card.
    expect(link.element().hasAttribute("aria-details")).toBe(true);
    await userEvent.hover(link);
    await userEvent.hover(away);
    await wait(50);
    expect(shown()).toBe(true);

    await userEvent.hover(link);
    act(() => (link.element() as HTMLElement).blur());
    await wait(50);
    expect(shown()).toBe(true);
    await userEvent.hover(away);

    await expect.poll(shown).toBe(false);
});

test("Tab goes into the card and then past it", async () => {
    mount(
        <>
            <HoverCardModule trigger={<a href="#ada">ada</a>}>
                <a href="#more">More</a>
            </HoverCardModule>
            <button type="button">After</button>
        </>,
    );

    await userEvent.tab();
    await expect.poll(shown).toBe(true);
    await userEvent.tab();
    await expect
        .element(page.getByRole("link", { name: "More" }))
        .toHaveFocus();
    await userEvent.tab();
    await expect
        .element(page.getByRole("button", { name: "After" }))
        .toHaveFocus();
    await expect.poll(shown).toBe(false);
});

test("Escape inside the card gives focus back to the link, and does not open it again", async () => {
    const onOpenChange = vi.fn();
    mount(
        <HoverCard onOpenChange={onOpenChange}>
            <HoverCardTrigger>
                <a href="#ada">ada</a>
            </HoverCardTrigger>
            <HoverCardContent>
                <a href="#more">More</a>
            </HoverCardContent>
        </HoverCard>,
    );
    const link = page.getByRole("link", { name: "ada" });

    await userEvent.tab();
    await expect.poll(shown).toBe(true);
    await userEvent.tab();
    await expect
        .element(page.getByRole("link", { name: "More" }))
        .toHaveFocus();
    await userEvent.keyboard("{Escape}");

    await expect.element(link).toHaveFocus();
    await expect.poll(shown).toBe(false);
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
});

test.each([
    { hovers: false, stays: false },
    { hovers: true, stays: true },
])(
    "the card of a link removed with the focus stays only under the pointer, $hovers",
    async ({ hovers, stays }) => {
        const onOpenChange = vi.fn();
        const card = (followed: boolean) => (
            <>
                <HoverCard onOpenChange={onOpenChange}>
                    <HoverCardTrigger>
                        {followed ? <b>Followed</b> : <a href="#ada">ada</a>}
                    </HoverCardTrigger>
                    <HoverCardContent>Ada</HoverCardContent>
                </HoverCard>
                <div style={{ height: 300 }} />
                <button type="button">Away</button>
            </>
        );
        const { redraw } = mount(card(false));
        await userEvent.hover(
            hovers
                ? page.getByRole("link", { name: "ada" })
                : page.getByRole("button", { name: "Away" }),
        );
        await userEvent.tab();
        await expect.poll(shown).toBe(true);

        redraw(card(true));
        await wait(500);

        expect(shown()).toBe(stays);
        expect(onOpenChange.mock.calls).toEqual(
            stays ? [[true]] : [[true], [false]],
        );
    },
);

test("the card stays when the focus goes on from what is removed in it", async () => {
    const card = (followed: boolean) => (
        <>
            <HoverCard>
                <HoverCardTrigger>
                    <a href="#ada">ada</a>
                </HoverCardTrigger>
                <HoverCardContent>
                    {followed ? (
                        <input aria-label="Note" autoFocus />
                    ) : (
                        <button type="button">Follow</button>
                    )}
                </HoverCardContent>
            </HoverCard>
            <div style={{ height: 300 }} />
            <button type="button">Away</button>
        </>
    );
    const { redraw } = mount(card(false));
    await userEvent.hover(page.getByRole("button", { name: "Away" }));
    await userEvent.tab();
    await expect.poll(shown).toBe(true);
    await userEvent.tab();
    await expect
        .element(page.getByRole("button", { name: "Follow" }))
        .toHaveFocus();

    redraw(card(true));
    await wait(500);

    await expect
        .element(page.getByRole("textbox", { name: "Note" }))
        .toHaveFocus();
    expect(shown()).toBe(true);
});
