import { createRef, useState, type ReactNode } from "react";
import { act } from "react";
import { expect, onTestFinished, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { DialogTitle } from "../../../dialog/react/dialog-parts.js";
import { Drawer, DrawerContent } from "../../../drawer/react/drawer.js";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import { touch } from "../../../../tests/swipe.js";
import {
    Sortable,
    SortableGroup,
    SortableHandle,
    SortableItem,
    useSortableValues,
    type SortablePropsType,
} from "../sortable.js";
import { takesAltArrows } from "../../../../tests/takes-alt-arrows.js";

/** Draws the items of the values. */
const items = (values: readonly string[]) =>
    values.map((value) => (
        <SortableItem key={value} value={value} style={{ height: 40 }}>
            {value}
        </SortableItem>
    ));

/** The values of the items of a list, as the page shows them. */
const shown = (host: Element, list = ""): string[] =>
    [
        ...host.querySelectorAll<HTMLElement>(
            `[data-sortable-list="${list}"] > [data-sortable-item]`,
        ),
    ].map((item) => item.dataset["sortableItem"] as string);

/** Gives the item of a value. */
const itemOf = (host: Element, value: string): HTMLElement =>
    host.querySelector(`[data-sortable-item="${value}"]`) as HTMLElement;

/** Presses a key, and lets React and the microtasks finish. */
const press = async (keys: string): Promise<void> => {
    await act(async () => {
        await userEvent.keyboard(keys);
    });
};

/** Sends a pointer event of the primary pointer. */
function point(
    target: EventTarget,
    type: string,
    x: number,
    y: number,
    pointerType = "mouse",
): void {
    act(() => {
        target.dispatchEvent(
            new PointerEvent(type, {
                bubbles: true,
                clientX: x,
                clientY: y,
                button: 0,
                buttons: 1,
                isPrimary: true,
                pointerId: 1,
                pointerType,
            }),
        );
    });
}

/** The middle of an element. */
const middle = (element: Element): [number, number] => {
    const box = element.getBoundingClientRect();

    return [box.x + box.width / 2, box.y + box.height / 2];
};

/** A point just past the middle of an element, `down` pixels from it. */
const past = (element: Element, down: number): [number, number] => {
    const [x, y] = middle(element);

    return [x, y + down];
};

/** Drags an item onto a point. */
function drag(item: Element, [x, y]: [number, number]): void {
    const [fromX, fromY] = middle(item);
    point(item, "pointerdown", fromX, fromY);
    point(window, "pointermove", x, y);
    point(window, "pointerup", x, y);
}

test("the keys lift, move, drop and put back", async () => {
    const changed = vi.fn();
    const { host } = mount(
        <Sortable
            label="Steps"
            defaultValues={["a", "b", "c"]}
            onValuesChange={changed}
        >
            {items}
        </Sortable>,
    );
    await stylePage();
    const status = () => host.querySelector("[role=status]")?.textContent;

    itemOf(host, "a").focus();
    await press("{ArrowDown}");
    expect(shown(host)).toEqual(["a", "b", "c"]);

    await press(" ");
    expect(status()).toBe("Lifted, 1 of 3");
    await press("{ArrowDown}");
    expect(shown(host)).toEqual(["b", "a", "c"]);
    expect(status()).toBe("Moved to 2 of 3");
    expect(document.activeElement).toBe(itemOf(host, "a"));
    await press("{End}");
    expect(shown(host)).toEqual(["b", "c", "a"]);
    await press("{Enter}");
    expect(status()).toBe("Dropped at 3 of 3");
    expect(changed).toHaveBeenLastCalledWith(["b", "c", "a"]);

    await press("{Enter}{Home}");
    expect(shown(host)).toEqual(["a", "b", "c"]);
    await press("{Escape}");
    expect(shown(host)).toEqual(["b", "c", "a"]);
    expect(status()).toBe("Move canceled");

    await press(" ");
    await act(async () => {
        itemOf(host, "b").focus();
    });
    expect(itemOf(host, "a").dataset["state"]).toBeUndefined();
});

test("the arrows follow a row, mirrored right to left", async () => {
    const { host } = mount(
        <div dir="rtl">
            <Sortable
                label="Tags"
                orientation="horizontal"
                defaultValues={["a", "b"]}
            >
                {items}
            </Sortable>
        </div>,
    );
    await stylePage();

    itemOf(host, "a").focus();
    await press(" ");
    expect(takesAltArrows()).toBe(false);
    await press("{ArrowLeft}");
    expect(shown(host)).toEqual(["b", "a"]);
});

test("a grid moves a row at a time", async () => {
    const { host } = mount(
        <Sortable
            label="Pictures"
            orientation="grid"
            defaultValues={["a", "b", "c", "d"]}
            style={{ width: 200, ["--sortable-column" as string]: "90px" }}
        >
            {items}
        </Sortable>,
    );
    await stylePage();

    itemOf(host, "a").focus();
    await press(" {ArrowDown}");
    expect(shown(host)).toEqual(["b", "c", "a", "d"]);
});

test("a drag in a grid takes the place of the item under it", async () => {
    const { host } = mount(
        <Sortable
            label="Pictures"
            orientation="grid"
            defaultValues={["a", "b", "c", "d"]}
            style={{ width: 200, ["--sortable-column" as string]: "90px" }}
        >
            {items}
        </Sortable>,
    );
    await stylePage();

    drag(itemOf(host, "a"), middle(itemOf(host, "d")));
    expect(shown(host)).toEqual(["b", "c", "d", "a"]);
});

test("a drag moves an item, and a controlled list follows the app", async () => {
    function Controlled() {
        const [values, setValues] = useState<readonly string[]>([
            "a",
            "b",
            "c",
        ]);

        return (
            <Sortable label="Steps" values={values} onValuesChange={setValues}>
                {items(values)}
            </Sortable>
        );
    }
    const { host } = mount(<Controlled />);
    await stylePage();

    drag(itemOf(host, "a"), past(itemOf(host, "c"), 5));
    expect(shown(host)).toEqual(["b", "c", "a"]);
    // The items slide to their places first.
    for (const animation of document.getAnimations()) animation.finish();
    drag(itemOf(host, "a"), past(itemOf(host, "b"), -5));
    expect(shown(host)).toEqual(["a", "b", "c"]);
});

test("Escape ends a drag without a move, and a press stays a click", async () => {
    const changed = vi.fn();
    const { host } = mount(
        <Sortable
            label="Steps"
            defaultValues={["a", "b"]}
            onValuesChange={changed}
        >
            {items}
        </Sortable>,
    );
    await stylePage();
    const [x, y] = middle(itemOf(host, "a"));

    point(itemOf(host, "a"), "pointerdown", x, y);
    point(window, "pointermove", x, y + 60);
    expect(host.querySelector("[data-slot=sortable-slot]")).not.toBeNull();
    await press("{Escape}");
    expect(host.querySelector("[data-slot=sortable-slot]")).toBeNull();

    point(itemOf(host, "a"), "pointerdown", x, y);
    point(window, "pointerup", x, y);
    expect(changed).not.toHaveBeenCalled();
});

test("only the handle drags an item that has one, and a fixed item stays", async () => {
    const { host } = mount(
        <Sortable label="Steps" defaultValues={["a", "b", "c"]}>
            {(values) =>
                values.map((value) => (
                    <SortableItem
                        key={value}
                        value={value}
                        disabled={value === "c"}
                        style={{ height: 40 }}
                    >
                        <SortableHandle label={`Move ${value}`} />
                        <span>{value}</span>
                    </SortableItem>
                ))
            }
        </Sortable>,
    );
    await stylePage();
    const handleOf = (value: string) =>
        itemOf(host, value).querySelector("button") as HTMLElement;

    expect(itemOf(host, "a").hasAttribute("tabindex")).toBe(false);
    expect(handleOf("c").getAttribute("aria-disabled")).toBe("true");
    drag(
        itemOf(host, "a").querySelector("span") as Element,
        middle(itemOf(host, "b")),
    );
    expect(shown(host)).toEqual(["a", "b", "c"]);

    drag(handleOf("a"), middle(itemOf(host, "c")));
    expect(shown(host)).toEqual(["b", "a", "c"]);

    handleOf("b").focus();
    await press("{Enter}{ArrowDown}{Enter}");
    expect(shown(host)).toEqual(["a", "b", "c"]);
    expect(document.activeElement).toBe(handleOf("b"));

    // A screen reader presses it with a click alone.
    act(() => {
        handleOf("a").click();
    });
    expect(itemOf(host, "a").dataset["state"]).toBe("lifted");
});

test("items move between the lists of a group, an empty one too", async () => {
    const changed = vi.fn();
    const { host } = mount(
        <SortableGroup
            defaultValues={{ todo: ["a", "b"], done: [] }}
            onValuesChange={changed}
            style={{ display: "flex", gap: 10 }}
        >
            {["todo", "done"].map((list) => (
                <Sortable
                    key={list}
                    list={list}
                    label={list}
                    style={{ width: 100, minHeight: 100 }}
                >
                    {items}
                </Sortable>
            ))}
        </SortableGroup>,
    );
    await stylePage();

    drag(
        itemOf(host, "a"),
        middle(host.querySelector('[data-sortable-list="done"]') as Element),
    );
    expect(shown(host, "done")).toEqual(["a"]);
    expect(changed).toHaveBeenLastCalledWith({ todo: ["b"], done: ["a"] });

    await act(async () => {
        itemOf(host, "a").focus();
    });
    await press(" {ArrowLeft}");
    expect(shown(host, "todo")).toEqual(["a", "b"]);
    expect(document.activeElement).toBe(itemOf(host, "a"));
    expect(host.querySelector("[role=status]")?.textContent).toBe("Moved to 1 of 2 in todo");
});

test("a finger holds an item before it drags it", async () => {
    const { host } = mount(
        <Sortable label="Steps" defaultValues={["a", "b"]}>
            {items}
        </Sortable>,
    );
    await stylePage();
    const slot = () => host.querySelector("[data-slot=sortable-slot]");
    const [x, y] = middle(itemOf(host, "a"));

    // A swipe scrolls the page.
    point(itemOf(host, "a"), "pointerdown", x, y, "touch");
    point(window, "pointermove", x, y + 40, "touch");
    await new Promise((done) => setTimeout(done, 250));
    expect(slot()).toBeNull();

    point(itemOf(host, "a"), "pointerdown", x, y, "touch");
    await act(() => new Promise((done) => setTimeout(done, 250)));
    expect(slot()).not.toBeNull();
    point(window, "pointermove", x, y + 50, "touch");
    point(window, "pointerup", x, y + 50, "touch");
    expect(shown(host)).toEqual(["b", "a"]);
});

test("a Part outside its root says so", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});

    expect(() => mount(<SortableItem value="a" />)).toThrow("SortableItem must be inside a Sortable.");
});

test("the others stay where they are when a drag starts", async () => {
    const { host } = mount(
        <Sortable label="Sections" defaultValues={["a", "b", "c"]}>
            {items}
        </Sortable>,
    );
    await stylePage();
    const others = ["a", "c"].map((value) => itemOf(host, value));
    const tops = others.map((item) => item.getBoundingClientRect().top);
    const [x, y] = middle(itemOf(host, "b"));
    point(itemOf(host, "b"), "pointerdown", x, y);
    point(window, "pointermove", x, y + 6);
    expect(others.map((item) => item.getAnimations().length)).toEqual([0, 0]);
    expect(others.map((item) => item.getBoundingClientRect().top)).toEqual(
        tops,
    );
    point(window, "pointerup", x, y + 6);
});

test("a drag the browser takes away does not swallow the next click", async () => {
    const { host } = mount(
        <Sortable label="Sections" defaultValues={["a", "b"]}>
            {items}
        </Sortable>,
    );
    await stylePage();
    // The end of the drag of another test stops clicks until the next task.
    await new Promise((done) => setTimeout(done));
    const pressed = vi.fn();
    host.addEventListener("click", pressed);
    const item = itemOf(host, "a");
    const [x, y] = middle(item);
    point(item, "pointerdown", x, y);
    point(window, "pointermove", x, y + 30);
    point(window, "pointercancel", x, y + 30);

    point(window, "pointerup", x, y);
    host.click();

    expect(pressed).toHaveBeenCalledTimes(1);
});

/** Makes the reader ask for reduced motion until the end of the test. */
function reduceMotion(): void {
    const real = window.matchMedia.bind(window);
    const spy = vi
        .spyOn(window, "matchMedia")
        .mockImplementation((query) =>
            query.includes("reduced-motion")
                ? ({ matches: true } as MediaQueryList)
                : real(query),
        );
    onTestFinished(() => {
        spy.mockRestore();
    });
}

/** Gives what the live region says. */
const said = (host: Element): string | null | undefined =>
    host.querySelector("[role=status]")?.textContent;

/** Gives the slot of the running drag. */
const slotOf = (host: Element): HTMLElement | null =>
    host.querySelector<HTMLElement>("[data-slot=sortable-slot]");

/** Waits until the frames that are asked for now have been drawn. */
const frame = (): Promise<unknown> =>
    new Promise((done) => requestAnimationFrame(done));

/** Draws the lists of a group. */
const lists = (
    names: readonly string[],
    props: Partial<SortablePropsType> = {},
) =>
    names.map((list) => (
        <Sortable key={list} list={list} label={list} {...props}>
            {items}
        </Sortable>
    ));

test("the arrows do not move an item that was disabled after the lift", async () => {
    const changed = vi.fn();
    /** A list whose whole, or first item, is disabled. */
    const view = (disabled: boolean, fixed: boolean) => (
        <Sortable
            label="Steps"
            disabled={disabled}
            values={["a", "b"]}
            onValuesChange={changed}
        >
            <SortableItem value="a" disabled={fixed} tabIndex={0}>
                a
            </SortableItem>
            <SortableItem value="b">b</SortableItem>
        </Sortable>
    );
    const { host, redraw } = mount(view(false, false));
    itemOf(host, "a").focus();
    await press(" ");

    redraw(view(false, true));
    await press("{ArrowDown}");
    redraw(view(true, false));
    await press("{ArrowDown}");

    expect(changed).not.toHaveBeenCalled();
});

test("a list disabled after the press starts no drag and loses nothing", async () => {
    const changed = vi.fn();
    /** A list that is disabled or not. */
    const view = (disabled: boolean) => (
        <Sortable
            label="Steps"
            disabled={disabled}
            values={["a", "b"]}
            onValuesChange={changed}
        >
            {items}
        </Sortable>
    );
    const { host, redraw } = mount(view(false));
    await stylePage();
    const [x, y] = middle(itemOf(host, "a"));
    point(itemOf(host, "a"), "pointerdown", x, y);
    redraw(view(true));
    point(window, "pointermove", x, y + 60);
    point(window, "pointerup", x, y + 60);

    expect(slotOf(host)).toBeNull();
    expect(changed).not.toHaveBeenCalled();
});

test("an item the app takes away after the press starts no drag", async () => {
    const changed = vi.fn();
    const failed = vi.fn();
    window.addEventListener("error", failed);
    /** The list with these items. */
    const view = (values: readonly string[]) => (
        <Sortable label="Steps" values={values} onValuesChange={changed}>
            {(all) =>
                all.map((value) => (
                    <SortableItem key={value} value={value}>
                        {value}
                    </SortableItem>
                ))
            }
        </Sortable>
    );
    const { host, redraw } = mount(view(["a", "b"]));
    await stylePage();
    const [x, y] = middle(itemOf(host, "a"));
    point(itemOf(host, "a"), "pointerdown", x, y);
    redraw(view(["b"]));
    point(window, "pointermove", x, y + 60);
    point(window, "pointerup", x, y + 60);
    window.removeEventListener("error", failed);

    expect(failed).not.toHaveBeenCalled();
    expect(changed).not.toHaveBeenCalled();
});

test("keys that are not for the item change nothing", async () => {
    const changed = vi.fn();
    const { host } = mount(
        <Sortable
            label="Steps"
            defaultValues={["a", "b"]}
            onValuesChange={changed}
        >
            {(values) =>
                values.map((value) => (
                    <SortableItem key={value} value={value}>
                        {value}
                        <input aria-label={`Note ${value}`} />
                    </SortableItem>
                ))
            }
        </Sortable>,
    );
    const item = itemOf(host, "a");

    // A space typed in a field of the item is for the field.
    (item.querySelector("input") as HTMLInputElement).focus();
    await press(" ");
    expect(item.dataset["state"]).toBeUndefined();

    // Leaving an item that is not lifted says nothing.
    await act(async () => {
        item.focus();
        itemOf(host, "b").focus();
    });
    expect(said(host)).toBe("");

    await act(async () => {
        item.focus();
    });
    await press(" ");
    // A held key does not drop it again, and other keys and ends do nothing.
    act(() => {
        item.dispatchEvent(
            new KeyboardEvent("keydown", {
                key: " ",
                repeat: true,
                bubbles: true,
            }),
        );
    });
    await press("x{ArrowUp}{Home}");
    expect(item.dataset["state"]).toBe("lifted");
    expect(said(host)).toBe("Lifted, 1 of 2");

    // Focus on a control of the same item keeps it lifted.
    await act(async () => {
        (item.querySelector("input") as HTMLInputElement).focus();
    });
    expect(item.dataset["state"]).toBe("lifted");
    expect(changed).not.toHaveBeenCalled();
});

test("the handle of a disabled item lifts nothing", () => {
    const { host } = mount(
        <Sortable label="Steps">
            <SortableItem value="a" disabled>
                <SortableHandle />a
            </SortableItem>
        </Sortable>,
    );

    act(() => {
        (host.querySelector("button") as HTMLElement).click();
    });

    expect(itemOf(host, "a").dataset["state"]).toBeUndefined();
});

test("a disabled item an app can focus is not lifted by the keys", async () => {
    const { host } = mount(
        <Sortable label="Steps">
            <SortableItem value="a" disabled tabIndex={0}>
                a
            </SortableItem>
        </Sortable>,
    );

    itemOf(host, "a").focus();
    await press(" ");

    expect(itemOf(host, "a").dataset["state"]).toBeUndefined();
});

test("past the last row of a grid is the next list", async () => {
    const { host } = mount(
        <SortableGroup defaultValues={{ todo: ["a", "b"], done: [] }}>
            {lists(["todo", "done"], { orientation: "grid" })}
        </SortableGroup>,
    );
    await stylePage();

    await act(async () => {
        itemOf(host, "b").focus();
    });
    await press(" {ArrowDown}");
    expect(shown(host, "todo")).toEqual(["a"]);
    expect(shown(host, "done")).toEqual(["b"]);
});

test("a list the group has no values for is empty", () => {
    /** Says how many values a list has. */
    function Count() {
        return <output>{useSortableValues("done").length}</output>;
    }
    const { host } = mount(
        <SortableGroup>
            <Count />
            {lists(["done"])}
        </SortableGroup>,
    );

    expect(host.querySelector("output")?.textContent).toBe("0");
    expect(shown(host, "done")).toEqual([]);
});

test("a handle outside an item says so", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});

    expect(() =>
        mount(
            <Sortable label="Steps">
                <SortableHandle />
            </Sortable>,
        ),
    ).toThrow("SortableHandle must be inside a SortableItem.");
});

test("an item the app takes out as it moves leaves nothing behind", async () => {
    /** A list that drops whatever is moved to its end. */
    function Trash() {
        const [values, setValues] = useState<readonly string[]>([
            "a",
            "b",
            "c",
        ]);

        return (
            <Sortable
                label="Steps"
                values={values}
                onValuesChange={(next) => {
                    setValues(next.slice(0, -1));
                }}
            >
                {items(values)}
            </Sortable>
        );
    }
    const { host } = mount(<Trash />);
    await stylePage();

    await act(async () => {
        itemOf(host, "a").focus();
    });
    await press(" {End}");
    expect(shown(host)).toEqual(["b", "c"]);

    await act(async () => {
        itemOf(host, "b").focus();
    });
    drag(itemOf(host, "b"), past(itemOf(host, "c"), 5));
    expect(shown(host)).toEqual(["c"]);
    expect(host.querySelector("[data-slot=sortable-lift]")).toBeNull();
});

test("a dragged item keeps the focus it had, also on its handle", async () => {
    const { host } = mount(
        <>
            <Sortable label="Plain" defaultValues={["a", "b"]}>
                {items}
            </Sortable>
            <Sortable label="Handles" defaultValues={["c", "d"]}>
                {(values) =>
                    values.map((value) => (
                        <SortableItem key={value} value={value}>
                            <SortableHandle />
                            {value}
                        </SortableItem>
                    ))
                }
            </Sortable>
        </>,
    );
    await stylePage();
    const handle = () =>
        itemOf(host, "c").querySelector("button") as HTMLElement;

    itemOf(host, "a").focus();
    drag(itemOf(host, "a"), past(itemOf(host, "b"), 5));
    expect(document.activeElement).toBe(itemOf(host, "a"));

    handle().focus();
    drag(handle(), past(itemOf(host, "d"), 5));
    expect(document.activeElement).toBe(handle());
});

test("with reduced motion a drag moves at once, with no slides", async () => {
    reduceMotion();
    const { host } = mount(
        <Sortable label="Steps" defaultValues={["a", "b", "c"]}>
            {items}
        </Sortable>,
    );
    await stylePage();
    const [x, y] = middle(itemOf(host, "a"));
    const to = past(itemOf(host, "c"), 5);

    point(itemOf(host, "a"), "pointerdown", x, y);
    point(window, "pointermove", x, y + 6);
    point(window, "pointermove", ...to);
    expect(document.getAnimations()).toEqual([]);
    point(window, "pointerup", ...to);

    expect(shown(host)).toEqual(["b", "c", "a"]);
    expect(host.querySelector("[data-slot=sortable-lift]")).toBeNull();
});

test("a finger that drags does not scroll the page", async () => {
    const { host } = mount(
        <Sortable label="Steps" defaultValues={["a", "b"]}>
            {items}
        </Sortable>,
    );
    await stylePage();
    const list = host.querySelector("ul") as HTMLElement;
    const item = itemOf(host, "a");
    const [x, y] = middle(item);

    expect(touch(list, "touchmove", [[0, 0]])).toBe(true);
    point(item, "pointerdown", x, y);
    point(window, "pointermove", x, y + 6);
    expect(touch(list, "touchmove", [[0, 0]])).toBe(false);
    point(window, "pointerup", x, y + 6);
});

test("only the pointer that pressed drags, past a small shake", async () => {
    const { host } = mount(
        <Sortable label="Steps" defaultValues={["a", "b"]}>
            {items}
        </Sortable>,
    );
    await stylePage();
    const item = itemOf(host, "a");
    const [x, y] = middle(item);
    /** Sends an event of a second pointer. */
    const other = (type: string): void => {
        act(() => {
            window.dispatchEvent(
                new PointerEvent(type, { pointerId: 2, clientY: y + 90 }),
            );
        });
    };

    point(item, "pointerdown", x, y);
    for (const type of ["pointermove", "pointerup", "pointercancel"]) {
        other(type);
    }
    // A shake is not a drag, and neither is a scroll or a key before one.
    point(window, "pointermove", x, y + 2);
    window.dispatchEvent(new Event("scroll"));
    await press("{Escape}");
    expect(slotOf(host)).toBeNull();

    point(window, "pointermove", x, y + 6);
    await press("x");
    other("pointerup");
    expect(slotOf(host)).not.toBeNull();
    const menu = new MouseEvent("contextmenu", {
        bubbles: true,
        cancelable: true,
    });
    item.dispatchEvent(menu);
    expect(menu.defaultPrevented).toBe(true);

    // The button was let go outside the page.
    act(() => {
        window.dispatchEvent(
            new PointerEvent("pointermove", { pointerId: 1, buttons: 0 }),
        );
    });
    expect(slotOf(host)).toBeNull();
    expect(shown(host)).toEqual(["a", "b"]);
});

test("a finger may shake a little while it holds", async () => {
    const { host } = mount(
        <Sortable label="Steps" defaultValues={["a", "b"]}>
            {items}
        </Sortable>,
    );
    await stylePage();
    const [x, y] = middle(itemOf(host, "a"));

    point(itemOf(host, "a"), "pointerdown", x, y, "touch");
    point(window, "pointermove", x, y + 4, "touch");

    await vi.waitFor(() => {
        expect(slotOf(host)).not.toBeNull();
    });
    point(window, "pointerup", x, y + 4, "touch");
});

test("the click that ends a drag reaches nothing", async () => {
    const { host } = mount(
        <Sortable label="Steps" defaultValues={["a", "b"]}>
            {items}
        </Sortable>,
    );
    await stylePage();
    const pressed = vi.fn();
    host.addEventListener("click", pressed);
    const [x, y] = middle(itemOf(host, "a"));

    point(itemOf(host, "a"), "pointerdown", x, y);
    point(window, "pointermove", x, y + 6);
    point(window, "pointerup", x, y + 6);
    host.click();

    expect(pressed).not.toHaveBeenCalled();
});

test("outside every list the slot keeps its last place", async () => {
    const { host } = mount(
        <Sortable label="Steps" defaultValues={["a", "b", "c"]}>
            {items}
        </Sortable>,
    );
    await stylePage();
    const [x, y] = middle(itemOf(host, "a"));
    const to = past(itemOf(host, "c"), 5);

    point(itemOf(host, "a"), "pointerdown", x, y);
    point(window, "pointermove", ...to);
    point(window, "pointermove", x + 2000, y + 2000);
    point(window, "pointerup", x + 2000, y + 2000);

    expect(shown(host)).toEqual(["b", "c", "a"]);
});

test("the box around a list takes a drop for it", async () => {
    const { host } = mount(
        <SortableGroup
            defaultValues={{ todo: ["a"], done: [] }}
            style={{ display: "flex", gap: 10 }}
        >
            {lists(["todo"], { style: { width: 100 } })}
            <div data-sortable-zone="" style={{ width: 100, height: 300 }}>
                {lists(["done"])}
            </div>
        </SortableGroup>,
    );
    await stylePage();
    const zone = host.querySelector("[data-sortable-zone]") as HTMLElement;

    drag(itemOf(host, "a"), past(zone, 100));

    expect(shown(host, "done")).toEqual(["a"]);
});

test.each([
    ["ltr", 1],
    ["rtl", -1],
] as const)(
    "in a row %s an item moves once past the middle of a neighbor",
    async (dir, sign) => {
        const { host } = mount(
            <div dir={dir} style={{ width: 400 }}>
                <Sortable
                    label="Tags"
                    orientation="horizontal"
                    defaultValues={["a", "b", "c"]}
                >
                    {(values) =>
                        values.map((value) => (
                            <SortableItem
                                key={value}
                                value={value}
                                style={{ width: 80, height: 40 }}
                            >
                                {value}
                            </SortableItem>
                        ))
                    }
                </Sortable>
            </div>,
        );
        await stylePage();
        /** A point `by` pixels further on than the middle of an element. */
        const beside = (element: Element, by: number): [number, number] => {
            const [x, y] = middle(element);

            return [x + sign * by, y];
        };
        /** Where the slot stands among the items. */
        const place = (): string | undefined => slotOf(host)?.style.order;
        /** Lets the slides finish, so the items are where they will be. */
        const finish = (): void => {
            for (const animation of document.getAnimations()) {
                animation.finish();
            }
        };
        const item = itemOf(host, "a");
        const [x, y] = middle(item);
        const second = itemOf(host, "b").getBoundingClientRect();
        const home: [number, number] = [x, y];

        point(item, "pointerdown", x, y);
        point(window, "pointermove", ...beside(item, 6));
        expect(slotOf(host)?.style.width).toBe("80px");
        // Short of the middle of the next one, nothing moves.
        point(
            window,
            "pointermove",
            second.x + second.width / 2 - sign * 10,
            second.y + 20,
        );
        expect(place()).toBe("0");
        point(
            window,
            "pointermove",
            second.x + second.width / 2 + sign * 10,
            second.y + 20,
        );
        expect(place()).toBe("1");
        finish();
        // Back: short of the middle of the one before, then past it.
        point(window, "pointermove", home[0] + sign * 10, home[1]);
        expect(place()).toBe("1");
        point(window, "pointermove", home[0] - sign * 10, home[1]);
        expect(place()).toBe("0");
        // Under the row no item is hit.
        point(window, "pointermove", x, y + 25);
        expect(place()).toBe("0");
        point(window, "pointerup", x, y + 25);
    },
);

test("a list in a label drags, and the copy has no ids", async () => {
    const { host } = mount(
        <label>
            <Sortable label="Steps" defaultValues={["a", "b"]}>
                {(values) =>
                    values.map((value) => (
                        <SortableItem
                            key={value}
                            id={value}
                            value={value}
                            // With no tab stop of its own, the label is the control.
                            tabIndex={undefined}
                            style={{ height: 40 }}
                        >
                            <span id={`name-${value}`}>{value}</span>
                        </SortableItem>
                    ))
                }
            </Sortable>
        </label>,
    );
    await stylePage();
    const [x, y] = middle(itemOf(host, "a"));

    point(itemOf(host, "a"), "pointerdown", x, y);
    point(window, "pointermove", x, y + 6);
    const lift = host.querySelector("[data-slot=sortable-lift]") as HTMLElement;
    expect(lift.id).toBe("");
    expect(lift.querySelector("[id]")).toBeNull();
    point(window, "pointerup", x, y + 6);
});

test("a press of another button leaves nothing to end", () => {
    const { host } = mount(
        <Sortable label="Steps" defaultValues={["a", "b"]}>
            {items}
        </Sortable>,
    );

    act(() => {
        itemOf(host, "a").dispatchEvent(
            new PointerEvent("pointerdown", {
                bubbles: true,
                button: 2,
                isPrimary: true,
            }),
        );
    });

    expect(slotOf(host)).toBeNull();
    // The list leaves the page at the end of the test, and ends it.
});

test.each(["ltr", "rtl"] as const)(
    "a box that scrolls goes on while the item is near its edge, %s",
    async (dir) => {
        const sign = dir === "rtl" ? -1 : 1;
        const { host } = mount(
            <div
                dir={dir}
                data-box=""
                style={{ width: 200, height: 120, overflow: "auto" }}
            >
                <Sortable
                    label="Steps"
                    style={{ width: 500 }}
                    defaultValues={["a", "b", "c", "d", "e", "f", "g", "h"]}
                >
                    {items}
                </Sortable>
            </div>,
        );
        await stylePage();
        const box = host.querySelector("[data-box]") as HTMLElement;
        const rect = box.getBoundingClientRect();
        const centre: [number, number] = [rect.x + 100, rect.y + 60];
        const item = itemOf(host, "a");

        point(item, "pointerdown", ...centre);
        // In the middle of the box nothing scrolls.
        point(window, "pointermove", centre[0] + 6, centre[1]);
        await frame();
        await frame();
        expect(box.scrollTop).toBe(0);
        // Past the far edges, down and on in the reading direction.
        const far = dir === "rtl" ? rect.left + 2 : rect.right - 2;
        point(window, "pointermove", far, rect.bottom - 2);
        await expect.poll(() => box.scrollTop).toBeGreaterThan(30);
        await expect.poll(() => box.scrollLeft * sign).toBeGreaterThan(30);
        // And back.
        const near = dir === "rtl" ? rect.right - 2 : rect.left + 2;
        point(window, "pointermove", near, rect.top + 2);
        await expect.poll(() => box.scrollTop).toBe(0);
        // It may stop a pixel short of the far end.
        await expect
            .poll(() => Math.abs(box.scrollLeft))
            .toBeLessThanOrEqual(1);
        point(window, "pointerup", near, rect.top + 2);
    },
);

test("the window scrolls on while the item is near its edge", async () => {
    const values = Array.from({ length: 60 }, (_, at) => `item ${String(at)}`);
    const { host } = mount(
        <Sortable label="Steps" defaultValues={values}>
            {items}
        </Sortable>,
    );
    await stylePage();
    onTestFinished(() => {
        scrollTo(0, 0);
    });
    const [x, y] = middle(itemOf(host, "item 1"));

    point(itemOf(host, "item 1"), "pointerdown", x, y);
    point(window, "pointermove", x, innerHeight - 2);
    await expect.poll(() => scrollY).toBeGreaterThan(30);
    point(window, "pointerup", x, innerHeight - 2);
});

test("the ref of a list and of a group is its element", () => {
    const list = createRef<HTMLUListElement>();
    const group = createRef<HTMLDivElement>();
    const { host } = mount(
        <>
            <Sortable ref={list} label="Steps" />
            <SortableGroup ref={group} />
        </>,
    );

    expect(list.current).toBe(host.querySelector("ul"));
    expect(group.current).toBe(
        host.querySelector("[data-slot=sortable-group]"),
    );
});

test("a press of the pointer on a handle lifts nothing", async () => {
    const { host } = mount(
        <Sortable label="Steps">
            <SortableItem value="a">
                <SortableHandle />a
            </SortableItem>
        </Sortable>,
    );

    await userEvent.click(host.querySelector("button") as HTMLElement);

    expect(itemOf(host, "a").dataset["state"]).toBeUndefined();
});

test.each([{ focusableWhenDisabled: false }, { focusableWhenDisabled: true }])(
    "a disabled handle neither drags nor lifts its item: %o",
    async (props) => {
        const { host } = mount(
            <Sortable label="Steps" defaultValues={["a", "b"]}>
                {(values) =>
                    values.map((value) => (
                        <SortableItem key={value} value={value}>
                            <SortableHandle disabled {...props} />
                            {value}
                        </SortableItem>
                    ))
                }
            </Sortable>,
        );
        await stylePage();
        const item = itemOf(host, "a");
        const handle = item.querySelector("button") as HTMLElement;

        const [x, y] = middle(handle);
        point(handle.firstElementChild as Element, "pointerdown", x, y);
        point(window, "pointermove", x, y + 60);
        expect(slotOf(host)).toBeNull();
        point(window, "pointerup", x, y + 60);

        act(() => {
            handle.focus();
            handle.click();
        });
        await press(" ");
        expect(item.dataset["state"]).toBeUndefined();
        expect(shown(host)).toEqual(["a", "b"]);
    },
);

test("the arrow down over a short last row of a grid goes to its end first", async () => {
    const { host } = mount(
        <SortableGroup
            defaultValues={{ todo: ["a", "b", "c", "d", "e"], done: [] }}
        >
            {lists(["todo", "done"], {
                orientation: "grid",
                style: {
                    width: 200,
                    ["--sortable-column" as string]: "90px",
                },
            })}
        </SortableGroup>,
    );
    await stylePage();

    await act(async () => {
        itemOf(host, "d").focus();
    });
    await press(" {ArrowDown}");
    expect(shown(host, "todo")).toEqual(["a", "b", "c", "e", "d"]);

    await press("{ArrowDown}");
    expect(shown(host, "todo")).toEqual(["a", "b", "c", "e"]);
    expect(shown(host, "done")).toEqual(["d"]);
});

test("the ref of the app is not called again by a new render", () => {
    const one = vi.fn();
    const group = vi.fn();
    /** A list alone and a group, with a name that changes. */
    const view = (title: string) => (
        <>
            <Sortable label="Steps" ref={one} title={title} />
            <SortableGroup ref={group} title={title} />
        </>
    );
    const { redraw } = mount(view("First"));
    redraw(view("Second"));

    expect(one).toHaveBeenCalledOnce();
    expect(group).toHaveBeenCalledOnce();
});

test.each(["a drop", "Escape"])(
    "a drag that ends with %s keeps the radio button of the item chosen, and sends each field once",
    async (end) => {
        const { host } = mount(
            <form>
                <Sortable label="Addresses" defaultValues={["a", "b", "c"]}>
                    {(values) =>
                        values.map((value) => (
                            <SortableItem
                                key={value}
                                value={value}
                                style={{ height: 40 }}
                            >
                                {value}
                                <input
                                    type="radio"
                                    name="main"
                                    value={value}
                                    defaultChecked={value === "b"}
                                />
                                <input
                                    type="hidden"
                                    name="order"
                                    value={value}
                                />
                            </SortableItem>
                        ))
                    }
                </Sortable>
            </form>,
        );
        await stylePage();
        const sent = (name: string) =>
            new FormData(host.querySelector("form") as HTMLFormElement).getAll(
                name,
            );
        const [x, y] = middle(itemOf(host, "b"));
        const [toX, toY] = past(itemOf(host, "c"), 5);

        point(itemOf(host, "b"), "pointerdown", x, y);
        point(window, "pointermove", toX, toY);
        expect(host.querySelector("[data-slot=sortable-lift]")).not.toBeNull();
        expect(sent("main")).toEqual(["b"]);
        expect(sent("order")).toEqual(["a", "b", "c"]);
        if (end === "Escape") await press("{Escape}");
        else point(window, "pointerup", toX, toY);

        expect(shown(host)).toEqual(
            end === "Escape" ? ["a", "b", "c"] : ["a", "c", "b"],
        );
        expect(sent("main")).toEqual(["b"]);
    },
);

/** Draws a list, or a group of lists, that an app holds and can change. */
function live(first: Readonly<Record<string, readonly string[]>>) {
    const changed = vi.fn();
    let now = first;
    /** The lists with these values. */
    const view = (disabled: string | undefined) => (
        <SortableGroup
            values={now}
            onValuesChange={(next) => {
                changed(next);
                write(next);
            }}
            style={{ display: "flex", gap: 10 }}
        >
            {Object.keys(now).map((list) => (
                <Sortable
                    key={list}
                    list={list}
                    label={list}
                    disabled={list === disabled}
                    style={{ width: 100, minHeight: 200 }}
                >
                    {items}
                </Sortable>
            ))}
        </SortableGroup>
    );
    const { host, redraw } = mount(view(undefined));
    /** Writes other values, as the app does. */
    const write = (next: typeof first, disabled?: string): void => {
        now = next;
        redraw(view(disabled));
    };

    return { host, changed, write };
}

/** Fails the test when the code of an event throws. */
function catchErrors(): () => void {
    const failed = vi.fn();
    window.addEventListener("error", failed);
    onTestFinished(() => {
        window.removeEventListener("error", failed);
    });

    return () => {
        expect(failed).not.toHaveBeenCalled();
    };
}

test("a list alone keeps what the app adds during a drag", async () => {
    const changed = vi.fn();
    /** The list with these items. */
    const view = (values: readonly string[]) => (
        <Sortable label="Steps" values={values} onValuesChange={changed}>
            {items}
        </Sortable>
    );
    const { host, redraw } = mount(view(["a", "b", "c"]));
    await stylePage();
    const to = past(itemOf(host, "b"), 5);

    point(itemOf(host, "a"), "pointerdown", ...middle(itemOf(host, "a")));
    point(window, "pointermove", ...to);
    redraw(view(["a", "b", "c", "new"]));
    point(window, "pointerup", ...to);

    expect(changed.mock.calls).toEqual([[["b", "a", "c", "new"]]]);
});

test("a drag goes on among the items the app adds and removes", async () => {
    const noError = catchErrors();
    const { host, changed, write } = live({ todo: ["a", "b", "c"], done: [] });
    await stylePage();
    const [x, y] = middle(itemOf(host, "a"));
    const to = past(itemOf(host, "b"), 5);

    point(itemOf(host, "a"), "pointerdown", x, y);
    point(window, "pointermove", ...to);
    write({ todo: ["a", "b"], done: ["new"] });
    for (const by of [1, 2, 3]) point(window, "pointermove", x, to[1] + by);
    point(window, "pointerup", x, to[1] + 3);

    noError();
    expect(changed.mock.calls).toEqual([[{ todo: ["b", "a"], done: ["new"] }]]);
    expect(itemOf(host, "b").style.order).toBe("");
});

test("an item the app adds under a pointer that is still moves the slot", async () => {
    const { host, changed, write } = live({ todo: ["a", "b", "c"] });
    await stylePage();
    const [x, y] = middle(itemOf(host, "b"));

    point(itemOf(host, "b"), "pointerdown", x, y);
    point(window, "pointermove", x, y + 6);
    write({ todo: ["new", "a", "b", "c"] });
    await act(async () => {
        await frame();
        await frame();
    });
    // Under the pointer is now the place after the new one.
    expect(slotOf(host)?.style.order).toBe("1");
    point(window, "pointerup", x, y + 6);

    expect(changed.mock.calls).toEqual([[{ todo: ["new", "b", "a", "c"] }]]);
});

test.each([
    ["goes away", { todo: ["b", "c"], done: [] }, undefined],
    ["goes to another list", { todo: ["b", "c"], done: ["a"] }, undefined],
    [
        "is in a list that is disabled",
        { todo: ["a", "b", "c"], done: [] },
        "todo",
    ],
] as const)(
    "a drag ends with no move when its item %s",
    async (_name, next, disabled) => {
        const noError = catchErrors();
        reduceMotion();
        const { host, changed, write } = live({
            todo: ["a", "b", "c"],
            done: [],
        });
        await stylePage();
        const [x, y] = middle(itemOf(host, "a"));

        point(itemOf(host, "a"), "pointerdown", x, y);
        point(window, "pointermove", x, y + 60);
        write(next, disabled);
        point(window, "pointermove", x, y + 70);

        expect(slotOf(host)).toBeNull();
        expect(host.querySelector("[data-slot=sortable-lift]")).toBeNull();
        expect(host.querySelector("[data-dragging]")).toBeNull();
        point(window, "pointerup", x, y + 70);
        noError();
        expect(changed).not.toHaveBeenCalled();
        expect(itemOf(host, "b").style.order).toBe("");
    },
);

test.each([
    ["goes away", { todo: ["a", "b"] }, undefined],
    ["is disabled", { todo: ["a", "b"], done: ["c", "d"] }, "done"],
] as const)(
    "an item over a list that %s goes back to its own",
    async (_name, next, disabled) => {
        const noError = catchErrors();
        const { host, changed, write } = live({
            todo: ["a", "b"],
            done: ["c", "d"],
        });
        await stylePage();
        const to = past(itemOf(host, "c"), -5);

        point(itemOf(host, "a"), "pointerdown", ...middle(itemOf(host, "a")));
        point(window, "pointermove", ...to);
        expect(slotOf(host)?.parentElement?.ariaLabel).toBe("done");
        write(next, disabled);
        point(window, "pointerup", ...to);

        noError();
        expect(changed).not.toHaveBeenCalled();
        expect(shown(host, "todo")).toEqual(["a", "b"]);
        for (const item of host.querySelectorAll<HTMLElement>("li")) {
            expect(item.style.order).toBe("");
        }
    },
);

test("Escape of the keys moves only the lifted item back", async () => {
    const { host, changed, write } = live({ todo: ["a", "b", "c"], done: [] });
    await stylePage();

    await act(async () => {
        itemOf(host, "b").focus();
    });
    await press(" {ArrowRight}");
    expect(shown(host, "done")).toEqual(["b"]);
    write({ todo: ["a", "c", "new"], done: ["b", "other"] });
    await press("{Escape}");

    expect(changed).toHaveBeenLastCalledWith({
        todo: ["a", "b", "c", "new"],
        done: ["other"],
    });
    expect(said(host)).toBe("Move canceled");
});

test("Escape leaves the item where it is when its first list is gone", async () => {
    const { host, changed, write } = live({ todo: ["a"], done: [] });
    await stylePage();

    await act(async () => {
        itemOf(host, "a").focus();
    });
    await press(" {ArrowRight}");
    write({ done: ["a"] });
    changed.mockClear();
    await press("{Escape}");

    expect(changed).not.toHaveBeenCalled();
    expect(itemOf(host, "a").dataset["state"]).toBeUndefined();
});

test("Escape right after the lift changes nothing", async () => {
    const { host, changed } = live({ todo: ["a", "b"] });

    await act(async () => {
        itemOf(host, "a").focus();
    });
    await press(" {Escape}");

    expect(changed).not.toHaveBeenCalled();
    expect(said(host)).toBe("Move canceled");
});

test("the status says how a drag ends, also one that moves nothing", async () => {
    const { host, changed } = live({ todo: ["a", "b"] });
    await stylePage();
    const [x, y] = middle(itemOf(host, "a"));

    point(itemOf(host, "a"), "pointerdown", x, y);
    point(window, "pointermove", x, y + 6);
    expect(said(host)).toBe("Lifted, 1 of 2 in todo");
    await press("{Escape}");
    expect(said(host)).toBe("Move canceled");

    point(itemOf(host, "a"), "pointerdown", x, y);
    point(window, "pointermove", x, y + 6);
    point(window, "pointerup", x, y + 6);
    expect(said(host)).toBe("Dropped at 1 of 2 in todo");

    // One that is pressed alone was never lifted.
    point(itemOf(host, "b"), "pointerdown", ...middle(itemOf(host, "b")));
    point(window, "pointerup", ...middle(itemOf(host, "b")));
    expect(said(host)).toBe("Dropped at 1 of 2 in todo");
    expect(changed).not.toHaveBeenCalled();
});

test("in a disabled fieldset neither the keys nor the pointer move an item", async () => {
    const changed = vi.fn();
    const { host } = mount(
        <fieldset disabled>
            <Sortable
                label="Steps"
                defaultValues={["a", "b"]}
                onValuesChange={changed}
            >
                {items}
            </Sortable>
        </fieldset>,
    );
    await stylePage();

    await act(async () => {
        itemOf(host, "a").focus();
    });
    await press(" {ArrowDown}");
    drag(itemOf(host, "a"), past(itemOf(host, "b"), 5));

    expect(changed).not.toHaveBeenCalled();
    expect(said(host)).toBe("");
});

test("a fieldset that is disabled during a drag ends it with no move", async () => {
    reduceMotion();
    const changed = vi.fn();
    const view = (disabled: boolean) => (
        <fieldset disabled={disabled}>
            <Sortable
                label="Steps"
                defaultValues={["a", "b"]}
                onValuesChange={changed}
            >
                {items}
            </Sortable>
        </fieldset>
    );
    const { host, redraw } = mount(view(false));
    await stylePage();
    const to = past(itemOf(host, "b"), 5);

    point(itemOf(host, "a"), "pointerdown", ...middle(itemOf(host, "a")));
    point(window, "pointermove", ...to);
    redraw(view(true));
    point(window, "pointerup", ...to);

    expect(slotOf(host)).toBeNull();
    expect(changed).not.toHaveBeenCalled();
    expect(said(host)).toBe("Move canceled");
});

test("Escape moves nothing back once the fieldset is disabled", async () => {
    const changed = vi.fn();
    const view = (disabled: boolean) => (
        <fieldset disabled={disabled}>
            <Sortable
                label="Steps"
                defaultValues={["a", "b"]}
                onValuesChange={changed}
            >
                {items}
            </Sortable>
        </fieldset>
    );
    const { host, redraw } = mount(view(false));
    await stylePage();

    await act(async () => {
        itemOf(host, "a").focus();
    });
    await press(" {ArrowDown}");
    redraw(view(true));
    await press("{Escape}");

    expect(changed.mock.calls).toEqual([[["b", "a"]]]);
});

test("a list that its own change disables still says where the item went", async () => {
    /** A list that is off while the app saves its order. */
    function Saved() {
        const [order, setOrder] = useState<readonly string[]>(["a", "b"]);
        const [isSaving, setIsSaving] = useState(false);

        return (
            <Sortable
                label="Steps"
                values={order}
                disabled={isSaving}
                onValuesChange={(next) => {
                    setOrder(next);
                    setIsSaving(true);
                }}
            >
                {items(order)}
            </Sortable>
        );
    }
    const { host, redraw } = mount(<Saved key="pointer" />);
    await stylePage();

    drag(itemOf(host, "a"), past(itemOf(host, "b"), 5));
    expect(shown(host)).toEqual(["b", "a"]);
    expect(said(host)).toBe("Dropped at 2 of 2");

    redraw(<Saved key="keys" />);
    await act(async () => {
        itemOf(host, "a").focus();
    });
    await press(" {ArrowDown}");
    expect(shown(host)).toEqual(["b", "a"]);
    expect(said(host)).toBe("Moved to 2 of 2");
    expect(itemOf(host, "a").dataset["state"]).toBeUndefined();
});

test("a lifted item that goes away is not lifted when it comes back", async () => {
    const { host, write } = live({ todo: ["a", "b"] });

    await act(async () => {
        itemOf(host, "a").focus();
    });
    await press(" ");
    expect(itemOf(host, "a").dataset["state"]).toBe("lifted");
    write({ todo: ["b"] });
    write({ todo: ["a", "b"] });

    expect(itemOf(host, "a").dataset["state"]).toBeUndefined();
});

test.each(["a drop", "Escape"])(
    "an item keeps its own styles after a drag that ends with %s",
    async (end) => {
        const { host } = mount(
            <Sortable label="Steps" defaultValues={["a", "b"]}>
                {(values) =>
                    values.map((value) => (
                        <SortableItem
                            key={value}
                            value={value}
                            style={{
                                display: "flex",
                                height: 40,
                                opacity: 0.5,
                            }}
                        >
                            {value}
                        </SortableItem>
                    ))
                }
            </Sortable>,
        );
        await stylePage();
        const to = past(itemOf(host, "b"), 5);

        point(itemOf(host, "a"), "pointerdown", ...middle(itemOf(host, "a")));
        point(window, "pointermove", ...to);
        expect(itemOf(host, "a").style.display).toBe("none");
        if (end === "Escape") await press("{Escape}");
        else point(window, "pointerup", ...to);
        // The copy glides to the place of the item, which is unseen meanwhile.
        expect(getComputedStyle(itemOf(host, "a")).opacity).toBe("0");
        await vi.waitFor(() => {
            expect(host.querySelector("[data-slot=sortable-lift]")).toBeNull();
        });

        expect(itemOf(host, "a").style.display).toBe("flex");
        expect(getComputedStyle(itemOf(host, "a")).opacity).toBe("0.5");
    },
);

/** Draws an item with a list with handles in it, before what is given. */
const nested = (value: string, after?: ReactNode) => (
    <SortableItem key={value} value={value}>
        {value}
        <Sortable
            label={`Steps of ${value}`}
            defaultValues={[`${value}1`, `${value}2`]}
        >
            {(steps) =>
                steps.map((step) => (
                    <SortableItem key={step} value={step}>
                        <SortableHandle label={`Move ${step}`} />
                    </SortableItem>
                ))
            }
        </Sortable>
        {after}
    </SortableItem>
);

/** Gives the values of the list that holds an item, without the copy of a drag. */
const around = (host: Element, value: string): (string | undefined)[] =>
    [...(itemOf(host, value).parentElement?.children ?? [])]
        .map((item) => (item as HTMLElement).dataset["sortableItem"])
        .filter((item) => item !== undefined);

test("an item moves by itself when only a list in it has handles", async () => {
    const { host } = mount(
        <Sortable label="Parts" defaultValues={["a", "b"]}>
            {(values) => values.map((value) => nested(value))}
        </Sortable>,
    );
    await stylePage();

    // The handle of the list inside lifts the item of that list only.
    (host.querySelector('[aria-label="Move a1"]') as HTMLButtonElement).focus();
    await press(" ");
    expect(itemOf(host, "a1").dataset["state"]).toBe("lifted");
    expect(itemOf(host, "a").dataset["state"]).toBeUndefined();
    await press("{ArrowDown}{Enter}");
    expect(around(host, "a1")).toEqual(["a2", "a1"]);
    expect(around(host, "a")).toEqual(["a", "b"]);

    await act(async () => {
        itemOf(host, "a").focus();
    });
    await press(" {ArrowDown}{Enter}");
    expect(around(host, "a")).toEqual(["b", "a"]);
    expect(document.activeElement).toBe(itemOf(host, "a"));

    for (const animation of document.getAnimations()) animation.finish();
    const item = itemOf(host, "a");
    const box = item.getBoundingClientRect();
    const to = itemOf(host, "b").getBoundingClientRect();
    point(item, "pointerdown", box.x + 20, box.y + 5);
    point(window, "pointermove", box.x + 20, to.y + 2);
    point(window, "pointerup", box.x + 20, to.y + 2);
    expect(around(host, "a")).toEqual(["a", "b"]);
});

test("a handle after a list with handles drags its own item", async () => {
    const { host } = mount(
        <Sortable label="Parts" defaultValues={["a", "b"]}>
            {(values) =>
                values.map((value) =>
                    nested(value, <SortableHandle label={`Move ${value}`} />),
                )
            }
        </Sortable>,
    );
    await stylePage();
    const handle = host.querySelector('[aria-label="Move a"]') as HTMLElement;

    handle.focus();
    drag(handle, [
        middle(handle)[0],
        itemOf(host, "b").getBoundingClientRect().bottom,
    ]);
    expect(around(host, "a")).toEqual(["b", "a"]);
    expect(document.activeElement).toBe(handle);
});

test("a Sortable or a group in an item of a group is one of its own", async () => {
    const { host } = mount(
        <SortableGroup defaultValues={{ todo: ["card"] }}>
            <Sortable list="todo" label="To do">
                <SortableItem value="card">
                    <Sortable label="Checklist" defaultValues={["a", "b"]}>
                        {items}
                    </Sortable>
                    <SortableGroup defaultValues={{ left: ["c"], right: [] }}>
                        {lists(["left", "right"])}
                    </SortableGroup>
                </SortableItem>
            </Sortable>
        </SortableGroup>,
    );
    await stylePage();

    await act(async () => {
        itemOf(host, "a").focus();
    });
    await press(" {ArrowDown}{Enter}");
    expect(around(host, "a")).toEqual(["b", "a"]);

    await act(async () => {
        itemOf(host, "c").focus();
    });
    await press(" {ArrowRight}{Enter}");
    expect(shown(host, "right")).toEqual(["c"]);
    expect(around(host, "card")).toEqual(["card"]);
});

test("only an item that the whole of can be dragged has the mark of its cursor", () => {
    const { host } = mount(
        <Sortable label="Lists">
            <SortableItem value="outer">
                <Sortable label="Steps">
                    <SortableItem value="inner">
                        <SortableHandle />
                    </SortableItem>
                </Sortable>
            </SortableItem>
            <SortableItem value="fixed" disabled />
        </Sortable>,
    );

    expect(
        [...host.querySelectorAll("[data-sortable-grab]")].map((item) =>
            item.getAttribute("data-sortable-item"),
        ),
    ).toEqual(["outer"]);
});

test("in a disabled list of a group no item or handle says it can be moved", () => {
    /** A group with one list, whose items have a handle or not. */
    const view = (disabled: boolean) => (
        <SortableGroup defaultValues={{ todo: ["a", "b"] }}>
            <Sortable list="todo" label="To do" disabled={disabled}>
                <SortableItem value="a">a</SortableItem>
                <SortableItem value="b">
                    <SortableHandle />b
                    <Sortable label="Steps" defaultValues={["c"]}>
                        {items}
                    </Sortable>
                </SortableItem>
            </Sortable>
        </SortableGroup>
    );
    const { host, redraw } = mount(view(true));
    const handle = host.querySelector("button");

    expect(itemOf(host, "a").hasAttribute("tabindex")).toBe(false);
    expect(itemOf(host, "a").hasAttribute("aria-describedby")).toBe(false);
    expect(itemOf(host, "a").hasAttribute("data-sortable-grab")).toBe(false);
    expect(handle?.getAttribute("aria-disabled")).toBe("true");
    // A Sortable inside an item is a list of its own.
    expect(itemOf(host, "c").tabIndex).toBe(0);

    redraw(view(false));
    expect(itemOf(host, "a").tabIndex).toBe(0);
    expect(handle?.hasAttribute("aria-disabled")).toBe(false);
});

test.each([
    ["down", "vertical", "ltr"],
    ["on in a row", "horizontal", "ltr"],
    ["on in a row, right to left", "horizontal", "rtl"],
] as const)(
    "an item held at the edge of a list that scrolls by itself moves %s with it",
    async (_name, orientation, dir) => {
        const { host } = mount(
            <div dir={dir}>
                <Sortable
                    label="Steps"
                    orientation={orientation}
                    defaultValues={["a", "b", "c", "d", "e", "f", "g", "h"]}
                    style={{
                        width: 200,
                        height: 120,
                        overflow: "auto",
                        flexWrap: "nowrap",
                    }}
                >
                    {(values) =>
                        values.map((value) => (
                            <SortableItem
                                key={value}
                                value={value}
                                style={{ width: 80, height: 40, flexShrink: 0 }}
                            >
                                {value}
                            </SortableItem>
                        ))
                    }
                </Sortable>
            </div>,
        );
        await stylePage();
        const list = host.querySelector("ul") as HTMLElement;
        const box = list.getBoundingClientRect();
        const [x, y] = middle(itemOf(host, "a"));
        const end = dir === "rtl" ? box.left + 10 : box.right - 10;
        const to: [number, number] =
            orientation === "vertical" ? [x, box.bottom - 5] : [end, y];

        point(itemOf(host, "a"), "pointerdown", x, y);
        point(window, "pointermove", ...to);
        // The pointer stays where it is, and the list goes on under it.
        await expect
            .poll(() => slotOf(host)?.style.order, { timeout: 5000 })
            .toBe("7");
        point(window, "pointerup", ...to);

        expect(shown(host)).toEqual(["b", "c", "d", "e", "f", "g", "h", "a"]);
    },
);

test("the hidden end of a list in a box that scrolls takes nothing from the list under it", async () => {
    const { host } = mount(
        <SortableGroup
            defaultValues={{
                one: ["a", "b", "c", "d", "e", "f"],
                two: ["x", "y", "z"],
            }}
        >
            {["one", "two"].map((list) => (
                <div key={list} style={{ height: 130, overflow: "auto" }}>
                    {lists([list])}
                </div>
            ))}
        </SortableGroup>,
    );
    await stylePage();
    const to = past(itemOf(host, "y"), 5);

    drag(itemOf(host, "x"), to);

    expect(shown(host, "one")).toEqual(["a", "b", "c", "d", "e", "f"]);
    expect(shown(host, "two")).toEqual(["y", "x", "z"]);
});

test.each(["documentElement", "body"] as const)(
    "a drag does not scroll a page that is locked by its %s",
    async (name) => {
        const { host } = mount(
            <div style={{ height: 4000 }}>
                <Sortable label="Steps" defaultValues={["a", "b"]}>
                    {items}
                </Sortable>
            </div>,
        );
        await stylePage();
        // As a Dialog around the list does.
        document[name].style.overflow = "hidden";
        onTestFinished(() => {
            document[name].style.overflow = "";
            scrollTo(0, 0);
        });
        const [x, y] = middle(itemOf(host, "a"));

        point(itemOf(host, "a"), "pointerdown", x, y);
        point(window, "pointermove", x, innerHeight - 2);
        for (let count = 0; count < 5; count += 1) await frame();
        expect(scrollY).toBe(0);
        point(window, "pointerup", x, innerHeight - 2);
    },
);

test.each(["item", "handle"])(
    "a drag of an item by its %s in a Drawer leaves the Drawer where it is",
    async (by) => {
        const onOpenChange = vi.fn();
        mount(
            <Drawer defaultOpen onOpenChange={onOpenChange}>
                <DrawerContent>
                    <DialogTitle>Order</DialogTitle>
                    <Sortable label="Steps" defaultValues={["a", "b", "c"]}>
                        {(values) =>
                            values.map((value) => (
                                <SortableItem
                                    key={value}
                                    value={value}
                                    style={{ height: 70 }}
                                >
                                    {by === "handle" && <SortableHandle />}
                                    {value}
                                </SortableItem>
                            ))
                        }
                    </Sortable>
                </DrawerContent>
            </Drawer>,
        );
        await stylePage();
        const drawer = document.querySelector("dialog") as HTMLDialogElement;
        await Promise.allSettled(
            drawer.getAnimations().map((motion) => motion.finished),
        );
        const item = itemOf(drawer, "a");
        const grab = by === "handle" ? item.querySelector("button")! : item;
        const to = past(itemOf(drawer, "c"), 5);

        point(grab, "pointerdown", ...middle(grab));
        point(grab, "pointermove", ...to);
        expect(drawer.style.translate).toBe("");
        point(grab, "pointerup", ...to);

        expect(onOpenChange).not.toHaveBeenCalled();
        expect(shown(drawer)).toEqual(["b", "c", "a"]);
    },
);

test("a handle with words is named by them, unless it has a label", () => {
    const { host } = mount(
        <Sortable label="Tasks" values={["a"]} onValuesChange={() => undefined}>
            <SortableItem value="a">
                <SortableHandle>Drag</SortableHandle>
                <SortableHandle label="Drag Tea">Drag</SortableHandle>
                <SortableHandle>
                    <svg aria-hidden="true" />
                </SortableHandle>
            </SortableItem>
        </Sortable>,
    );

    expect(
        [...host.querySelectorAll("button")].map((button) =>
            button.getAttribute("aria-label"),
        ),
    ).toEqual([null, "Drag Tea", "Move"]);
});
