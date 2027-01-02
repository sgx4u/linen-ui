import {
    ActionDialContent,
    ActionDial,
    ActionDialTrigger,
} from "../action-dial.js";
import { act, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { conformanceOf } from "linen-ui";
import { actionDialDefinition } from "../../core/action-dial-definition.js";
import { draw, host } from "../../../../tests/core/draw.js";
import { mount } from "../../../../tests/mount.js";
import {
    ActionDialModule,
    ActionDialItem,
} from "../../../../modules/action-dial-module/react/action-dial-module.js";

/** Waits, to show that nothing happens meanwhile. */
function wait(milliseconds: number): Promise<void> {
    return new Promise((resolve) => {
        setTimeout(resolve, milliseconds);
    });
}

test("the button shows and hides the actions, and Escape, a press outside and an action close them", async () => {
    const onClick = vi.fn();
    const { host } = mount(
        <>
            <ActionDialModule label="Create">
                <ActionDialItem label="New page" onClick={onClick}>
                    P
                </ActionDialItem>
                <ActionDialItem label="New file">F</ActionDialItem>
            </ActionDialModule>
            <p>Outside</p>
        </>,
    );
    const button = page.getByRole("button", { name: "Create" });
    const element = button.element() as HTMLElement;
    const expanded = (): string | null => element.getAttribute("aria-expanded");

    expect(expanded()).toBe("false");
    expect(element.querySelector("svg")?.classList).not.toContain("rotate-45");
    await userEvent.click(button);

    expect(expanded()).toBe("true");
    expect(element.querySelector("svg")?.classList).toContain("rotate-45");
    const list = page.getByRole("list", { name: "Create" }).element();
    expect(element.getAttribute("aria-controls")).toBe(list.id);
    expect(conformanceOf(actionDialDefinition).run({ root: host })).toEqual([]);

    await userEvent.tab();
    expect(document.activeElement).toBe(
        page.getByRole("button", { name: "New page" }).element(),
    );
    await userEvent.keyboard("{Enter}");
    expect(onClick).toHaveBeenCalledOnce();
    expect(expanded()).toBe("false");
    expect(document.activeElement).toBe(element);

    await userEvent.click(button);
    await userEvent.click(page.getByRole("button", { name: "New file" }));
    expect(expanded()).toBe("false");

    await userEvent.click(button);
    await userEvent.click(button);
    expect(expanded()).toBe("false");

    await userEvent.click(button);
    await userEvent.keyboard("{Escape}");
    await expect.poll(expanded).toBe("false");

    await userEvent.click(button);
    await userEvent.click(page.getByText("Outside"));
    await expect.poll(expanded).toBe("false");
});

test("the actions go to the side asked for, their Tooltips away from each other, and an icon takes the place of the plus", async () => {
    mount(
        <ActionDialModule label="Share" direction="right" icon={<b>S</b>}>
            <ActionDialItem label="Copy link">C</ActionDialItem>
        </ActionDialModule>,
    );
    const button = page.getByRole("button", { name: "Share" });

    expect(button.element().textContent).toBe("S");
    await userEvent.click(button);
    const list = page.getByRole("list", { name: "Share" }).element();
    await expect
        .poll(() => list.getBoundingClientRect().left)
        .toBeGreaterThan(button.element().getBoundingClientRect().right);
    await userEvent.hover(page.getByRole("button", { name: "Copy link" }));
    await expect
        .poll(() => page.getByRole("tooltip").element().dataset["side"])
        .toBe("top");
});

test.each([
    ["bottom-end", "right", "bottom"],
    ["bottom-start", "left", "bottom"],
    ["bottom-center", null, "bottom"],
    ["top-end", "right", "top"],
    ["top-start", "left", "top"],
] as const)(
    "at %s the button keeps the offset from the edges, 24 pixels by default",
    (position, inline, block) => {
        for (const [offset, space] of [
            [undefined, 24],
            [0, 0],
            [50, 50],
        ] as const) {
            draw(
                renderToStaticMarkup(
                    <ActionDialModule
                        label="Create"
                        position={position}
                        offset={offset}
                    />,
                ),
            );
            const box = host.querySelector("button")!.getBoundingClientRect();
            const { clientWidth, clientHeight } = document.documentElement;
            const spaces = {
                left: box.left,
                right: clientWidth - box.right,
                top: box.top,
                bottom: clientHeight - box.bottom,
            };

            expect(spaces[block]).toBeCloseTo(space, 0);
            if (inline !== null) {
                expect(spaces[inline]).toBeCloseTo(space, 0);
            } else {
                expect(spaces.left).toBeCloseTo(spaces.right, 0);
            }
        }
    },
);

test("Escape and a press outside leave it open when they are turned off", async () => {
    mount(
        <>
            <ActionDialModule
                label="Create"
                closeOnEscape={false}
                closeOnClickOutside={false}
                openOnHover={false}
            >
                <ActionDialItem label="New page">P</ActionDialItem>
            </ActionDialModule>
            <button type="button">Outside</button>
        </>,
    );
    const button = page.getByRole("button", { name: "Create" });
    const expanded = (): string | null =>
        button.element().getAttribute("aria-expanded");

    await userEvent.click(button);
    await userEvent.keyboard("{Escape}");
    await userEvent.click(page.getByText("Outside"));
    await wait(50);
    expect(expanded()).toBe("true");

    await userEvent.click(button);
    expect(expanded()).toBe("false");
});

test.each([
    [{ closeOnEscape: false }, "true", "false"],
    [{ closeOnClickOutside: false }, "false", "true"],
])(
    "%o turns off only that way to close it",
    async (props, afterEscape, afterPress) => {
        mount(
            <>
                <ActionDialModule label="Create" openOnHover={false} {...props}>
                    <ActionDialItem label="New page">P</ActionDialItem>
                </ActionDialModule>
                <p>Outside</p>
            </>,
        );
        const button = page.getByRole("button", { name: "Create" });
        const expanded = (): string | null =>
            button.element().getAttribute("aria-expanded");

        await userEvent.click(button);
        await userEvent.keyboard("{Escape}");
        await wait(50);
        expect(expanded()).toBe(afterEscape);

        if (expanded() === "false") await userEvent.click(button);
        await userEvent.click(page.getByText("Outside"));
        await wait(50);
        expect(expanded()).toBe(afterPress);
    },
);

test("a hover opens it, stays open on the actions, and closes it after it leaves", async () => {
    mount(
        <>
            <ActionDialModule label="Create">
                <ActionDialItem label="New page">P</ActionDialItem>
            </ActionDialModule>
            <p>Outside</p>
        </>,
    );
    const button = page.getByRole("button", { name: "Create" });
    const expanded = (): string | null =>
        button.element().getAttribute("aria-expanded");
    const outside = page.getByText("Outside");

    await userEvent.hover(outside);
    await userEvent.hover(button);
    await expect.poll(expanded).toBe("true");
    await userEvent.hover(page.getByRole("button", { name: "New page" }));
    await wait(400);
    expect(expanded()).toBe("true");
    await userEvent.hover(outside);
    await expect.poll(expanded).toBe("false");

    // A press keeps what a hover has shown, and a second press hides it.
    await userEvent.hover(button);
    await expect.poll(expanded).toBe("true");
    await userEvent.click(button);
    await userEvent.hover(outside);
    await wait(400);
    expect(expanded()).toBe("true");
    await userEvent.click(button);
    expect(expanded()).toBe("false");
});

test("keyboard focus on an action keeps the dial open after the pointer leaves", async () => {
    mount(
        <>
            <ActionDialModule
                label="Create"
                items={[{ label: "New page", content: "P" }]}
            />
            <p>Outside</p>
        </>,
    );
    const button = page.getByRole("button", { name: "Create" });
    const expanded = (): string | null =>
        button.element().getAttribute("aria-expanded");

    await userEvent.hover(page.getByText("Outside"));
    await userEvent.hover(button);
    await expect.poll(expanded).toBe("true");
    await userEvent.tab();
    await userEvent.tab();
    const item = page.getByRole("button", { name: "New page" });
    expect(document.activeElement).toBe(item.element());

    await userEvent.hover(item);
    await userEvent.hover(page.getByText("Outside"));
    await wait(400);
    expect(expanded()).toBe("true");
});

test("keyboard focus on an action keeps the dial open when the pointer leaves the button", async () => {
    mount(
        <>
            <ActionDialModule
                label="Create"
                items={[{ label: "New page", content: "P" }]}
            />
            <p>Outside</p>
        </>,
    );
    const button = page.getByRole("button", { name: "Create" });
    await userEvent.hover(page.getByText("Outside"));
    await userEvent.hover(button);
    await expect
        .poll(() => button.element().getAttribute("aria-expanded"))
        .toBe("true");
    await userEvent.tab();
    await userEvent.tab();

    await userEvent.hover(page.getByText("Outside"));
    await wait(400);
    expect(button.element().getAttribute("aria-expanded")).toBe("true");
    expect(document.activeElement).toBe(
        page.getByRole("button", { name: "New page" }).element(),
    );
});

test("a disabled action does nothing and leaves the dial open", async () => {
    const onClick = vi.fn();
    mount(
        <ActionDialModule
            label="Create"
            openOnHover={false}
            items={[{ label: "Page", content: "P", disabled: true, onClick }]}
        />,
    );
    const button = page.getByRole("button", { name: "Create" });
    await userEvent.click(button);
    act(() => {
        (
            page.getByRole("button", { name: "Page" }).element() as HTMLElement
        ).click();
    });

    expect(onClick).not.toHaveBeenCalled();
    expect(button.element().getAttribute("aria-expanded")).toBe("true");
});

test("a server page has the button and no list", () => {
    const html = renderToStaticMarkup(
        <ActionDialModule
            label="Create"
            items={[{ label: "Page", content: "P" }]}
        />,
    );

    expect(html).toContain('aria-expanded="false"');
    expect(html).not.toContain("aria-controls");
    expect(html).not.toContain("<ul");
});

test("a finger, and a hover that is turned off, do not open it", async () => {
    mount(
        <>
            <ActionDialModule label="Touched" />
            <ActionDialModule label="Still" openOnHover={false} />
        </>,
    );
    const touched = page.getByRole("button", { name: "Touched" }).element();
    const still = page.getByRole("button", { name: "Still" }).element();
    for (const [element, pointerType] of [
        [touched, "touch"],
        [still, "mouse"],
    ] as const) {
        element.dispatchEvent(
            new PointerEvent("pointerover", { bubbles: true, pointerType }),
        );
    }
    await wait(50);

    expect(touched.getAttribute("aria-expanded")).toBe("false");
    expect(still.getAttribute("aria-expanded")).toBe("false");
});

test("the wrapper keeps its own Props beside those of the dial", async () => {
    const onPointerEnter = vi.fn();
    mount(
        <ActionDialModule
            label="Create"
            offset={10}
            triggerProps={{
                rootProps: {
                    className: "mine",
                    style: { color: "red" },
                    onPointerEnter,
                },
            }}
        />,
    );
    const button = page.getByRole("button", { name: "Create" });
    const root = button.element().closest<HTMLElement>(".mine")!;

    expect(root.style.color).toBe("red");
    expect(root.style.getPropertyValue("--action-dial-offset")).toBe("10px");
    await userEvent.hover(button);
    expect(onPointerEnter).toHaveBeenCalled();
    await expect
        .poll(() => button.element().getAttribute("aria-expanded"))
        .toBe("true");
});

test("an action with closeOnSelect off runs and leaves the dial open", async () => {
    const onClick = vi.fn();
    mount(
        <ActionDialModule
            label="Create"
            openOnHover={false}
            items={[
                { label: "Stay", content: "S", closeOnSelect: false, onClick },
                { label: "Close", content: "C", onClick },
            ]}
        />,
    );
    const button = page.getByRole("button", { name: "Create" });
    const expanded = (): string | null =>
        button.element().getAttribute("aria-expanded");

    await userEvent.click(button);
    await userEvent.click(page.getByRole("button", { name: "Stay" }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(expanded()).toBe("true");
    await userEvent.click(page.getByRole("button", { name: "Close" }));
    expect(onClick).toHaveBeenCalledTimes(2);
    expect(expanded()).toBe("false");
});

test("the button is 48 pixels round, with a plus or an icon of up to 24 pixels", () => {
    for (const icon of [undefined, <svg key="icon" className="size-6" />]) {
        draw(
            renderToStaticMarkup(
                <ActionDialModule label="Create" icon={icon} />,
            ),
        );
        const box = host.querySelector("button")!.getBoundingClientRect();

        expect([box.width, box.height]).toEqual([48, 48]);
    }
});

test("an action has the fill of the page, unless it asks for another look", async () => {
    mount(
        <ActionDialModule
            label="Create"
            items={[
                { label: "Plain", content: "P" },
                { label: "Loud", content: "L", variant: "danger" },
                { label: "Own", content: "O", className: "bg-muted" },
            ]}
        />,
    );
    await userEvent.click(page.getByRole("button", { name: "Create" }));
    const fills = ["Plain", "Loud", "Own"].map((name) =>
        [...page.getByRole("button", { name }).element().classList].filter(
            (item) => item.startsWith("bg-"),
        ),
    );

    expect(fills).toEqual([["bg-background"], ["bg-danger"], ["bg-muted"]]);
});

test("the page does not scroll while the actions are shown, and the button keeps its place", async () => {
    const { redraw } = mount(
        <>
            <ActionDialModule
                label="Create"
                openOnHover={false}
                items={[{ label: "Page", content: "P" }]}
                triggerProps={{
                    rootProps: { style: { position: "fixed", right: 0 } },
                }}
            />
            <div style={{ height: 5000 }} />
        </>,
    );
    const root = document.documentElement;
    const button = page.getByRole("button", { name: "Create" });
    const before = button.element().getBoundingClientRect().right;

    expect(getComputedStyle(root).overflowY).toBe("visible");
    await userEvent.click(button);
    expect(getComputedStyle(root).overflowY).toBe("hidden");
    expect(button.element().getBoundingClientRect().right).toBe(before);

    await userEvent.click(button);
    expect(getComputedStyle(root).overflowY).toBe("visible");

    // A dial that goes away while it is open lets go too.
    await userEvent.click(button);
    redraw(null);
    expect(getComputedStyle(root).overflowY).toBe("visible");
});

test("an ActionDialItem outside an ActionDial says so", () => {
    const error = vi
        .spyOn(console, "error")
        .mockImplementation(() => undefined);

    expect(() => mount(<ActionDialItem label="Lost" />)).toThrow("ActionDialItem must be inside an ActionDial.");
    error.mockRestore();
});

test("Parts composed by hand open the actions, and take classes, Props and handlers", async () => {
    const onClick = vi.fn();
    const ref = vi.fn();
    mount(
        <ActionDial direction="down">
            <ActionDialTrigger
                aria-label="Create"
                variant="outline"
                className="custom"
                ref={ref}
                onClick={onClick}
            />
            <ActionDialContent aria-label="New" className="list" data-n="1">
                <ActionDialItem label="Page" className="round" data-item="page">
                    P
                </ActionDialItem>
            </ActionDialContent>
        </ActionDial>,
    );
    const button = page.getByRole("button", { name: "Create" });

    expect(button.element().className).toContain("custom");
    expect(ref).toHaveBeenCalledWith(button.element());
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
    const list = page.getByRole("list", { name: "New" }).element();
    expect(list.className).toContain("list");
    expect(list.getAttribute("data-n")).toBe("1");
    const item = page.getByRole("button", { name: "Page" }).element();
    expect(item.className).toContain("round");
    expect(item.getAttribute("data-item")).toBe("page");

    const quiet = vi.spyOn(console, "error").mockImplementation(() => {});
    for (const [part, node] of [
        ["ActionDialTrigger", <ActionDialTrigger key="a" aria-label="x" />],
        ["ActionDialContent", <ActionDialContent key="b" aria-label="x" />],
    ] as const) {
        expect(() => mount(node)).toThrow(
            `${part} must be inside an ActionDial.`,
        );
    }
    quiet.mockRestore();
});

test.each([
    ["up", "ArrowUp", "ArrowDown", "ArrowLeft"],
    ["down", "ArrowDown", "ArrowUp", "ArrowRight"],
    ["left", "ArrowLeft", "ArrowRight", "ArrowUp"],
    ["right", "ArrowRight", "ArrowLeft", "ArrowDown"],
] as const)(
    "with the actions going %s, %s goes away from the button and %s comes back",
    async (direction, away, back, across) => {
        mount(
            <ActionDialModule
                label="Create"
                direction={direction}
                openOnHover={false}
            >
                <ActionDialItem label="Page">P</ActionDialItem>
                <ActionDialItem label="Hidden" disabled>
                    H
                </ActionDialItem>
                <ActionDialItem label="File">F</ActionDialItem>
            </ActionDialModule>,
        );
        const button = page.getByRole("button", { name: "Create" });
        const focused = (): string | null | undefined =>
            document.activeElement?.getAttribute("aria-label");
        (button.element() as HTMLElement).focus();

        // Nothing is shown yet, so no key moves.
        await userEvent.keyboard(`{${away}}`);
        expect(focused()).toBe("Create");

        await userEvent.keyboard(`{Enter}{${away}}`);
        expect(focused()).toBe("Page");
        await userEvent.keyboard(`{${away}}`);
        expect(focused()).toBe("File");
        await userEvent.keyboard(`{${back}}`);
        expect(focused()).toBe("Page");
        await userEvent.keyboard(`{${across}}`);
        expect(focused()).toBe("Page");
    },
);

test("your onKeyDown runs first, and its preventDefault keeps the focus in place", async () => {
    const stop = vi.fn((event: { preventDefault: () => void }) => {
        event.preventDefault();
    });
    mount(
        <ActionDial>
            <ActionDialTrigger aria-label="Create" />
            <ActionDialContent aria-label="Create" onKeyDown={stop}>
                <ActionDialItem label="Page">P</ActionDialItem>
                <ActionDialItem label="File">F</ActionDialItem>
            </ActionDialContent>
        </ActionDial>,
    );
    await userEvent.click(page.getByRole("button", { name: "Create" }));
    await userEvent.keyboard("{ArrowUp}{ArrowUp}");

    expect(stop).toHaveBeenCalledOnce();
    expect(document.activeElement?.getAttribute("aria-label")).toBe("Page");
});

test("the page stays still while a hover shows the actions, and scrolls after it", async () => {
    mount(
        <ActionDialModule label="Create">
            <ActionDialItem label="New page">P</ActionDialItem>
        </ActionDialModule>,
    );
    const button = page.getByRole("button", { name: "Create" });
    const still = (): boolean =>
        getComputedStyle(document.documentElement).overflow === "hidden" ||
        getComputedStyle(document.body).overflow === "hidden" ||
        document.documentElement.style.overflow !== "";

    await userEvent.hover(button);
    await expect
        .poll(() => button.element().getAttribute("aria-expanded"))
        .toBe("true");
    await expect.poll(still).toBe(true);

    await userEvent.unhover(button);
    await expect
        .poll(() => button.element().getAttribute("aria-expanded"))
        .toBe("false");
    await expect.poll(still).toBe(false);
});

test("the actions can start shown, and an app can hold whether they are", async () => {
    const onOpenChange = vi.fn();
    const dial = (open: boolean): ReactElement => (
        <ActionDialModule
            label="Create"
            open={open}
            onOpenChange={onOpenChange}
        >
            <ActionDialItem label="New page">P</ActionDialItem>
        </ActionDialModule>
    );
    const { redraw } = mount(dial(false));
    const button = page.getByRole("button", { name: "Create", exact: true });
    await userEvent.click(button);
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    expect(button.element().getAttribute("aria-expanded")).toBe("false");

    redraw(dial(true));
    expect(button.element().getAttribute("aria-expanded")).toBe("true");
    await userEvent.keyboard("{Escape}");
    expect(onOpenChange).toHaveBeenLastCalledWith(false);

    redraw(
        <ActionDialModule key="own" label="Create" defaultOpen>
            <ActionDialItem label="New page">P</ActionDialItem>
        </ActionDialModule>,
    );
    expect(
        page
            .getByRole("button", { name: "Create", exact: true })
            .element()
            .getAttribute("aria-expanded"),
    ).toBe("true");
});

test("a disabled button shows no actions under the pointer", async () => {
    mount(
        <ActionDialModule label="Create" triggerProps={{ disabled: true }}>
            <ActionDialItem label="New page">P</ActionDialItem>
        </ActionDialModule>,
    );
    const button = page.getByRole("button", { name: "Create" }).element();
    await userEvent.hover(button.parentElement as Element, { force: true });
    await wait(300);

    expect(button.getAttribute("aria-expanded")).toBe("false");
});

test.each([
    ["left", "ArrowLeft", "ArrowRight", "Page", "File"],
    ["right", "ArrowRight", "ArrowLeft", "File", "Page"],
] as const)(
    "in a page from right to left, with the actions going %s, %s still goes away from the button",
    async (direction, away, back, first, last) => {
        mount(
            <div dir="rtl">
                <ActionDialModule
                    label="Create"
                    direction={direction}
                    openOnHover={false}
                >
                    <ActionDialItem label="Page">P</ActionDialItem>
                    <ActionDialItem label="File">F</ActionDialItem>
                </ActionDialModule>
            </div>,
        );
        const focused = (): string | null | undefined =>
            document.activeElement?.getAttribute("aria-label");
        await userEvent.click(page.getByRole("button", { name: "Create" }));

        await userEvent.keyboard(`{${away}}`);
        expect(focused()).toBe("Page");
        await userEvent.keyboard(`{${away}}`);
        expect(focused()).toBe("File");
        await userEvent.keyboard(`{${back}}`);
        expect(focused()).toBe("Page");
        // The line reads from the right.
        await userEvent.keyboard("{Home}");
        expect(focused()).toBe(first);
        await userEvent.keyboard("{End}");
        expect(focused()).toBe(last);
    },
);

test.each([
    [true, "false"],
    [false, "true"],
])(
    "with closeOnClickOutside %s, focus that leaves the actions makes it expanded: %s",
    async (closeOnClickOutside, expanded) => {
        mount(
            <>
                <ActionDialModule
                    label="Create"
                    openOnHover={false}
                    closeOnClickOutside={closeOnClickOutside}
                    items={[{ label: "Page", content: "P" }]}
                />
                <button type="button">After</button>
            </>,
        );
        const button = page.getByRole("button", { name: "Create" });
        await userEvent.click(button);
        await userEvent.tab();
        expect(document.activeElement?.ariaLabel).toBe("Page");
        await userEvent.tab();
        await wait(50);

        expect(document.activeElement?.textContent).toBe("After");
        expect(button.element().getAttribute("aria-expanded")).toBe(expanded);
    },
);
