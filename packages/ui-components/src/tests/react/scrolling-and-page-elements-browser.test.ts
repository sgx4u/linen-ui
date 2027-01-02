import {
    act,
    createElement,
    createRef,
    useState,
    type ReactElement,
} from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { DialogModule } from "../../modules/dialog-module/react/dialog-module.js";
import { KeyboardShortcut } from "../../elements/keyboard-shortcut/react/keyboard-shortcut.js";
import { Portal } from "../../elements/portal/react/portal.js";
import { ResizableModule } from "../../modules/resizable-module/react/resizable-module.js";
import { ScrollArea } from "../../elements/scroll-area/react/scroll-area.js";
import {
    SelectionArea,
    SelectionAreaItem,
} from "../../elements/selection-area/react/selection-area.js";
import { StickyBox } from "../../elements/sticky-box/react/sticky-box.js";
import {
    Virtualizer,
    type VirtualizerHandleType,
} from "../../elements/virtualizer/react/virtualizer.js";

let host: HTMLDivElement;
let root: Root;

beforeEach(() => {
    vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
    host = document.createElement("div");
    host.style.cssText = "width:200px;height:100px";
    document.body.append(host);
    root = createRoot(host);
});

afterEach(() => {
    act(() => {
        root.unmount();
    });
    host.remove();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

/** Renders `element` into the test root inside `act`. */
const draw = (element: ReactElement): void => {
    act(() => {
        root.render(element);
    });
};
/** The first match of `selector` in the host; the test expects one. */
const find = (selector: string): HTMLElement =>
    host.querySelector(selector) as HTMLElement;
/**
 * Sends a key down of `key` to `target` inside `act`, and tells whether it was
 * taken from the page.
 */
const press = (target: EventTarget, key: string): boolean => {
    const event = new KeyboardEvent("keydown", {
        key,
        bubbles: true,
        cancelable: true,
    });
    act(() => {
        target.dispatchEvent(event);
    });

    return event.defaultPrevented;
};
/**
 * Waits for what an observer of the browser does to a component. The browser
 * tells it of a scroll or a size in the next frame, and of an intersection
 * right after that frame.
 */
const settle = (): Promise<void> =>
    act(async () => {
        await new Promise(requestAnimationFrame);
        await new Promise(requestAnimationFrame);
    });

/** The text of the item at `index`. */
const row = (index: number): string => `Row ${String(index)}`;

test("a shortcut presses the control around it, or calls onTrigger", () => {
    const pressed = vi.fn();
    const triggered = vi.fn();
    /** A button around a KeyboardShortcut of `k`, with `onTrigger` if given. */
    const shortcut = (onTrigger?: () => void) =>
        createElement(
            "button",
            { onClick: pressed },
            createElement(KeyboardShortcut, {
                keys: "k",
                ...(onTrigger && { onTrigger }),
            }),
        );
    draw(shortcut());
    press(document.body, "k");
    expect(pressed).toHaveBeenCalledOnce();

    draw(shortcut(triggered));
    press(document.body, "k");
    expect(triggered).toHaveBeenCalledOnce();
    expect(pressed).toHaveBeenCalledOnce();

    // A link is a control too, and so is what has the role of a button.
    for (const [type, props] of [
        ["a", { href: "#k" }],
        ["div", { role: "button" }],
    ] as const) {
        const clicked = vi.fn((event: Event) => {
            event.preventDefault();
        });
        draw(
            createElement(
                type,
                { ...props, onClick: clicked },
                createElement(KeyboardShortcut, { keys: "k" }),
            ),
        );
        press(document.body, "k");
        expect(clicked).toHaveBeenCalledOnce();
    }

    // With no control around it, there is nothing to press.
    draw(
        createElement(
            "div",
            { onClick: pressed },
            createElement(KeyboardShortcut, { keys: "k", hidden: true }),
        ),
    );
    press(document.body, "k");
    expect(find("span").hidden).toBe(true);
    expect(pressed).toHaveBeenCalledOnce();
});

test("a shortcut does not press a control behind an open layer", () => {
    const pressed = vi.fn();
    /** A button with a shortcut, inert as Focus trap makes the page. */
    const page = (inert: boolean) =>
        createElement(
            "div",
            { inert },
            createElement(
                "button",
                { onClick: pressed },
                createElement(KeyboardShortcut, { keys: "k" }),
            ),
        );
    draw(page(true));
    expect(press(document.body, "k")).toBe(false);
    expect(pressed).not.toHaveBeenCalled();

    draw(page(false));
    press(document.body, "k");
    expect(pressed).toHaveBeenCalledOnce();

    // A shortcut with `onTrigger` presses nothing, so it runs there too.
    const onTrigger = vi.fn();
    draw(
        createElement(
            "div",
            { inert: true },
            createElement(KeyboardShortcut, { keys: "k", onTrigger }),
        ),
    );
    press(document.body, "k");
    expect(onTrigger).toHaveBeenCalledOnce();
});

test("new keys of a shortcut take the place of the old ones", () => {
    const onTrigger = vi.fn();
    for (const keys of ["k", "j"]) {
        draw(createElement(KeyboardShortcut, { keys, onTrigger }));
    }
    press(document.body, "k");
    expect(onTrigger).not.toHaveBeenCalled();
    press(document.body, "j");
    expect(onTrigger).toHaveBeenCalledOnce();
});

test("a shortcut in a Dialog runs only while the Dialog is open", () => {
    const ran = vi.fn();
    draw(
        createElement(
            DialogModule,
            { title: "Delete", triggerLabel: "Open" },
            createElement(
                "button",
                { onClick: ran },
                createElement(KeyboardShortcut, { keys: "d" }),
            ),
            createElement(KeyboardShortcut, {
                keys: "e",
                hidden: true,
                onTrigger: ran,
            }),
        ),
    );
    // The page keeps the key: `press` says whether it was taken.
    expect(press(document.body, "d")).toBe(false);
    expect(press(document.body, "e")).toBe(false);
    expect(ran).not.toHaveBeenCalled();

    act(() => {
        find("[aria-haspopup=dialog]").click();
    });
    expect(press(document.body, "d")).toBe(true);
    expect(press(document.body, "e")).toBe(true);
    expect(ran).toHaveBeenCalledTimes(2);
});

test("a shortcut runs in a field only when it is allowed there", () => {
    const ran = vi.fn();
    for (const allowInFields of [false, true]) {
        draw(
            createElement(
                "label",
                null,
                createElement("input"),
                createElement(KeyboardShortcut, {
                    keys: "k",
                    allowInFields,
                    onTrigger: ran,
                }),
            ),
        );
        press(find("input"), "k");
        expect(ran).toHaveBeenCalledTimes(allowInFields ? 1 : 0);
    }
});

test("two modifiers that are one key off Apple are drawn without an error", () => {
    vi.spyOn(navigator, "platform", "get").mockReturnValue("Win32");
    const error = vi.spyOn(console, "error");
    draw(createElement(KeyboardShortcut, { keys: "mod+ctrl+k" }));
    expect(host.querySelectorAll("kbd").length).toBe(3);
    expect(error).not.toHaveBeenCalled();
});

test("Portal draws in the body, or in the element it is given", () => {
    draw(createElement(Portal, null, createElement("i", { id: "in-body" })));
    expect(document.querySelector("#in-body")?.parentElement).toBe(
        document.body,
    );

    const container = document.createElement("div");
    draw(createElement(Portal, { container }, createElement("i")));
    expect(container.innerHTML).toBe("<i></i>");
});

test("the handle of a Resizable moves the first panel and tells the app", () => {
    const onResize = vi.fn();
    const props = {
        label: "Resize",
        min: 20,
        children: ["One", "Two"] as const,
    };
    draw(createElement(ResizableModule, props));
    const handle = find("[role=separator]");
    press(handle, "ArrowRight");
    press(handle, "ArrowRight");
    expect(handle.getAttribute("aria-valuenow")).toBe("52");

    // A later `size` does not take back what the person chose.
    draw(createElement(ResizableModule, { ...props, size: 70, onResize }));
    expect(handle.getAttribute("aria-valuenow")).toBe("52");
    press(handle, "Home");
    expect(onResize.mock.calls).toEqual([[20]]);
    expect(
        find(`[id="${handle.getAttribute("aria-controls") as string}"]`).style
            .flexBasis,
    ).toBe("20%");
});

test("the handle of a Resizable follows a new direction and new limits", () => {
    const props = { label: "Resize", children: ["One", "Two"] as const };
    draw(createElement(ResizableModule, props));
    draw(
        createElement(ResizableModule, {
            ...props,
            direction: "column",
            max: 60,
        }),
    );
    const handle = find("[role=separator]");
    press(handle, "ArrowDown");
    expect(handle.getAttribute("aria-valuenow")).toBe("51");
    press(handle, "End");
    expect(handle.getAttribute("aria-valuenow")).toBe("60");
});

test("a hint is drawn over an edge that hides content, and scrolls toward it", async () => {
    draw(
        createElement(
            ScrollArea,
            { label: "Log", hints: true, follow: true },
            createElement("div", { style: { height: 300 } }),
        ),
    );
    const region = find("[role=region]");
    // The classes have no stylesheet here.
    region.style.cssText = "height:100px;overflow:auto";
    await settle();
    expect(host.querySelectorAll("button")).toHaveLength(1);
    // It is for a pointer: the keys scroll the region itself.
    expect(find("button").tabIndex).toBe(-1);
    expect(find("button").ariaHidden).toBe("true");

    const event = new MouseEvent("mousedown", {
        bubbles: true,
        cancelable: true,
    });
    find("button").dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    act(() => {
        find("button").click();
    });
    await settle();
    // It followed the end, at 200, and goes up by 80 percent of its height.
    expect(region.scrollTop).toBe(120);
});

test("a ScrollArea stays at the end as content arrives only with follow", async () => {
    for (const follow of [false, true]) {
        /** A ScrollArea of `height` pixels of content. */
        const log = (height: number) =>
            createElement(
                ScrollArea,
                { label: "Log", follow },
                createElement("div", { style: { height } }),
            );
        draw(log(100));
        const region = find("[role=region]");
        region.style.cssText = "height:100px;overflow:auto";
        await settle();
        draw(log(400));
        await settle();
        expect(region.scrollTop).toBe(follow ? 300 : 0);
    }
});

test("a ScrollArea that no longer follows stays where it is", async () => {
    for (const [follow, height] of [
        [true, 200],
        [false, 400],
    ] as const) {
        draw(
            createElement(
                ScrollArea,
                { label: "Log", follow },
                createElement("div", { style: { height } }),
            ),
        );
        find("[role=region]").style.cssText = "height:100px;overflow:auto";
        await settle();
        expect(find("[role=region]").scrollTop).toBe(100);
    }
});

test("a hint at the side scrolls sideways, and sends no form it is in", async () => {
    const sent = vi.fn((event: Event) => {
        event.preventDefault();
    });
    draw(
        createElement(
            "form",
            { onSubmit: sent },
            createElement(
                ScrollArea,
                { label: "Log", hints: true },
                createElement("div", { style: { width: 600, height: 20 } }),
            ),
        ),
    );
    const region = find("[role=region]");
    region.style.cssText = "width:200px;overflow:auto";
    await settle();
    act(() => {
        find("button").click();
    });
    await settle();
    expect([region.scrollLeft, region.scrollTop]).toEqual([160, 0]);
    // The hint of the left edge is drawn after that of the right one.
    act(() => {
        host.querySelectorAll("button")[1]?.click();
    });
    await settle();
    expect(region.scrollLeft).toBe(0);
    expect(sent).not.toHaveBeenCalled();
});

test("the app keeps what a SelectionArea picks, and the current item is named", () => {
    const seen: (readonly string[])[] = [];
    /** A SelectionArea that keeps its own pick and records each change. */
    function App(): ReactElement {
        const [picked, setPicked] = useState<readonly string[]>([]);

        return createElement(
            SelectionArea,
            {
                label: "Files",
                picked,
                onPickedChange(next) {
                    seen.push(next);
                    setPicked(next);
                },
            },
            ["a", "b"].map((id) =>
                createElement(SelectionAreaItem, { id, key: id }, id),
            ),
        );
    }
    draw(createElement(App));
    const list = find("[role=listbox]");
    press(list, "ArrowDown");
    press(list, " ");
    press(list, "ArrowDown");
    press(list, " ");
    expect(seen).toEqual([["a"], ["a", "b"]]);

    const current = find("[data-current]");
    expect(current.textContent).toBe("b");
    expect(list.getAttribute("aria-activedescendant")).toBe(current.id);
});

test("a SelectionArea tells its newest onPickedChange", () => {
    const [first, second] = [vi.fn(), vi.fn()];
    for (const onPickedChange of [first, second]) {
        draw(
            createElement(
                SelectionArea,
                { label: "Files", picked: [], onPickedChange },
                createElement(SelectionAreaItem, { id: "a" }, "A"),
            ),
        );
    }
    press(find("[role=listbox]"), "ArrowDown");
    press(find("[role=listbox]"), " ");
    expect(first).not.toHaveBeenCalled();
    expect(second.mock.calls).toEqual([[["a"]]]);
});

test("a SelectionArea names no current item while that item is off the page", () => {
    /** An area of the items `ids`. */
    const area = (ids: readonly string[]) =>
        createElement(
            SelectionArea,
            { label: "Files", picked: [], onPickedChange: () => undefined },
            ids.map((id) =>
                createElement(SelectionAreaItem, { id, key: id }, id),
            ),
        );
    draw(area(["a", "b"]));
    const list = find("[role=listbox]");
    press(list, "ArrowDown");
    expect(list.getAttribute("aria-activedescendant")).toBe(
        find("[data-area-item=a]").id,
    );

    draw(area(["b"]));
    expect(list.hasAttribute("aria-activedescendant")).toBe(false);

    draw(area(["b", "a"]));
    expect(list.getAttribute("aria-activedescendant")).toBe(
        find("[data-current]").id,
    );
});

test("a StickyBox says when it is held at its edge", async () => {
    const onStuckChange = vi.fn();
    /** A scrolling box with a StickyBox over tall content. */
    const page = (withCallback: boolean) =>
        createElement(
            "div",
            { id: "scroller", style: { height: 100, overflow: "auto" } },
            createElement(
                StickyBox,
                withCallback ? { onStuckChange } : {},
                "Title",
            ),
            createElement("div", { style: { height: 500 } }),
        );
    draw(page(false));
    await settle();
    expect(find("[data-stuck]")).toBeNull();

    draw(page(true));
    find("#scroller").scrollTop = 50;
    await settle();
    expect(find("[data-stuck]").textContent).toBe("Title");
    expect(onStuckChange.mock.calls).toEqual([[true]]);
});

test("a StickyBox at the bottom is let go, and follows a new edge", async () => {
    const onStuckChange = vi.fn();
    /** A scrolling box with a StickyBox between two tall blocks. */
    const page = (edge: "top" | "bottom") =>
        createElement(
            "div",
            { id: "scroller", style: { height: 100, overflow: "auto" } },
            createElement("div", { style: { height: 500 } }),
            createElement(StickyBox, { edge, onStuckChange }, "Title"),
            createElement("div", { style: { height: 500 } }),
        );
    draw(page("bottom"));
    await settle();
    expect(find("[data-stuck]").textContent).toBe("Title");

    find("#scroller").scrollTop = 450;
    await settle();
    expect(find("[data-stuck]")).toBeNull();
    find("#scroller").scrollTop = 900;
    await settle();
    expect(onStuckChange.mock.calls).toEqual([[true], [false]]);

    // The box is above the view now, which only the top edge holds.
    draw(page("top"));
    await settle();
    expect(find("[data-stuck]").textContent).toBe("Title");
});

test("a Virtualizer draws the items near the view and scrolls to one", async () => {
    const ref = createRef<VirtualizerHandleType>();
    // The handle reaches items that came after the first render too.
    for (const count of [10, 100]) {
        draw(
            createElement(Virtualizer, {
                count,
                itemSize: 20,
                overscan: 1,
                ref,
                children: row,
            }),
        );
    }
    const scroller = host.firstElementChild as HTMLElement;
    scroller.style.cssText = "height:100px;overflow:auto";
    await settle();
    /** The row texts drawn now, or `null` when there are none. */
    const rows = () => (host.textContent as string).match(/Row \d+/g);
    expect(rows()?.at(-1)).toBe("Row 5");

    ref.current?.scrollToIndex(50);
    await settle();
    expect(rows()?.[0]).toBe("Row 49");
    ref.current?.scrollToIndex(50, "end");
    await settle();
    expect(rows()?.at(-1)).toBe("Row 51");
});
