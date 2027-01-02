import {
    ContextMenuContent,
    ContextMenu,
    ContextMenuTrigger,
} from "../context-menu.js";
import { act, type ComponentProps } from "react";
import { createPortal } from "react-dom";
import { afterEach, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { conformanceOf } from "linen-ui";
import { contextMenuDefinition } from "../../core/context-menu-definition.js";
import { mount } from "../../../../tests/mount.js";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from "../../../dropdown-menu/react/dropdown-menu.js";
import { DropdownMenuItem } from "../../../dropdown-menu/react/dropdown-menu-item.js";
import { ContextMenuModule } from "../../../../modules/context-menu-module/react/context-menu-module.js";

/** The menus on the page. */
const menus = (): HTMLElement[] => [
    ...document.querySelectorAll<HTMLElement>("[role=menu]"),
];

/** Right-clicks an element at a point, as the browser reports it. */
function rightClick(element: Element, x: number, y: number): MouseEvent {
    const event = new MouseEvent("contextmenu", {
        bubbles: true,
        cancelable: true,
        clientX: x,
        clientY: y,
    });
    element.dispatchEvent(event);

    return event;
}

test("a right click opens a named menu at that point, and choosing closes it", async () => {
    const onSelect = vi.fn();
    const { host } = mount(
        <ContextMenuModule
            label="File"
            triggerProps={{ className: "custom" }}
            items={
                <DropdownMenuItem onSelect={onSelect}>Rename</DropdownMenuItem>
            }
        >
            <button type="button">report.pdf</button>
        </ContextMenuModule>,
    );
    const area = page.getByRole("button", { name: "report.pdf" });

    expect(menus()).toHaveLength(0);
    (area.element() as HTMLElement).focus();
    await userEvent.click(area, { button: "right" });

    const item = page.getByRole("menuitem", { name: "Rename" });
    await expect.element(item).toHaveFocus();
    await expect
        .element(page.getByRole("menu", { name: "File" }))
        .toBeInTheDocument();
    expect(host.firstElementChild?.className).toContain("custom");
    expect(conformanceOf(contextMenuDefinition).run({ root: host })).toEqual(
        [],
    );

    await userEvent.click(item);

    expect(onSelect).toHaveBeenCalledTimes(1);
    await expect.poll(menus).toHaveLength(0);
    await expect.element(area).toHaveFocus();
});

test("another right click moves the menu, and Escape and a press outside close it", async () => {
    mount(
        <>
            {/* The tests load no stylesheet, and the point needs this class. */}
            <style>{".fixed { position: fixed; }"}</style>
            <ContextMenuModule
                label="File"
                items={<DropdownMenuItem>Rename</DropdownMenuItem>}
            >
                <button type="button">report.pdf</button>
            </ContextMenuModule>
            <button type="button">Elsewhere</button>
        </>,
    );
    const area = page.getByRole("button", { name: "report.pdf" }).element();

    expect(rightClick(area, 40, 30).defaultPrevented).toBe(true);
    await expect.poll(() => menus()[0]?.style.left).toBe("40px");
    expect(menus()[0]?.style.top).toBe("30px");

    rightClick(area, 90, 60);
    await expect.poll(() => menus().at(-1)?.style.left).toBe("90px");
    await expect.poll(menus).toHaveLength(1);

    await userEvent.keyboard("{Escape}");
    await expect.poll(menus).toHaveLength(0);

    rightClick(area, 40, 30);
    await expect.poll(menus).toHaveLength(1);
    await userEvent.click(page.getByRole("button", { name: "Elsewhere" }));
    await expect.poll(menus).toHaveLength(0);
});

test("an area inside another opens its own menu only", async () => {
    mount(
        <ContextMenuModule
            label="Folder"
            items={<DropdownMenuItem>New file</DropdownMenuItem>}
        >
            <ContextMenuModule
                label="File"
                items={<DropdownMenuItem>Rename</DropdownMenuItem>}
            >
                <button type="button">report.pdf</button>
            </ContextMenuModule>
        </ContextMenuModule>,
    );

    await userEvent.click(page.getByRole("button", { name: "report.pdf" }), {
        button: "right",
    });

    await expect.poll(menus).toHaveLength(1);
    expect(menus()[0]?.getAttribute("aria-label")).toBe("File");
});

test("Parts composed by hand open the menu, and take classes, Props and handlers", async () => {
    const onContextMenu = vi.fn();
    mount(
        <ContextMenu>
            <ContextMenuTrigger
                className="custom"
                data-area="file"
                onContextMenu={(event) => {
                    onContextMenu();
                    if (event.shiftKey) event.preventDefault();
                }}
            >
                report.pdf
            </ContextMenuTrigger>
            <ContextMenuContent aria-label="File" className="menu">
                <DropdownMenuItem>Rename</DropdownMenuItem>
            </ContextMenuContent>
        </ContextMenu>,
    );
    const area = page.getByText("report.pdf");

    expect(area.element().className).toContain("custom");
    expect(area.element().getAttribute("data-area")).toBe("file");
    await userEvent.keyboard("{Shift>}");
    await userEvent.click(area, { button: "right" });
    await userEvent.keyboard("{/Shift}");
    expect(menus()).toHaveLength(0);

    await userEvent.click(area, { button: "right" });
    await expect.poll(menus).toHaveLength(1);
    expect(menus()[0]?.className).toContain("menu");
    expect(onContextMenu).toHaveBeenCalledTimes(2);
});

test("a ContextMenu Part outside a ContextMenu says so", () => {
    const quiet = vi.spyOn(console, "error").mockImplementation(() => {});

    for (const [part, node] of [
        ["ContextMenuTrigger", <ContextMenuTrigger key="a" />],
        ["ContextMenuContent", <ContextMenuContent key="b" aria-label="x" />],
    ] as const) {
        expect(() => mount(node)).toThrow(
            `${part} must be inside a ContextMenu.`,
        );
    }
    quiet.mockRestore();
});

test("the menu opens at the pointer inside an element that is moved", async () => {
    mount(
        <div style={{ transform: "translate(60px, 150px)" }}>
            <ContextMenu>
                <ContextMenuTrigger>Page</ContextMenuTrigger>
                <ContextMenuContent aria-label="Page">
                    <DropdownMenuItem>Copy</DropdownMenuItem>
                </ContextMenuContent>
            </ContextMenu>
        </div>,
    );
    act(() => {
        rightClick(page.getByText("Page").element(), 90, 170);
    });
    const point = document.querySelector("[data-slot=context-menu-point]");
    expect(point?.getBoundingClientRect()).toMatchObject({ x: 90, y: 170 });
    await expect.poll(menus).toHaveLength(1);
});

test("the menu is at the pointer when the area moves in its list, before it opens and while it is open", async () => {
    const list = (names: readonly string[]) => (
        <ul>
            {names.map((name) => (
                <li key={name}>
                    <ContextMenu>
                        <ContextMenuTrigger>{name}</ContextMenuTrigger>
                        <ContextMenuContent aria-label={name}>
                            <DropdownMenuItem>Pin</DropdownMenuItem>
                        </ContextMenuContent>
                    </ContextMenu>
                </li>
            ))}
        </ul>
    );
    const names = ["card.tsx", "dialog.tsx"];
    const { redraw } = mount(list(names));
    names.reverse();
    redraw(list(names));

    // The first row each time, which is the one that moves.
    for (const name of ["dialog.tsx", "card.tsx"]) {
        act(() => {
            rightClick(page.getByText(name).element(), 90, 70);
        });
        await expect
            .poll(() => [menus()[0]?.ariaLabel, menus()[0]?.style.left])
            .toEqual([name, "90px"]);
        expect(menus()[0]?.style.top).toBe("70px");

        // React moves the row that was first.
        names.reverse();
        redraw(list(names));
        await expect
            .poll(() => menus()[0]?.matches(":popover-open"))
            .toBe(true);
        expect(menus()[0]?.style.left).toBe("90px");
        expect(menus()[0]?.style.top).toBe("70px");
        await userEvent.keyboard("{Escape}");
        await expect.poll(menus).toHaveLength(0);
    }
});

test("a right click in a layer that a Portal draws opens no menu", () => {
    mount(
        <ContextMenuModule
            label="File"
            items={<DropdownMenuItem>Rename</DropdownMenuItem>}
        >
            {createPortal(<input aria-label="Name" />, document.body)}
        </ContextMenuModule>,
    );
    let event: MouseEvent | undefined;
    act(() => {
        event = rightClick(page.getByRole("textbox").element(), 90, 70);
    });

    expect(event?.defaultPrevented).toBe(false);
    expect(menus()).toHaveLength(0);
});

test("a layer inside the area is no part of it, for a right click and a finger", async () => {
    mount(
        <ContextMenuModule
            label="File"
            items={<DropdownMenuItem>Rename</DropdownMenuItem>}
        >
            <DropdownMenu>
                <DropdownMenuTrigger>More</DropdownMenuTrigger>
                <DropdownMenuContent>
                    <DropdownMenuItem>Copy</DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </ContextMenuModule>,
    );
    await userEvent.click(page.getByRole("button", { name: "More" }));
    const copy = page.getByRole("menuitem", { name: "Copy" });
    await expect.element(copy).toHaveFocus();

    let event: MouseEvent | undefined;
    act(() => {
        event = rightClick(copy.element(), 90, 70);
    });
    expect(event?.defaultPrevented).toBe(false);

    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    act(() => {
        copy.element().dispatchEvent(
            new PointerEvent("pointerdown", {
                bubbles: true,
                pointerType: "touch",
            }),
        );
        vi.advanceTimersByTime(500);
    });
    expect(menus()).toHaveLength(1);
    expect(menus()[0]?.contains(copy.element())).toBe(true);
});

afterEach(() => {
    vi.useRealTimers();
});

/** Draws an area with a menu, and gives what a finger does on it. */
function touchArea(
    props: Omit<ComponentProps<typeof ContextMenuTrigger>, "children"> = {},
) {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    const onOuter = vi.fn();
    const tree = (
        <ContextMenu>
            <ContextMenuTrigger onContextMenu={onOuter}>
                <ContextMenu>
                    <ContextMenuTrigger {...props}>
                        report.pdf
                    </ContextMenuTrigger>
                    <ContextMenuContent aria-label="File">
                        <DropdownMenuItem>Rename</DropdownMenuItem>
                    </ContextMenuContent>
                </ContextMenu>
            </ContextMenuTrigger>
            <ContextMenuContent aria-label="Folder">
                <DropdownMenuItem>New file</DropdownMenuItem>
            </ContextMenuContent>
        </ContextMenu>
    );
    const { redraw } = mount(tree);
    const area = page.getByText("report.pdf").element();
    /** Sends an event of the finger, and says whether the browser may act on it. */
    const send = (event: Event): boolean => {
        let done = true;
        act(() => {
            done = area.dispatchEvent(event);
        });

        return done;
    };
    const finger = (type: string, init: PointerEventInit = {}): boolean =>
        send(
            new PointerEvent(type, {
                bubbles: true,
                cancelable: true,
                pointerType: "touch",
                clientX: 40,
                clientY: 30,
                ...init,
            }),
        );
    const rest = (time = 500): void => {
        act(() => {
            vi.advanceTimersByTime(time);
        });
    };
    /** Lifts the finger, and says whether the browser may press what is there. */
    const lift = (): boolean => {
        finger("pointerup");

        return send(
            new TouchEvent("touchend", { bubbles: true, cancelable: true }),
        );
    };

    return { area, finger, lift, onOuter, redraw, rest };
}

test("a finger that rests opens the menu there once, and its lift presses nothing", () => {
    const { area, finger, lift, onOuter, rest } = touchArea();
    finger("pointerdown");
    finger("pointermove", { clientX: 46 });
    rest(499);
    expect(menus()).toHaveLength(0);
    rest(1);
    expect(menus()).toHaveLength(1);
    expect(menus()[0]?.getAttribute("aria-label")).toBe("File");
    expect(onOuter).toHaveBeenCalledOnce();
    expect(
        (
            document.querySelector("[data-slot=context-menu-point]") as HTMLElement
        ).style.left,
    ).toBe("40px");

    // The browser asks too, a little later and at another place.
    finger("pointermove", { clientX: 90 });
    let event: MouseEvent | undefined;
    act(() => {
        event = rightClick(area, 90, 60);
    });
    expect(event?.defaultPrevented).toBe(true);
    expect(onOuter).toHaveBeenCalledOnce();

    expect(lift()).toBe(false);
    expect(menus()).toHaveLength(1);
    // The next tap is one like any other.
    finger("pointerdown");
    expect(lift()).toBe(true);
});

test.each<[string, (area: ReturnType<typeof touchArea>) => void]>([
    ["moves away", ({ finger }) => finger("pointermove", { clientY: 45 })],
    ["is lifted", ({ lift }) => lift()],
    ["scrolls the page", ({ finger }) => finger("pointercancel")],
    [
        "gets a second one",
        ({ finger }) =>
            finger("pointerdown", { pointerId: 2, pointerType: "pen" }),
    ],
    ["loses its area", ({ redraw }) => redraw(null)],
])("a finger opens no menu when it %s", (_, stop) => {
    const drawn = touchArea();
    drawn.finger("pointerdown");
    stop(drawn);
    drawn.rest();

    expect(menus()).toHaveLength(0);
});

test("only a finger opens the menu by resting, and the app can keep it closed", () => {
    const { finger, rest } = touchArea();
    finger("pointerdown", { pointerType: "mouse" });
    rest();
    expect(menus()).toHaveLength(0);
});

test.each<[string, "onPointerDown" | "onContextMenu"]>([
    ["press", "onPointerDown"],
    ["menu", "onContextMenu"],
])("the app can keep the %s of a finger for itself", (_, name) => {
    const { finger, rest } = touchArea({
        [name]: (event: Event) => {
            event.preventDefault();
        },
    });
    finger("pointerdown");
    rest();

    expect(menus().map((menu) => menu.ariaLabel)).not.toContain("File");
});

test("a menu that the browser opened first is not opened again", () => {
    const { area, finger, onOuter, rest } = touchArea();
    finger("pointerdown");
    act(() => {
        rightClick(area, 40, 30);
    });
    rest();

    expect(onOuter).toHaveBeenCalledOnce();
    expect(menus()).toHaveLength(1);
});
