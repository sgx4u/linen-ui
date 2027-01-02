import { afterEach, expect, test, vi } from "vitest";
import { bindAreaSelection } from "../area-selection.js";

afterEach(() => {
    document.body.replaceChildren();
});

/** Four items of 40 by 40 in a row, 10 apart, with room under them. */
function area(
    options: {
        dir?: string;
        picked?: string[];
        html?: string;
        around?: boolean;
    } = {},
) {
    const items = ["a", "b", "c", "d"]
        .map(
            (id, at) =>
                `<div data-area-item="${id}" style="position:absolute;left:${String(at * 50)}px;top:0;width:40px;height:40px"><span>${id}</span></div>`,
        )
        .join("");
    document.body.innerHTML = `<div id="around"><div id="region" tabindex="0" dir="${options.dir ?? "ltr"}" style="position:fixed;left:0;top:0;width:200px;height:100px;overflow:auto">${options.html ?? items}</div></div>`;
    const region = document.querySelector("#region") as HTMLElement;
    if (options.around === true)
        (document.querySelector("#around") as HTMLElement).dataset.areaItem = "z";
    const capture = vi.fn();
    region.setPointerCapture = capture;
    let picked: readonly string[] = options.picked ?? [];
    const onPick = vi.fn((ids: readonly string[]) => {
        picked = ids;
    });
    const onCurrent = vi.fn();
    const stop = bindAreaSelection({
        region,
        picked: () => picked,
        onPick,
        onCurrent,
    });
    /** The span inside the item with the id, where a press lands. */
    const item = (id: string) =>
        region.querySelector(`[data-area-item="${id}"] span`) as HTMLElement;
    /** Sends a bubbling click to the target. */
    const click = (target: Element, shiftKey = false) =>
        target.dispatchEvent(
            new MouseEvent("click", { bubbles: true, shiftKey }),
        );
    /** Sends a mouse pointer event, button held unless `init` says not. */
    const point = (
        type: string,
        x: number,
        y: number,
        init: PointerEventInit = {},
        target: Element = region,
    ) =>
        target.dispatchEvent(
            new PointerEvent(type, {
                bubbles: true,
                clientX: x,
                clientY: y,
                buttons: 1,
                pointerType: "mouse",
                ...init,
            }),
        );
    /** Sends a keydown and returns it, to read whether it was prevented. */
    const press = (
        key: string,
        init: KeyboardEventInit = {},
        target: Element = region,
    ) => {
        const event = new KeyboardEvent("keydown", {
            key,
            bubbles: true,
            cancelable: true,
            ...init,
        });
        target.dispatchEvent(event);

        return event;
    };

    return {
        region,
        capture,
        stop,
        item,
        click,
        point,
        press,
        onCurrent,
        onPick,
        picked: () => picked,
    };
}

test("a press picks an item and a second one drops it, in page order", () => {
    const { click, item, picked, stop, region, onCurrent } = area({
        picked: ["gone"],
    });
    click(item("c"));
    click(item("a"));
    expect(picked()).toEqual(["gone", "a", "c"]);
    expect(onCurrent).toHaveBeenLastCalledWith("a");
    click(item("c"));
    expect(picked()).toEqual(["gone", "a"]);
    click(region);
    expect(picked()).toEqual(["gone", "a"]);

    stop();
    click(item("d"));
    expect(picked()).toEqual(["gone", "a"]);
});

test("Shift with a press picks the range from the last press, either way", () => {
    const { click, item, picked } = area();
    click(item("b"), true);
    expect(picked()).toEqual(["b"]);
    click(item("c"));
    click(item("a"), true);
    expect(picked()).toEqual(["a", "b", "c"]);
    click(item("d"), true);
    expect(picked()).toEqual(["c", "d"]);
});

test("a control in an item, and an item around the region, are not picked", () => {
    const { click, region, picked, point, press } = area({
        around: true,
        html: '<div data-area-item="a"><button>Open</button></div><input>',
    });
    const button = region.querySelector("button") as HTMLElement;
    click(button);
    click(region);
    expect(picked()).toEqual([]);

    point(
        "pointerdown",
        5,
        90,
        {},
        region.querySelector("input") as HTMLElement,
    );
    point("pointermove", 200, 0);
    expect(picked()).toEqual([]);
    expect(press("ArrowDown", {}, button).defaultPrevented).toBe(false);
});

test.each([
    ["an element with a role and a tabindex", '<b role="button" tabindex="0">'],
    ["editable text", "<b contenteditable>"],
    ["a player", "<video controls>"],
])("%s keeps its own press, in an item and beside it", (_, control) => {
    const { click, point, onPick, region } = area({
        html: `<div data-area-item="a" tabindex="-1"><span>a</span>${control}</div>${control}`,
    });
    const [inside, beside] = region.querySelectorAll("b, video");

    click(inside as Element);
    point("pointerdown", 100, 90, {}, beside);
    point("pointermove", 1, 1);
    expect(onPick).not.toHaveBeenCalled();

    click(region.querySelector("span") as Element);
    expect(onPick.mock.calls).toEqual([[["a"]]]);
});

test("a control in a component in an item keeps its own press", () => {
    const { onPick, region } = area({
        html: '<div data-area-item="a"><section>a</section></div>',
    });
    const root = region
        .querySelector("section")
        ?.attachShadow({ mode: "open" }) as ShadowRoot;
    root.innerHTML = "<button>Open</button><b>text</b>";
    /** Clicks what is inside the component. */
    const click = (name: string) =>
        root
            .querySelector(name)
            ?.dispatchEvent(
                new MouseEvent("click", { bubbles: true, composed: true }),
            );

    click("button");
    expect(onPick).not.toHaveBeenCalled();
    click("b");
    expect(onPick.mock.calls).toEqual([[["a"]]]);
});

test("a drag from empty space picks what the rectangle crosses", () => {
    const { point, picked } = area({ picked: ["d"] });
    point("pointermove", 60, 30);
    point("pointerdown", 5, 90);
    point("pointermove", 6, 89);
    expect(picked()).toEqual(["d"]);

    point("pointermove", 60, 30);
    expect(picked()).toEqual(["a", "b"]);
    point("pointermove", 20, 30);
    expect(picked()).toEqual(["a"]);
    point("pointerup", 20, 30);
    point("pointermove", 200, 0);
    expect(picked()).toEqual(["a"]);
});

test("Shift with a drag adds, and Escape puts back what was picked", () => {
    const { point, picked, press, region } = area({ picked: ["d"] });
    const outside = vi.fn();
    document.addEventListener("keydown", outside);
    press("Escape");
    expect(outside).toHaveBeenCalledOnce();

    point("pointerdown", 5, 90);
    point("pointermove", 20, 30, { shiftKey: true });
    expect(picked()).toEqual(["a", "d"]);
    press("Escape", {}, region);
    expect(picked()).toEqual(["d"]);
    expect(outside).toHaveBeenCalledOnce();
    document.removeEventListener("keydown", outside);
});

test("in a disabled fieldset nothing is picked, and a drag ends", () => {
    const { click, item, onPick, onCurrent, picked, point, press } = area();
    const fieldset = document.createElement("fieldset");
    fieldset.append(document.querySelector("#around") as HTMLElement);
    document.body.append(fieldset);
    point("pointerdown", 5, 90);
    point("pointermove", 20, 30);
    expect(picked()).toEqual(["a"]);
    onPick.mockClear();

    fieldset.disabled = true;
    point("pointermove", 60, 30);
    fieldset.disabled = false;
    point("pointermove", 110, 30);
    expect(onPick).not.toHaveBeenCalled();

    fieldset.disabled = true;
    click(item("b"));
    point("pointerdown", 5, 90);
    // Enabled again, a drag that started before would pick.
    fieldset.disabled = false;
    point("pointermove", 60, 30);
    fieldset.disabled = true;
    press("ArrowDown");
    press(" ");
    press("a", { ctrlKey: true });
    expect(onPick).not.toHaveBeenCalled();
    expect(onCurrent).not.toHaveBeenCalled();
});

test("a touch, another button and a press on an item start no drag", () => {
    const { point, picked, item } = area();
    point("pointerdown", 5, 90, { pointerType: "touch" });
    point("pointermove", 60, 30);
    point("pointerdown", 5, 90, { button: 2 });
    point("pointermove", 60, 30);
    point("pointerdown", 5, 20, {}, item("a"));
    point("pointermove", 60, 30);
    // Let go outside the region.
    point("pointerdown", 5, 90);
    point("pointermove", 60, 30, { buttons: 0 });
    point("pointermove", 60, 30);
    expect(picked()).toEqual([]);
});

test("a drag follows a scroll of the region", () => {
    const { point, picked, region } = area();
    region.insertAdjacentHTML(
        "beforeend",
        '<div style="position:absolute;top:400px;height:1px;width:1px"></div>',
    );
    point("pointerdown", 5, 90);
    region.dispatchEvent(new Event("scroll"));
    point("pointermove", 20, 60);
    expect(picked()).toEqual([]);

    region.scrollTop = 30;
    region.dispatchEvent(new Event("scroll"));
    expect(picked()).toEqual([]);
    region.scrollTop = 0;
    point("pointermove", 20, 30);
    expect(picked()).toEqual(["a"]);
});

test("the keys move the current item and press it", () => {
    const { press, picked, onCurrent } = area();
    const steps: [string, string][] = [
        ["ArrowDown", "a"],
        ["ArrowRight", "b"],
        ["End", "d"],
        ["ArrowDown", "d"],
        ["ArrowLeft", "c"],
        ["ArrowUp", "b"],
        ["Home", "a"],
        ["ArrowUp", "a"],
    ];
    for (const [key, id] of steps) {
        expect(press(key).defaultPrevented).toBe(true);
        expect(onCurrent, key).toHaveBeenLastCalledWith(id);
    }

    press(" ");
    press(" ", { repeat: true });
    expect(picked()).toEqual(["a"]);
    expect(press("Enter").defaultPrevented).toBe(true);
    expect(picked()).toEqual([]);
    press("Enter");
    press("Enter", { repeat: true });
    expect(picked()).toEqual(["a"]);
    expect(press("x").defaultPrevented).toBe(false);
});

test("Up and Down go to the nearest item of the next row, and stay at the last one", () => {
    // Three in a row, then two, of which the first is taller and wide.
    const places = {
        a: [0, 0, 40, 20],
        b: [50, 0, 40, 20],
        c: [100, 0, 40, 20],
        d: [0, 30, 90, 40],
        e: [100, 35, 40, 20],
        f: [0, 70, 40, 20],
    };
    const { press, onCurrent } = area({
        html: Object.entries(places)
            .map(
                ([id, [left, top, width, height]]) =>
                    `<div data-area-item="${id}" style="position:absolute;left:${String(left)}px;top:${String(top)}px;width:${String(width)}px;height:${String(height)}px"></div>`,
            )
            .join(""),
    });
    const steps: [string, string][] = [
        ["ArrowDown", "a"],
        ["ArrowUp", "a"],
        ["ArrowRight", "b"],
        ["ArrowDown", "d"],
        ["ArrowDown", "f"],
        ["ArrowDown", "f"],
        ["ArrowUp", "d"],
        ["ArrowRight", "e"],
        ["ArrowUp", "c"],
        ["ArrowDown", "e"],
        ["ArrowRight", "f"],
    ];
    for (const [key, id] of steps) {
        press(key);
        expect(onCurrent, key).toHaveBeenLastCalledWith(id);
    }
});

test("Space with no current item presses the first, and Control with A picks all", () => {
    const { press, picked } = area({ picked: ["gone"] });
    press(" ");
    expect(picked()).toEqual(["gone", "a"]);
    expect(press("ArrowDown", { ctrlKey: true }).defaultPrevented).toBe(false);
    press("a", { metaKey: true });
    expect(picked()).toEqual(["gone", "a", "b", "c", "d"]);
});

test("the arrows follow a right-to-left region, and an empty one has none", () => {
    const { press, onCurrent } = area({ dir: "rtl" });
    press("ArrowLeft");
    press("ArrowLeft");
    expect(onCurrent).toHaveBeenLastCalledWith("b");

    expect(area({ html: "" }).press("ArrowDown").defaultPrevented).toBe(false);
});

test("a drag reports only a change of what is picked", () => {
    const { point, onPick, picked, stop } = area();
    point("pointerdown", 5, 90);
    for (let x = 10; x <= 60; x += 1) point("pointermove", x, 20);

    expect(picked()).toEqual(["a", "b"]);
    expect(onPick.mock.calls).toEqual([[["a"]], [["a", "b"]]]);
    stop();
});

test("an arrow with Alt is left to the browser", () => {
    const { press, onCurrent, stop } = area();

    expect(press("ArrowLeft", { altKey: true }).defaultPrevented).toBe(false);
    expect(onCurrent).not.toHaveBeenCalled();
    stop();
});

test("a drag takes the pointer, and selects no text", () => {
    const { region, capture, point, stop } = area();
    /** Sends a cancelable event to the region: true when it was prevented. */
    const isPrevented = (type: string) =>
        !region.dispatchEvent(new Event(type, { cancelable: true }));
    expect(isPrevented("selectstart")).toBe(false);

    // The press goes on, or Firefox would not move a scrollbar under it.
    expect(point("pointerdown", 5, 90, { cancelable: true })).toBe(true);
    expect(isPrevented("selectstart")).toBe(true);
    expect(isPrevented("dragstart")).toBe(true);
    getSelection()?.selectAllChildren(region);

    expect(capture).not.toHaveBeenCalled();
    point("pointermove", 20, 60, { pointerId: 7 });
    expect(capture).toHaveBeenCalledWith(7);
    expect(getSelection()?.rangeCount).toBe(0);

    point("pointerup", 20, 60);
    expect(isPrevented("selectstart")).toBe(false);
    stop();
});

test("a drag starts from the content, and a scroll in it picks again", () => {
    const { region, point, picked, stop } = area();
    region.insertAdjacentHTML(
        "beforeend",
        '<div style="position:absolute;top:600px;left:600px;height:1px;width:1px"></div>',
    );
    region.scrollTo(100, 50);
    // Under the third item, 90 down in the content.
    point("pointerdown", 20, 40);
    point("pointermove", 25, 41);
    expect(picked()).toEqual([]);

    // The pointer stays and the items come under the rectangle.
    region.scrollTo(100, 0);
    region.dispatchEvent(new Event("scroll"));
    expect(picked()).toEqual([]);
    point("pointermove", 25, 20);
    expect(picked()).toEqual(["c"]);
    region.scrollTo(50, 0);
    region.dispatchEvent(new Event("scroll"));
    expect(picked()).toEqual(["b", "c"]);

    point("pointercancel", 25, 20);
    point("pointermove", 200, 0);
    expect(picked()).toEqual(["b", "c"]);
    stop();
});

test("Control with A picks all on a layout with other letters, and stop ends the keys", () => {
    const { press, picked, stop } = area();
    expect(press("q", { code: "KeyA", ctrlKey: true }).defaultPrevented).toBe(
        false,
    );
    press("ф", { code: "KeyA", ctrlKey: true });
    expect(picked()).toEqual(["a", "b", "c", "d"]);

    stop();
    press(" ");
    expect(picked()).toEqual(["a", "b", "c", "d"]);
});

test("a drag follows a scroll of a region inside a shadow root", async () => {
    const host = document.createElement("div");
    document.body.append(host);
    const root = host.attachShadow({ mode: "open" });
    root.innerHTML = `<div style="position:fixed;left:0;top:0;width:200px;height:100px;overflow:auto">
        <div data-area-item="a" style="height:40px;width:40px"></div>
        <div data-area-item="b" style="height:40px;width:40px;margin-top:100px"></div>
    </div>`;
    const region = root.firstElementChild as HTMLElement;
    region.setPointerCapture = vi.fn();
    const onPick = vi.fn();
    const stop = bindAreaSelection({
        region,
        picked: () => [],
        onPick,
        onCurrent: vi.fn(),
    });
    const point = (type: string, x: number, y: number): boolean =>
        region.dispatchEvent(
            new PointerEvent(type, {
                bubbles: true,
                clientX: x,
                clientY: y,
                buttons: 1,
                pointerType: "mouse",
            }),
        );

    point("pointerdown", 100, 10);
    point("pointermove", 20, 90);
    expect(onPick).toHaveBeenLastCalledWith(["a"]);

    region.scrollTop = 80;
    await vi.waitFor(() => {
        expect(onPick).toHaveBeenLastCalledWith(["a", "b"]);
    });

    // The page around the component scrolls, which its root does not hear.
    onPick.mockClear();
    document.dispatchEvent(new Event("scroll"));
    expect(onPick).toHaveBeenLastCalledWith(["a", "b"]);
    stop();
});

test("an item that is hidden is passed over, and stays when it was picked", () => {
    const { item, press, picked, onCurrent, stop } = area({ picked: ["b"] });
    (item("b").parentElement as HTMLElement).hidden = true;

    press("ArrowDown");
    press("ArrowDown");
    expect(onCurrent).toHaveBeenLastCalledWith("c");
    press("a", { ctrlKey: true });
    expect(picked()).toEqual(["b", "a", "c", "d"]);
    stop();
});

test("a drag whose release was not heard ends at the next move", () => {
    const { point, picked, stop } = area();
    point("pointerdown", 195, 90);
    point("pointermove", 145, 20);
    expect(picked()).toEqual(["d"]);
    point("pointermove", 5, 5, { buttons: 0 });
    point("pointermove", 5, 5);
    expect(picked()).toEqual(["d"]);
    stop();
});

test("a drag that picks as many items but others is reported", () => {
    const { point, picked, stop } = area({ picked: ["d"] });
    point("pointerdown", 5, 90);
    point("pointermove", 20, 30);
    expect(picked()).toEqual(["a"]);
    stop();
});

test("Space presses the current item, and the keys of the list are kept from the page", () => {
    const { press, picked, region, point, stop } = area();
    const scrolled = vi.spyOn(Element.prototype, "scrollIntoView");
    press("ArrowDown");
    press("ArrowDown");
    expect(scrolled).toHaveBeenLastCalledWith({
        block: "nearest",
        inline: "nearest",
    });
    expect((scrolled.mock.contexts.at(-1) as HTMLElement).textContent).toBe("b");
    scrolled.mockRestore();

    expect(press(" ").defaultPrevented).toBe(true);
    expect(picked()).toEqual(["b"]);
    expect(press("a", { ctrlKey: true }).defaultPrevented).toBe(true);

    // Escape ends the drag, and another key does not.
    point("pointerdown", 5, 90);
    point("pointermove", 20, 30);
    press("Shift");
    expect(picked()).toEqual(["a"]);
    expect(press("Escape").defaultPrevented).toBe(true);
    expect(picked()).toEqual(["a", "b", "c", "d"]);
    point("pointermove", 20, 30);
    expect(picked()).toEqual(["a", "b", "c", "d"]);
    expect(region.isConnected).toBe(true);
    stop();
});

test("a drag picks by where a region away from the corner is, and its stop ends all of it", () => {
    const added = vi.spyOn(EventTarget.prototype, "addEventListener");
    const { region, point, picked, stop } = area();
    const signals = added.mock.calls.map(
        ([, , options]) => (options as AddEventListenerOptions).signal,
    );
    added.mockRestore();
    region.style.left = "100px";
    region.style.top = "50px";
    // From under the last item up to the second.
    point("pointerdown", 290, 140);
    point("pointermove", 160, 80);
    expect(picked()).toEqual(["b", "c", "d"]);

    // The page moves the region under the pointer.
    region.style.left = "150px";
    document.dispatchEvent(new Event("scroll"));
    expect(picked()).toEqual(["a", "b", "c", "d"]);
    region.style.top = "30px";
    document.dispatchEvent(new Event("scroll"));
    expect(picked()).toEqual([]);

    region.style.top = "50px";
    stop();
    document.dispatchEvent(new Event("scroll"));
    expect(picked()).toEqual([]);
    expect(signals).toHaveLength(11);
    expect(signals.every((signal) => signal?.aborted)).toBe(true);
});

test("Escape puts back what was picked when the caller keeps one array", () => {
    const { region, point, press, stop } = area();
    stop();
    const kept = ["d"];
    const stopKept = bindAreaSelection({
        region,
        picked: () => kept,
        onPick: (ids) => void kept.splice(0, kept.length, ...ids),
        onCurrent: vi.fn(),
    });

    point("pointerdown", 5, 90);
    point("pointermove", 20, 30);
    expect(kept).toEqual(["a"]);
    press("Escape");
    expect(kept).toEqual(["d"]);
    stopKept();
});

test.each([
    { why: "nothing is picked", picked: [], current: "a" },
    { why: "one is picked", picked: ["c", "b"], current: "b" },
])("keyboard focus makes an item current when $why", (given) => {
    const { region, onCurrent } = area({ picked: given.picked });
    region.focus({ focusVisible: true } as FocusOptions);
    expect(onCurrent.mock.calls).toEqual([[given.current]]);

    // Coming back keeps the item that is current.
    region.blur();
    region.focus({ focusVisible: true } as FocusOptions);
    expect(onCurrent).toHaveBeenCalledOnce();
});

test("focus from a press, or in an empty region, makes no item current", () => {
    const full = area();
    full.region.focus({ focusVisible: false } as FocusOptions);
    expect(full.onCurrent).not.toHaveBeenCalled();

    const empty = area({ html: "<p>Nothing here</p>" });
    empty.region.focus({ focusVisible: true } as FocusOptions);
    expect(empty.onCurrent).not.toHaveBeenCalled();
});

test("while the region is disabled nothing is picked and a drag ends, and then the keys go on", () => {
    const { region, click, item, onPick, onCurrent, picked, point, press } =
        area();
    click(item("b"));
    region.ariaDisabled = "true";
    click(item("c"));
    press("ArrowRight");
    press(" ");
    point("pointerdown", 5, 90);
    expect(onPick.mock.calls).toEqual([[["b"]]]);
    expect(onCurrent.mock.calls).toEqual([["b"]]);

    region.ariaDisabled = null;
    point("pointermove", 20, 30);
    expect(picked()).toEqual(["b"]);
    press("ArrowRight");
    expect(onCurrent).toHaveBeenLastCalledWith("c");
    press(" ", { shiftKey: true });
    expect(picked()).toEqual(["b", "c"]);

    point("pointerdown", 5, 90);
    point("pointermove", 20, 30);
    expect(picked()).toEqual(["a"]);
    region.ariaDisabled = "true";
    point("pointermove", 60, 30);
    region.ariaDisabled = null;
    point("pointermove", 110, 30);
    expect(picked()).toEqual(["a"]);
});
