import { act } from "react";
import { afterAll, beforeAll, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { conformanceOf } from "linen-ui";
import { mount } from "../../../../tests/mount.js";
import { createCompiler } from "../../../../tests/tailwind.js";
import {
    DialogClose,
    DialogDescription,
    DialogTitle,
    DialogTrigger,
} from "../../../dialog/react/dialog-parts.js";
import { drawerDefinition } from "../../core/drawer-definition.js";
import {
    Drawer,
    DrawerBody,
    DrawerContent,
    DrawerFooter,
    DrawerHeader,
} from "../drawer.js";
import { takesAltArrows } from "../../../../tests/takes-alt-arrows.js";

const style = document.createElement("style");
let compiler: Awaited<ReturnType<typeof createCompiler>>;

beforeAll(async () => {
    await page.viewport(400, 800);
    compiler = await createCompiler();
    document.head.append(style);
});

afterAll(() => {
    style.remove();
});

/** Gives the page the CSS of what is drawn, with no motion to wait for. */
function paint(): void {
    style.textContent = `${compiler.build(
        [...document.querySelectorAll("*")].flatMap((item) => [
            ...item.classList,
        ]),
    )} * { transition: none !important; }`;
}

/** The first dialog on the page, or the one with this name. */
const dialogOf = (): HTMLDialogElement =>
    document.querySelector("dialog") as HTMLDialogElement;

/** The handle of the Drawer. */
const handleOf = (): HTMLElement =>
    document.querySelector("[data-slot=drawer-handle]") as HTMLElement;

/** Waits for some milliseconds. */
const wait = (time: number): Promise<void> =>
    new Promise((resolve) => {
        setTimeout(resolve, time);
    });

/** Sends an event inside `act`. */
function send(on: Element, event: Event): boolean {
    let done = true;
    act(() => {
        done = on.dispatchEvent(event);
    });

    return done;
}

/** A finger event, with a finger at each place. */
function touch(
    on: Element,
    type: string,
    places: readonly (readonly [number, number])[] = [],
): boolean {
    return send(
        on,
        new TouchEvent(type, {
            bubbles: true,
            cancelable: true,
            touches: places.map(
                ([clientX, clientY], identifier) =>
                    new Touch({ identifier, target: on, clientX, clientY }),
            ),
        }),
    );
}

/** The middle of an element. */
function middle(on: Element): [number, number] {
    const { left, top, width, height } = on.getBoundingClientRect();

    return [left + width / 2, top + height / 2];
}

/**
 * Drags a finger from `on` by `x` and `y`. It rests before it lets go, so it is
 * no flick, unless `flick` is set.
 */
async function drag(
    on: Element,
    x: number,
    y: number,
    flick = false,
): Promise<void> {
    const [left, top] = middle(on);
    touch(on, "touchstart", [[left, top]]);
    for (const share of [0.2, 0.6, 1]) {
        await wait(10);
        touch(on, "touchmove", [[left + x * share, top + y * share]]);
    }
    if (!flick) await wait(120);
    touch(on, "touchend");
    paint();
}

/** A mouse event of a pointer. */
function mouse(
    on: Element,
    type: string,
    [clientX, clientY]: readonly [number, number],
    more: PointerEventInit = {},
): void {
    send(
        on,
        new PointerEvent(type, {
            bubbles: true,
            cancelable: true,
            pointerType: "mouse",
            pointerId: 1,
            button: 0,
            buttons: 1,
            clientX,
            clientY,
            ...more,
        }),
    );
}

/** Waits until the Drawer is shown and painted. */
async function shown(): Promise<HTMLDialogElement> {
    await expect.poll(() => dialogOf().open).toBe(true);
    paint();

    return dialogOf();
}

test("a Drawer opens from its trigger at the bottom, and closes with focus back", async () => {
    const onOpenChange = vi.fn();
    const { host } = mount(
        <Drawer onOpenChange={onOpenChange}>
            <DialogTrigger>Goal</DialogTrigger>
            <DrawerContent className="custom">
                <DrawerHeader className="top">
                    <DialogTitle>Daily goal</DialogTitle>
                    <DialogDescription>Steps a day</DialogDescription>
                </DrawerHeader>
                <DrawerBody className="middle">Words</DrawerBody>
                <DrawerFooter className="end">
                    <DialogClose>Done</DialogClose>
                </DrawerFooter>
            </DrawerContent>
        </Drawer>,
    );
    const trigger = page.getByRole("button", { name: "Goal" });
    await userEvent.click(trigger);
    const drawer = await shown();

    await expect
        .element(page.getByRole("dialog", { name: "Daily goal" }))
        .toBeInTheDocument();
    expect(drawer.matches(":modal")).toBe(true);
    expect(drawer.classList.contains("custom")).toBe(true);
    const box = drawer.getBoundingClientRect();
    expect([box.left, box.right, box.bottom]).toEqual([8, 392, 792]);
    expect(handleOf().getAttribute("aria-hidden")).toBe("true");
    expect(handleOf().hasAttribute("role")).toBe(false);
    for (const name of ["top", "middle", "end"]) {
        expect(drawer.querySelector(`.${name}`)).not.toBeNull();
    }
    expect(conformanceOf(drawerDefinition).run({ root: host })).toEqual([]);

    await userEvent.keyboard("{Escape}");

    await expect.poll(() => drawer.open).toBe(false);
    await expect.element(trigger).toHaveFocus();
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
});

test.each([
    { side: "bottom", dir: "ltr", away: [0, 1] },
    { side: "top", dir: "ltr", away: [0, -1] },
    { side: "left", dir: "ltr", away: [-1, 0] },
    { side: "right", dir: "rtl", away: [1, 0] },
    { side: "start", dir: "ltr", away: [-1, 0] },
    { side: "start", dir: "rtl", away: [1, 0] },
    { side: "end", dir: "ltr", away: [1, 0] },
    { side: "end", dir: "rtl", away: [-1, 0] },
] as const)(
    "a $side Drawer in $dir is dragged away past a third, or by a flick",
    async ({ side, dir, away: [x, y] }) => {
        const onOpenChange = vi.fn();
        mount(
            <div dir={dir}>
                <Drawer defaultOpen onOpenChange={onOpenChange}>
                    <DrawerContent side={side} aria-label="Filters">
                        <div style={{ height: 150 }}>Words</div>
                    </DrawerContent>
                </Drawer>
            </div>,
        );
        const drawer = await shown();
        const atRight = drawer.getBoundingClientRect().right === 392;
        expect(atRight).toBe(x >= 0);
        const size = x === 0 ? drawer.offsetHeight : drawer.offsetWidth;

        // The other way, a short way, and along the edge: it stays.
        await drag(handleOf(), -x * size, -y * size);
        await drag(handleOf(), x * size * 0.2, y * size * 0.2);
        await drag(handleOf(), y * 50, x * 50);
        expect(onOpenChange).not.toHaveBeenCalled();
        expect(drawer.style.translate).toBe("");

        await drag(handleOf(), x * size * 0.5, y * size * 0.5);
        expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false);
        await expect.poll(() => drawer.open).toBe(false);
    },
);

test("it follows the pointer, and a flick closes it from a short way", async () => {
    const onOpenChange = vi.fn();
    mount(
        <Drawer defaultOpen onOpenChange={onOpenChange}>
            <DrawerContent aria-label="Filters">
                <div style={{ height: 300 }}>Words</div>
            </DrawerContent>
        </Drawer>,
    );
    const drawer = await shown();
    const [x, y] = middle(handleOf());

    touch(handleOf(), "touchstart", [[x, y]]);
    // Too little to say which way it goes.
    expect(touch(handleOf(), "touchmove", [[x, y + 4]])).toBe(true);
    expect(touch(handleOf(), "touchmove", [[x, y + 60]])).toBe(false);
    expect(drawer.style.translate).toBe("0px 60px");
    // A move the page cannot stop is left to the page.
    send(
        handleOf(),
        new TouchEvent("touchmove", { bubbles: true, touches: [] }),
    );
    // A finger that the system takes away leaves it where it was.
    touch(handleOf(), "touchcancel");
    expect(drawer.style.translate).toBe("");
    // Two fingers zoom.
    touch(handleOf(), "touchstart", [
        [x, y],
        [x + 9, y],
    ]);
    expect(touch(handleOf(), "touchmove", [[x, y + 60]])).toBe(true);

    await drag(handleOf(), 0, 60, true);
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false);
});

test("a controlled Drawer that its parent keeps open springs back", async () => {
    const onOpenChange = vi.fn();
    mount(
        <Drawer open onOpenChange={onOpenChange}>
            <DrawerContent aria-label="Filters">
                <div style={{ height: 300 }}>Words</div>
            </DrawerContent>
        </Drawer>,
    );
    const drawer = await shown();

    await drag(handleOf(), 0, 250);

    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(drawer.open).toBe(true);
    expect(drawer.style.translate).toBe("");
});

test("the mouse drags it too, from the panel but not from the backdrop or a field", async () => {
    const onOpenChange = vi.fn();
    mount(
        <Drawer open onOpenChange={onOpenChange}>
            <DrawerContent aria-label="Filters">
                <input aria-label="Name" />
                <div data-testid="words" style={{ height: 300 }}>
                    Words
                </div>
            </DrawerContent>
        </Drawer>,
    );
    const drawer = await shown();
    const words = page.getByTestId("words").element();
    const [x, y] = middle(words);
    const down: [number, number] = [x, y + 250];
    /** Presses on `on`, moves down, rests and lets go. */
    const pull = async (
        on: Element,
        from: [number, number],
        more: PointerEventInit = {},
    ): Promise<void> => {
        mouse(on, "pointerdown", from, more);
        mouse(on, "pointermove", [from[0], from[1] + 250], more);
        await wait(120);
        mouse(on, "pointerup", down, more);
    };

    // The right button, a field, and a press outside its box.
    await pull(words, [x, y], { button: 2 });
    const field = page.getByRole("textbox").element();
    await pull(field, middle(field));
    // A press on the backdrop asks to close, as for any Dialog, and drags
    // nothing.
    mouse(drawer, "pointerdown", [x, -5], { pointerType: "pen" });
    mouse(drawer, "pointermove", [x, 250]);
    mouse(drawer, "pointerup", [x, 250]);
    // A move with no press, and one after the button was let go of elsewhere.
    mouse(words, "pointermove", down);
    mouse(words, "pointerdown", [x, y]);
    mouse(words, "pointermove", down, { buttons: 0 });
    // A pointer that is taken away. A finger is not read from these events.
    mouse(words, "pointerdown", [x, y]);
    mouse(words, "pointercancel", [x, y], { pointerType: "touch" });
    mouse(words, "pointerup", [x, y], { pointerType: "touch" });
    mouse(words, "pointermove", down, { pointerType: "touch" });
    mouse(words, "pointercancel", [x, y]);
    mouse(words, "pointermove", down);
    await pull(words, [x, y], { pointerType: "touch" });
    expect(drawer.style.translate).toBe("");
    expect(onOpenChange).toHaveBeenCalledTimes(1);

    // A real press, so the browser knows the pointer that is captured.
    await userEvent.click(words);
    mouse(words, "pointerdown", [x, y]);
    mouse(words, "pointermove", [x, y + 100]);
    mouse(words, "pointermove", down);
    await wait(120);
    mouse(words, "pointerup", down);

    expect(onOpenChange).toHaveBeenCalledTimes(2);
});

test("a picture or a link under the mouse is not dragged by itself, and one that is made to be is", async () => {
    mount(
        <Drawer defaultOpen>
            <DrawerContent aria-label="Filters">
                <a href="#top">Top</a>
                <div data-testid="item" draggable>
                    Item
                </div>
                <input aria-label="Name" />
            </DrawerContent>
        </Drawer>,
    );
    await shown();
    /** Presses on `on`, and says whether the browser may drag it then. */
    const drags = (on: Element): boolean => {
        mouse(on, "pointerdown", middle(on));
        const can = send(
            on,
            new DragEvent("dragstart", { bubbles: true, cancelable: true }),
        );
        mouse(on, "pointercancel", middle(on));

        return can;
    };

    expect(drags(page.getByRole("link").element())).toBe(false);
    expect(drags(page.getByTestId("item").element())).toBe(true);
    expect(drags(page.getByRole("textbox").element())).toBe(true);
});

test("a box that can still scroll keeps the finger, and data-swipe turns a drag off", async () => {
    const onOpenChange = vi.fn();
    mount(
        <Drawer defaultOpen onOpenChange={onOpenChange}>
            <DrawerContent aria-label="Terms">
                <DrawerBody style={{ height: 300 }}>
                    <p data-testid="text" style={{ height: 900 }}>
                        Terms
                    </p>
                </DrawerBody>
                <div data-swipe="off">
                    <p data-testid="off">Fixed</p>
                </div>
            </DrawerContent>
        </Drawer>,
    );
    await shown();
    const body = document.querySelector("[data-slot=drawer-body]") as HTMLElement;
    const text = page.getByTestId("text").element();
    body.scrollTop = 200;

    await drag(body, 0, 300);
    await drag(page.getByTestId("off").element(), 0, 300);
    expect(onOpenChange).not.toHaveBeenCalled();

    body.scrollTop = 0;
    const [x, y] = [200, body.getBoundingClientRect().top + 50];
    touch(text, "touchstart", [[x, y]]);
    touch(text, "touchmove", [[x, y + 300]]);
    await wait(120);
    touch(text, "touchend");
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false);
});

test("dragging up scrolls a box with more below, and else grows the Drawer", async () => {
    mount(
        <Drawer defaultOpen snapPoints={["200px", "600px"]}>
            <DrawerContent aria-label="Terms">
                <DrawerBody>
                    <p style={{ height: 900 }}>Terms</p>
                </DrawerBody>
            </DrawerContent>
        </Drawer>,
    );
    const drawer = await shown();
    const body = document.querySelector("[data-slot=drawer-body]") as HTMLElement;

    await drag(body, 0, -300);
    expect(drawer.offsetHeight).toBe(200);
    body.scrollTop = body.scrollHeight;
    await drag(body, 0, -300);
    expect(drawer.offsetHeight).toBe(600);
});

test("a box that scrolls across keeps a sideways drag while it can", async () => {
    const onOpenChange = vi.fn();
    mount(
        <div dir="rtl">
            <Drawer defaultOpen onOpenChange={onOpenChange}>
                <DrawerContent side="left" aria-label="Terms">
                    <div data-testid="row" style={{ overflowX: "auto" }}>
                        <div style={{ width: 900, height: 40 }} />
                    </div>
                </DrawerContent>
            </Drawer>
        </div>,
    );
    await shown();
    const row = page.getByTestId("row").element();
    row.scrollLeft = -300;

    await drag(row, -250, 0);
    expect(onOpenChange).not.toHaveBeenCalled();
    // At its end it has nothing left to show, so the Drawer goes.
    row.scrollLeft = 0;
    await drag(row, -250, 0);
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false);
});

test("the handle moves between the snap points with the keys", async () => {
    const onSnapPointChange = vi.fn();
    mount(
        <Drawer
            defaultOpen
            snapPoints={[0.25, "400px", 1]}
            onSnapPointChange={onSnapPointChange}
        >
            <DrawerContent aria-label="Map" style={{ color: "red" }}>
                Words
            </DrawerContent>
        </Drawer>,
    );
    const drawer = await shown();
    const handle = page.getByRole("slider", { name: "Resize" });
    expect(drawer.offsetHeight).toBe(200);
    expect(drawer.style.color).toBe("red");
    await expect.element(handle).toHaveAttribute("aria-valuetext", "25%");
    await expect.element(handle).toHaveAttribute("aria-valuemax", "3");
    handleOf().focus();

    await userEvent.keyboard("{ArrowUp}");
    await expect.element(handle).toHaveAttribute("aria-valuetext", "400px");
    await expect.element(handle).toHaveAttribute("aria-valuenow", "2");
    expect(drawer.offsetHeight).toBe(400);
    await userEvent.keyboard("{End}{ArrowUp}");
    expect(drawer.offsetHeight).toBe(784);
    await userEvent.keyboard("{ArrowDown}a");
    expect(drawer.offsetHeight).toBe(400);
    await userEvent.keyboard("{Home}{ArrowDown}");
    expect(drawer.offsetHeight).toBe(200);
    expect(onSnapPointChange.mock.calls).toEqual([
        ["400px"],
        [1],
        ["400px"],
        [0.25],
    ]);
});

test.each([
    { side: "top", dir: "ltr", larger: "ArrowDown", upright: "vertical" },
    { side: "start", dir: "ltr", larger: "ArrowRight", upright: "horizontal" },
    { side: "start", dir: "rtl", larger: "ArrowLeft", upright: "horizontal" },
] as const)(
    "$larger makes a $side Drawer in $dir larger",
    async ({ side, dir, larger, upright }) => {
        mount(
            <div dir={dir}>
                <Drawer defaultOpen snapPoints={["100px", 0.5]}>
                    <DrawerContent
                        side={side}
                        handleLabel="Height"
                        aria-label="Map"
                    >
                        Words
                    </DrawerContent>
                </Drawer>
            </div>,
        );
        const drawer = await shown();
        const handle = page.getByRole("slider", { name: "Height" });
        await expect
            .element(handle)
            .toHaveAttribute("aria-orientation", upright);
        handleOf().focus();

        expect(takesAltArrows()).toBe(false);
        await userEvent.keyboard(`{${larger}}`);

        await expect.element(handle).toHaveAttribute("aria-valuetext", "50%");
        expect(
            upright === "vertical" ? drawer.offsetHeight : drawer.offsetWidth,
        ).toBe(upright === "vertical" ? 400 : 200);
    },
);

test("a drag goes between the snap points, and closes below the smallest", async () => {
    const onOpenChange = vi.fn();
    const onSnapPointChange = vi.fn();
    mount(
        <Drawer
            defaultOpen
            snapPoints={["200px", "400px", "700px"]}
            defaultSnapPoint="400px"
            onOpenChange={onOpenChange}
            onSnapPointChange={onSnapPointChange}
        >
            <DrawerContent aria-label="Map">Words</DrawerContent>
        </Drawer>,
    );
    const drawer = await shown();
    expect(drawer.offsetHeight).toBe(400);

    // It grows and shrinks with the finger.
    const [x, y] = middle(handleOf());
    touch(handleOf(), "touchstart", [[x, y]]);
    touch(handleOf(), "touchmove", [[x, y - 100]]);
    expect(drawer.style.height).toBe("500px");
    touch(handleOf(), "touchmove", [[x, y - 900]]);
    expect(drawer.style.height).toBe("700px");
    touch(handleOf(), "touchmove", [[x, y + 250]]);
    expect([drawer.style.height, drawer.style.translate]).toEqual([
        "200px",
        "0px 50px",
    ]);
    touch(handleOf(), "touchcancel");
    expect(drawer.style.height).toBe("400px");

    // Slowly, to the nearest; with a flick, to the next one that way.
    await drag(handleOf(), 0, -40);
    expect(onSnapPointChange).not.toHaveBeenCalled();
    await drag(handleOf(), 0, -220);
    expect(drawer.offsetHeight).toBe(700);
    await drag(handleOf(), 0, 60, true);
    expect(drawer.offsetHeight).toBe(400);
    await drag(handleOf(), 0, -60, true);
    expect(drawer.offsetHeight).toBe(700);
    await drag(handleOf(), 0, 490);
    expect(drawer.offsetHeight).toBe(200);
    // At the smallest, up is allowed and grows.
    await drag(handleOf(), 0, -60, true);
    expect(drawer.offsetHeight).toBe(400);
    await drag(handleOf(), 0, 190);
    expect(drawer.offsetHeight).toBe(200);
    expect(onOpenChange).not.toHaveBeenCalled();

    await drag(handleOf(), 0, 60, true);
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false);
});

test("a flick past the largest snap point stays there, and a slow drag far down closes", async () => {
    const onOpenChange = vi.fn();
    mount(
        <Drawer
            defaultOpen
            snapPoints={["200px", "400px"]}
            snapPoint="400px"
            onOpenChange={onOpenChange}
        >
            <DrawerContent aria-label="Map">Words</DrawerContent>
        </Drawer>,
    );
    const drawer = await shown();

    // It cannot grow past its largest.
    await drag(handleOf(), 0, -100, true);
    expect(drawer.offsetHeight).toBe(400);
    // Down and then up again, past where it began.
    const [x, y] = middle(handleOf());
    touch(handleOf(), "touchstart", [[x, y]]);
    touch(handleOf(), "touchmove", [[x, y + 40]]);
    await wait(10);
    touch(handleOf(), "touchmove", [[x, y - 100]]);
    touch(handleOf(), "touchend");
    expect(onOpenChange).not.toHaveBeenCalled();

    await drag(handleOf(), 0, 300);
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false);
});

test("showHandle leaves the handle out, and a removed Drawer stops listening", async () => {
    const { redraw } = mount(
        <Drawer defaultOpen>
            <DrawerContent showHandle={false} aria-label="Map">
                Words
            </DrawerContent>
        </Drawer>,
    );
    await shown();
    expect(handleOf()).toBeNull();
    redraw(null);
    expect(document.querySelector("dialog")).toBeNull();
});

test("a Drawer inside another moves that one back, and only the front one is dragged", async () => {
    const onOuter = vi.fn();
    const onInner = vi.fn();
    mount(
        <Drawer defaultOpen onOpenChange={onOuter}>
            <DrawerContent aria-label="Outer">
                <Drawer onOpenChange={onInner}>
                    <DialogTrigger>More</DialogTrigger>
                    <DrawerContent aria-label="Inner">
                        <div style={{ height: 100 }}>Words</div>
                    </DrawerContent>
                </Drawer>
            </DrawerContent>
        </Drawer>,
    );
    const outer = await shown();
    expect(getComputedStyle(outer).scale).toBe("none");
    await userEvent.click(page.getByRole("button", { name: "More" }));
    paint();
    const inner = document.querySelectorAll("dialog")[1] as HTMLDialogElement;
    await expect.poll(() => inner.open).toBe(true);
    paint();

    expect(getComputedStyle(outer).scale).toBe("0.95");
    expect(getComputedStyle(outer).translate).toBe("0px -16px");

    await drag(
        inner.querySelector("[data-slot=drawer-handle]") as Element,
        0,
        120,
    );

    expect(onInner).toHaveBeenLastCalledWith(false);
    expect(onOuter).not.toHaveBeenCalled();
    await expect.poll(() => getComputedStyle(outer).scale).toBe("none");
});

test("a Drawer that is not modal leaves the page usable", async () => {
    mount(
        <Drawer defaultOpen modal={false}>
            <DrawerContent aria-label="Player">Words</DrawerContent>
        </Drawer>,
    );
    const drawer = await shown();

    expect(drawer.matches(":modal")).toBe(false);
    expect(document.documentElement.style.overflow).toBe("");
});

test.each([
    ["DrawerContent", <DrawerContent key="c" aria-label="Menu" />],
    ["DrawerHeader", <DrawerHeader key="h" />],
    ["DrawerBody", <DrawerBody key="b" />],
    ["DrawerFooter", <DrawerFooter key="f" />],
])("%s needs its Drawer", (name, part) => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(() => mount(part)).toThrow(`${name} must be inside a Drawer.`);
    spy.mockRestore();
});

test.each([
    { side: "start", dir: "ltr", handle: "right" },
    { side: "end", dir: "ltr", handle: "left" },
    { side: "left", dir: "ltr", handle: "right" },
    { side: "right", dir: "ltr", handle: "left" },
    { side: "start", dir: "rtl", handle: "left" },
    { side: "end", dir: "rtl", handle: "right" },
    { side: "left", dir: "rtl", handle: "right" },
    { side: "right", dir: "rtl", handle: "left" },
] as const)(
    "a $side Drawer in $dir has its handle at the $handle, and the same room on every side",
    ({ side, dir, handle }) => {
        mount(
            <div dir={dir}>
                <Drawer defaultOpen>
                    <DrawerContent side={side}>
                        <DialogTitle>Filters</DialogTitle>
                        <DrawerBody>
                            <p data-testid="text">Price</p>
                        </DrawerBody>
                    </DrawerContent>
                </Drawer>
            </div>,
        );
        paint();
        const outer = dialogOf().getBoundingClientRect();
        const grip = handleOf().getBoundingClientRect();
        expect(Math.round(Math.abs(grip[handle] - outer[handle]))).toBe(1);
        for (const element of [
            page.getByRole("heading").element(),
            page.getByTestId("text").element(),
        ]) {
            const inner = element.getBoundingClientRect();
            expect(Math.round(inner.left - outer.left)).toBe(17);
            expect(Math.round(outer.right - inner.right)).toBe(17);
        }
    },
);

test("a drag does not close an alert", async () => {
    mount(
        <Drawer defaultOpen>
            <DrawerContent role="alertdialog" aria-label="Delete">
                <DialogClose />
            </DrawerContent>
        </Drawer>,
    );
    paint();
    await drag(handleOf(), 0, 250);
    await wait(50);

    expect(dialogOf().open).toBe(true);
    expect(dialogOf().style.translate).toBe("");
});

test("an empty list of snap points is as none", () => {
    mount(
        <Drawer defaultOpen snapPoints={[]}>
            <DrawerContent aria-label="Goal">Goal</DrawerContent>
        </Drawer>,
    );
    const layer = document.querySelector("[data-slot=drawer-content]") as HTMLElement;
    expect(layer.style.height).toBe("");
    expect(layer.querySelector("[role=slider]")).toBeNull();
});

test("it goes to the first snap point when a new list has not the one it is at", async () => {
    const onSnapPointChange = vi.fn();
    const tree = (snapPoints: readonly (number | string)[]) => (
        <Drawer
            defaultOpen
            snapPoints={snapPoints}
            onSnapPointChange={onSnapPointChange}
        >
            <DrawerContent aria-label="Map">Words</DrawerContent>
        </Drawer>
    );
    const { redraw } = mount(tree([0.5, 1]));
    const drawer = await shown();
    expect(drawer.offsetHeight).toBe(400);

    redraw(tree(["200px", "300px"]));
    expect(drawer.offsetHeight).toBe(200);
    expect(handleOf().getAttribute("aria-valuenow")).toBe("1");
    expect(handleOf().getAttribute("aria-valuetext")).toBe("200px");
    expect(onSnapPointChange).not.toHaveBeenCalled();
    handleOf().focus();
    await userEvent.keyboard("{ArrowUp}");
    expect(drawer.offsetHeight).toBe(300);
    expect(onSnapPointChange).toHaveBeenCalledExactlyOnceWith("300px");
});

test("the panel and the body are tab stops while they have more than they show", async () => {
    const tree = (height: number, inBody: boolean) => (
        <Drawer defaultOpen>
            <DrawerContent aria-label="Goal">
                {!inBody && <div style={{ height, flexShrink: 0 }}>Text</div>}
                <DrawerBody>
                    {inBody && <div style={{ height }}>Text</div>}
                </DrawerBody>
            </DrawerContent>
        </Drawer>
    );
    const part = (name: string) =>
        document.querySelector(`[data-slot=drawer-${name}]`) as HTMLElement;
    const { redraw } = mount(tree(2000, true));
    paint();
    await expect.poll(() => part("body").tabIndex).toBe(0);
    expect(part("panel").tabIndex).toBe(-1);

    redraw(tree(2000, false));
    await expect.poll(() => part("panel").tabIndex).toBe(0);
    await expect.poll(() => part("body").tabIndex).toBe(-1);

    redraw(tree(40, true));
    await expect.poll(() => part("panel").tabIndex).toBe(-1);
    await expect.poll(() => part("body").tabIndex).toBe(-1);
});
