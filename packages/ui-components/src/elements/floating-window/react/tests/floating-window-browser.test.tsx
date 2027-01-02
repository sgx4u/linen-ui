import {
    act,
    createRef,
    useEffect,
    useRef,
    useState,
    type ReactElement,
} from "react";
import { expect, onTestFinished, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import { AccordionModule } from "../../../../modules/accordion-module/react/accordion-module.js";
import { ActionDialModule } from "../../../../modules/action-dial-module/react/action-dial-module.js";
import { AutoCompleteModule } from "../../../../modules/auto-complete-module/react/auto-complete-module.js";
import { CommandModule } from "../../../../modules/command-module/react/command-module.js";
import { SelectModule } from "../../../../modules/select-module/react/select-module.js";
import { Dialog } from "../../../dialog/react/dialog.js";
import { DialogContent } from "../../../dialog/react/dialog-parts.js";
import { Lightbox, LightboxContent } from "../../../gallery/react/lightbox.js";
import { Portal } from "../../../portal/react/portal.js";
import { Sheet, SheetContent } from "../../../sheet/react/sheet.js";
import {
    SelectionArea,
    SelectionAreaItem,
} from "../../../selection-area/react/selection-area.js";
import {
    FloatingWindow,
    FloatingWindowClose,
    FloatingWindowContent,
    FloatingWindowHeader,
    FloatingWindowMaximize,
    FloatingWindowMinimize,
    FloatingWindowTitle,
    FloatingWindowTrigger,
    FloatingWindowBody,
    type FloatingWindowPropsType,
} from "../floating-window.js";

/** Mounts a trigger and a window of 250 by 200 at 40, 50. */
function drawn(props: Partial<FloatingWindowPropsType> = {}, dir = "ltr") {
    const onOpenChange = vi.fn<(open: boolean) => void>();
    const { host } = mount(
        <div dir={dir}>
            <FloatingWindow
                onOpenChange={onOpenChange}
                defaultPosition={{ x: 40, y: 50 }}
                defaultSize={{ width: 250, height: 200 }}
                {...props}
            >
                <FloatingWindowTrigger>Notes</FloatingWindowTrigger>
                <FloatingWindowContent dir={dir}>
                    <FloatingWindowHeader>
                        <FloatingWindowTitle>Theme notes</FloatingWindowTitle>
                        <FloatingWindowMinimize />
                        <FloatingWindowMaximize />
                        <FloatingWindowClose />
                    </FloatingWindowHeader>
                    <FloatingWindowBody>Hello</FloatingWindowBody>
                </FloatingWindowContent>
            </FloatingWindow>
        </div>,
    );
    const trigger = host.querySelector("button") as HTMLButtonElement;
    /** A Part of the window. */
    const part = (name: string): HTMLElement =>
        document.querySelector(
            `[data-slot=floating-window-${name}]`,
        ) as HTMLElement;
    /** The styles that place it. */
    const at = () => {
        const { insetInlineStart, top, width, height } = part("content").style;

        return { x: insetInlineStart, y: top, width, height };
    };

    return { trigger, part, at, onOpenChange };
}

/** Presses keys and lets React follow. */
async function press(keys: string): Promise<void> {
    await act(async () => {
        await userEvent.keyboard(keys);
    });
}

/** Clicks and lets React follow. */
async function click(element: HTMLElement): Promise<void> {
    await act(async () => {
        await userEvent.click(element);
    });
}

test("focus goes in as it opens and back to the trigger on Escape", async () => {
    const { trigger, part, onOpenChange } = drawn();
    expect(part("content").dataset["state"]).toBe("closed");

    await click(trigger);
    expect(document.activeElement).toBe(part("content"));
    expect(trigger.getAttribute("aria-expanded")).toBe("true");

    await press("{Escape}");
    expect(part("content").dataset["state"]).toBe("closed");
    expect(document.activeElement).toBe(trigger);
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
});

test("one that starts open leaves focus, and a controlled one stays", async () => {
    const { part, onOpenChange } = drawn({ open: true });
    expect(document.activeElement).toBe(document.body);

    await click(part("close"));

    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(part("content").dataset["state"]).toBe("open");
});

test.each([
    { dir: "ltr", x: "50px" },
    { dir: "rtl", x: "30px" },
])("the arrows move it and Shift resizes it in $dir", async ({ dir, x }) => {
    const { part, at } = drawn({ defaultOpen: true }, dir);
    act(() => {
        part("header").focus();
    });

    await press("{ArrowRight}{ArrowDown}");
    expect(at()).toEqual({ x, y: "60px", width: "250px", height: "200px" });

    await press("{Shift>}{ArrowDown}{/Shift}");
    expect(at().height).toBe("210px");
});

test("a drag of the header moves it, and a handle resizes it", async () => {
    const { part, at } = drawn({ defaultOpen: true });
    /** Drags an element by a distance. */
    const drag = async (element: HTMLElement, dx: number, dy: number) => {
        const { x, y } = element.getBoundingClientRect();
        const point = { pointerId: 1, button: 0, bubbles: true };
        element.setPointerCapture = () => undefined;
        await act(async () => {
            element.dispatchEvent(
                new PointerEvent("pointerdown", {
                    ...point,
                    clientX: x,
                    clientY: y,
                }),
            );
            element.dispatchEvent(
                new PointerEvent("pointermove", {
                    ...point,
                    clientX: x + dx,
                    clientY: y + dy,
                }),
            );
            element.dispatchEvent(
                new PointerEvent("lostpointercapture", point),
            );
        });
    };

    await drag(part("header"), 40, -500);
    expect(at()).toMatchObject({ x: "80px", y: "8px" });

    await drag(
        document.querySelector("[data-handle=end]") as HTMLElement,
        50,
        0,
    );
    expect(at()).toMatchObject({ x: "80px", width: "300px" });
});

test("minimize hides the body, and maximize fills the window", async () => {
    const { part, at } = drawn({ defaultOpen: true });

    await click(part("minimize"));
    expect(part("body").hidden).toBe(true);
    expect(at().height).toBe("");

    await click(part("maximize"));
    expect(part("body").hidden).toBe(false);
    expect(at()).toMatchObject({
        x: "8px",
        y: "8px",
        width: `${String(document.documentElement.clientWidth - 16)}px`,
    });
    expect(document.querySelector("[data-handle]")).toBeNull();

    await click(part("maximize"));
    expect(at()).toMatchObject({ x: "40px", width: "250px" });
});

test("the body is a tab stop while it has more than it shows", async () => {
    const body = createRef<HTMLDivElement>();
    const tree = (height: number) => (
        <FloatingWindow defaultOpen>
            <FloatingWindowContent>
                <FloatingWindowBody ref={body}>
                    <div style={{ height }}>Notes</div>
                </FloatingWindowBody>
            </FloatingWindowContent>
        </FloatingWindow>
    );
    const { redraw } = mount(tree(2000));
    await stylePage();
    await expect.poll(() => body.current?.tabIndex).toBe(0);

    redraw(tree(40));
    await expect.poll(() => body.current?.tabIndex).toBe(-1);
});

test("it is drawn in its section and stays inside it", async () => {
    const section = document.createElement("div");
    section.style.cssText = "width:280px;height:180px";
    document.body.append(section);

    const { part, at } = drawn({ defaultOpen: true, section });

    expect(section.contains(part("content"))).toBe(true);
    expect(section.style.position).toBe("relative");
    expect(at()).toEqual({
        // Its own width fits, so only its place changes.
        x: "22px",
        y: "8px",
        width: "250px",
        height: "164px",
    });
    section.remove();
});

test("the window that was pressed last is in front", async () => {
    drawn({ defaultOpen: true });
    drawn({ defaultOpen: true, defaultPosition: { x: 120, y: 120 } });
    const [first, second] = [
        ...document.querySelectorAll<HTMLElement>("[data-slot=floating-window-content]"),
    ] as [HTMLElement, HTMLElement];
    const order = () => [first.style.zIndex, second.style.zIndex];
    expect(order()).toEqual(["40", "41"]);

    act(() => {
        first.focus();
    });
    expect(order()).toEqual(["41", "40"]);
});

test("a minimized window can be low down", async () => {
    const { part, at } = drawn({
        defaultOpen: true,
        defaultMinimized: true,
        defaultPosition: { x: 40, y: 5000 },
    });

    const height = part("content").offsetHeight;
    expect(at().y).toBe(`${String(window.innerHeight - 8 - height)}px`);
});

/** Presses on an element with a button, moves by a distance and lets go. */
async function dragBy(
    element: Element,
    dx?: number,
    dy = 0,
    button = 0,
): Promise<void> {
    const { x, y } = element.getBoundingClientRect();
    const point = { pointerId: 1, button, bubbles: true };
    (element as HTMLElement).setPointerCapture = () => undefined;
    await act(async () => {
        element.dispatchEvent(
            new PointerEvent("pointerdown", {
                ...point,
                clientX: x,
                clientY: y,
            }),
        );
        if (dx !== undefined) {
            element.dispatchEvent(
                new PointerEvent("pointermove", {
                    ...point,
                    clientX: x + dx,
                    clientY: y + dy,
                }),
            );
        }
        element.dispatchEvent(new PointerEvent("lostpointercapture", point));
    });
}

/** The handle of one edge or corner. */
function handleOf(name: string): Element {
    return document.querySelector(`[data-handle=${name}]`) as Element;
}

test.each([
    FloatingWindowTrigger,
    FloatingWindowContent,
    FloatingWindowHeader,
    FloatingWindowTitle,
    FloatingWindowBody,
    FloatingWindowMinimize,
    FloatingWindowMaximize,
    FloatingWindowClose,
])("$name outside a FloatingWindow throws", (Part) => {
    // React reports the error to the console too.
    const quiet = vi
        .spyOn(console, "error")
        .mockImplementation(() => undefined);
    onTestFinished(() => {
        quiet.mockRestore();
    });

    expect(() => mount(<Part />)).toThrow("must be inside a FloatingWindow");
});

test("the trigger closes it again, and the refs give the elements", async () => {
    const trigger = createRef<HTMLButtonElement>();
    const content = createRef<HTMLDivElement>();
    const onClick = vi.fn();
    mount(
        <FloatingWindow>
            <FloatingWindowTrigger ref={trigger} onClick={onClick}>
                Notes
            </FloatingWindowTrigger>
            <FloatingWindowContent ref={content} aria-label="Preview">
                <FloatingWindowClose onClick={onClick}>
                    Done
                </FloatingWindowClose>
            </FloatingWindowContent>
        </FloatingWindow>,
    );
    const dialog = content.current!;

    expect(dialog.getAttribute("role")).toBe("dialog");
    expect(dialog.getAttribute("aria-label")).toBe("Preview");
    expect(dialog.hasAttribute("aria-labelledby")).toBe(false);
    // A button with words of its own is named by them.
    const done = dialog.querySelector("button")!;
    expect(done.textContent).toBe("Done");
    expect(done.hasAttribute("aria-label")).toBe(false);

    await click(trigger.current!);
    expect(dialog.dataset["state"]).toBe("open");
    await click(trigger.current!);
    expect(dialog.dataset["state"]).toBe("closed");
    await click(trigger.current!);
    await click(done);
    expect(dialog.dataset["state"]).toBe("closed");
    expect(onClick).toHaveBeenCalledTimes(4);
});

test("a window waits for its section, and a placed section stays as it is", () => {
    const section = document.createElement("div");
    section.style.cssText = "position:fixed;width:600px;height:400px";
    document.body.append(section);
    onTestFinished(() => {
        section.remove();
    });
    /** A window of the section. */
    const drawnIn = (to: HTMLElement | null) => (
        <FloatingWindow defaultOpen section={to}>
            <FloatingWindowContent aria-label="Preview" />
        </FloatingWindow>
    );
    const { redraw } = mount(drawnIn(null));

    expect(document.querySelector("[role=dialog]")).toBeNull();
    redraw(drawnIn(section));
    expect(section.querySelector("[role=dialog]")).not.toBeNull();
    expect(section.style.position).toBe("fixed");
});

test("closing from outside leaves the focus where it is", async () => {
    const { trigger, part } = drawn({ defaultOpen: true });

    await click(trigger);

    expect(part("content").dataset["state"]).toBe("closed");
    expect(document.activeElement).toBe(trigger);
});

test("Escape leaves it open for what opened inside, or a handled key", async () => {
    mount(
        <FloatingWindow defaultOpen>
            <FloatingWindowContent
                aria-label="Preview"
                onKeyDown={(event) => {
                    if (event.target instanceof HTMLInputElement) {
                        event.preventDefault();
                    }
                }}
            >
                <button type="button" aria-haspopup="menu" aria-expanded="true">
                    Menu
                </button>
                <input aria-label="Search" />
            </FloatingWindowContent>
        </FloatingWindow>,
    );
    const dialog = document.querySelector<HTMLElement>("[role=dialog]")!;

    for (const inside of dialog.querySelectorAll<HTMLElement>("button,input")) {
        if (inside.closest("[data-handle]") !== null) continue;
        inside.focus();
        await press("{Escape}");
    }

    expect(dialog.dataset["state"]).toBe("open");
});

test("each edge and corner resizes, and only with the main button", async () => {
    const { part, at } = drawn({
        defaultOpen: true,
        defaultPosition: { x: 100, y: 100 },
    });
    const start = { x: "100px", y: "100px", width: "250px", height: "200px" };

    await dragBy(handleOf("end"), 20, 0, 2);
    // A press that does not move changes nothing.
    await dragBy(handleOf("end"));
    expect(at()).toEqual(start);

    await dragBy(handleOf("start"), -20, 0);
    expect(at()).toEqual({ ...start, x: "80px", width: "270px" });
    await dragBy(handleOf("top"), 0, -20);
    expect(at()).toMatchObject({ y: "80px", height: "220px" });
    await dragBy(handleOf("bottom"), 0, 20);
    expect(at()).toMatchObject({ y: "80px", height: "240px" });
    expect(part("content").dataset["state"]).toBe("open");
});

test("right to left, a drag toward the start makes it wider at the end", async () => {
    const { at } = drawn({ defaultOpen: true }, "rtl");

    await dragBy(handleOf("end"), -30, 0);

    expect(at()).toMatchObject({ x: "40px", width: "280px" });
});

test("a control or another button in the header does not drag it", async () => {
    const { part, at } = drawn({ defaultOpen: true });
    const start = at();

    await dragBy(part("close"), 40, 40);
    await dragBy(part("header"), 40, 40, 2);
    expect(at()).toEqual(start);

    await click(part("maximize"));
    const filled = at();
    await dragBy(part("header"), 40, 40);
    expect(at()).toEqual(filled);
});

test("the header takes no arrow with a modifier, from inside or while full", async () => {
    const { part, at } = drawn({ defaultOpen: true });
    const start = at();
    act(() => {
        part("header").focus();
    });

    await press("{Control>}{ArrowRight}{/Control}{Alt>}{ArrowDown}{/Alt}a");
    act(() => {
        part("close").focus();
    });
    await press("{ArrowRight}");
    expect(at()).toEqual(start);

    await click(part("maximize"));
    const filled = at();
    act(() => {
        part("header").focus();
    });
    await press("{ArrowRight}");
    expect(at()).toEqual(filled);
});

test.each([
    { resizable: false, defaultMinimized: false },
    { resizable: true, defaultMinimized: true },
])(
    "Shift and an arrow resize neither $resizable nor $defaultMinimized",
    async (props) => {
        const { part, at } = drawn({ defaultOpen: true, ...props });
        const start = at();
        act(() => {
            part("header").focus();
        });

        await press("{Shift>}{ArrowDown}{/Shift}");
        expect(at()).toEqual(start);
        await press("{ArrowDown}");
        expect(at()).toEqual({ ...start, y: "60px" });
    },
);

test("your own handlers of the header run, and can keep a press and a key", async () => {
    const onPointerDown = vi.fn((event: { preventDefault: () => void }) => {
        event.preventDefault();
    });
    const onKeyDown = vi.fn((event: { preventDefault: () => void }) => {
        event.preventDefault();
    });
    mount(
        <FloatingWindow
            defaultOpen
            defaultPosition={{ x: 40, y: 50 }}
            defaultSize={{ width: 250, height: 200 }}
        >
            <FloatingWindowContent aria-label="Preview">
                <FloatingWindowHeader
                    onPointerDown={onPointerDown}
                    onKeyDown={onKeyDown}
                />
            </FloatingWindowContent>
        </FloatingWindow>,
    );
    const dialog = document.querySelector<HTMLElement>("[role=dialog]")!;
    const header = dialog.querySelector<HTMLElement>("[role=group]")!;

    await dragBy(header, 40, 40);
    header.focus();
    await press("{ArrowRight}");

    expect(dialog.style.insetInlineStart).toBe("40px");
    expect(dialog.style.top).toBe("50px");
    expect(onPointerDown).toHaveBeenCalledOnce();
    expect(onKeyDown).toHaveBeenCalledOnce();
});

test("of three windows, the others keep their order as one comes to the front", () => {
    for (const x of [40, 80, 120]) {
        drawn({ defaultOpen: true, defaultPosition: { x, y: x } });
    }
    const windows = [
        ...document.querySelectorAll<HTMLElement>("[role=dialog]"),
    ];

    act(() => {
        windows[0]!.focus();
    });

    expect(windows.map((one) => one.style.zIndex)).toEqual(["42", "40", "41"]);
});

/** A lightbox that starts open. */
function OpenLightbox(): ReactElement {
    const [index, setIndex] = useState<number | null>(0);

    return (
        <Lightbox
            pictures={[{ src: "data:,", alt: "A hill" }]}
            index={index}
            onIndexChange={setIndex}
        >
            <LightboxContent aria-label="Inner">
                <button type="button">Inside</button>
            </LightboxContent>
        </Lightbox>
    );
}

test.each([
    {
        name: "Dialog",
        layer: (
            <Dialog defaultOpen>
                <DialogContent aria-label="Inner">
                    <button type="button">Inside</button>
                </DialogContent>
            </Dialog>
        ),
    },
    {
        name: "Sheet",
        layer: (
            <Sheet defaultOpen>
                <SheetContent aria-label="Inner">
                    <button type="button">Inside</button>
                </SheetContent>
            </Sheet>
        ),
    },
    { name: "Lightbox", layer: <OpenLightbox /> },
])("Escape in a $name inside it closes that alone", async ({ layer }) => {
    mount(
        <FloatingWindow defaultOpen>
            <FloatingWindowContent aria-label="Preview">
                {layer}
            </FloatingWindowContent>
        </FloatingWindow>,
    );
    const inner = document.querySelector("dialog")!;
    expect(inner.open).toBe(true);
    inner.querySelector("button")!.focus();

    await press("{Escape}");

    await expect.poll(() => inner.open).toBe(false);
    expect(
        document.querySelector<HTMLElement>("[role=dialog]")!.dataset["state"],
    ).toBe("open");
});

test("Escape in an alert dialog or in a portal of it leaves it open", async () => {
    mount(
        <FloatingWindow defaultOpen>
            <FloatingWindowContent aria-label="Preview">
                <div role="alertdialog" aria-label="Sure?">
                    <button type="button" className="outside">
                        Yes
                    </button>
                </div>
                <Portal>
                    <button type="button" className="outside">
                        Elsewhere
                    </button>
                </Portal>
            </FloatingWindowContent>
        </FloatingWindow>,
    );

    for (const one of document.querySelectorAll<HTMLElement>(".outside")) {
        one.focus();
        await press("{Escape}");
    }

    expect(
        document.querySelector<HTMLElement>("[role=dialog]")!.dataset["state"],
    ).toBe("open");
});

test("Escape that ends an input method leaves it open", () => {
    const { part } = drawn({ defaultOpen: true });

    act(() => {
        part("header").dispatchEvent(
            new KeyboardEvent("keydown", {
                key: "Escape",
                isComposing: true,
                bubbles: true,
            }),
        );
    });

    expect(part("content").dataset["state"]).toBe("open");
});

test.each([
    { Part: FloatingWindowMinimize, words: "Fold", name: "Minimize" },
    { Part: FloatingWindowMaximize, words: "Fill", name: "Maximize" },
    { Part: FloatingWindowClose, words: "Done", name: "Close" },
])("$name shows words of its own, which name it", ({ Part, words, name }) => {
    mount(
        <FloatingWindow defaultOpen>
            <FloatingWindowContent aria-label="Preview">
                <FloatingWindowHeader>
                    <Part>{words}</Part>
                    <Part>{false}</Part>
                    <Part label={words} />
                </FloatingWindowHeader>
            </FloatingWindowContent>
        </FloatingWindow>,
    );
    const [own, plain, labelled] = document.querySelectorAll("[role=group] button");

    expect(own!.textContent).toBe(words);
    expect(own!.hasAttribute("aria-label")).toBe(false);
    expect(plain!.querySelector("svg")).not.toBeNull();
    expect(plain!.getAttribute("aria-label")).toBe(name);
    expect(labelled!.textContent).toBe(words);
    expect(labelled!.hasAttribute("aria-label")).toBe(false);
});

test("the grip names the keys that work, or has your label", () => {
    /** The name of the grip of a window. */
    const nameOf = (resizable: boolean, label?: string) => {
        const { host, redraw } = mount(
            <FloatingWindow defaultOpen resizable={resizable}>
                <FloatingWindowContent aria-label="Preview">
                    <FloatingWindowHeader label={label} />
                </FloatingWindowContent>
            </FloatingWindow>,
        );
        const name = document
            .querySelector("[data-slot=floating-window-header]")!
            .getAttribute("aria-label");
        redraw(null);
        host.remove();

        return name;
    };

    expect(nameOf(true)).toBe("Move with the arrow keys, resize with Shift");
    expect(nameOf(false)).toBe("Move with the arrow keys");
    expect(nameOf(false, "Verschieben")).toBe("Verschieben");
});

test("Escape closes it from the title of an open section in it", async () => {
    mount(
        <FloatingWindow defaultOpen>
            <FloatingWindowContent aria-label="Notes">
                <AccordionModule
                    items={[
                        { value: "colors", title: "Colors", content: "Ink" },
                    ]}
                />
            </FloatingWindowContent>
        </FloatingWindow>,
    );
    const dialog = document.querySelector<HTMLElement>("[role=dialog]")!;
    const title = dialog.querySelector<HTMLElement>("[aria-expanded]")!;
    title.focus();
    await press("{Enter}");
    expect(title.getAttribute("aria-expanded")).toBe("true");

    await press("{Escape}");

    expect(dialog.dataset["state"]).toBe("closed");
});

test("Escape in the search field of a Command in it closes it", async () => {
    mount(
        <FloatingWindow defaultOpen>
            <FloatingWindowContent aria-label="Actions">
                <CommandModule label="Actions" options={["Copy"]} />
            </FloatingWindowContent>
        </FloatingWindow>,
    );
    const dialog = document.querySelector<HTMLElement>("[role=dialog]")!;
    const field = dialog.querySelector<HTMLElement>("[role=combobox]")!;
    expect(field.ariaExpanded).toBe("true");
    act(() => {
        field.focus();
    });

    await press("{Escape}");
    expect(dialog.dataset["state"]).toBe("closed");
});

test("Escape on an AutoComplete in it closes the options first, and then it", async () => {
    mount(
        <FloatingWindow defaultOpen>
            <FloatingWindowContent aria-label="Trip">
                <AutoCompleteModule label="City" options={["Rome"]} />
            </FloatingWindowContent>
        </FloatingWindow>,
    );
    const dialog = document.querySelector<HTMLElement>("[role=dialog]")!;
    const field = dialog.querySelector<HTMLElement>("[role=combobox]")!;
    await click(field);
    expect(field.ariaExpanded).toBe("true");

    await press("{Escape}");
    expect(dialog.dataset["state"]).toBe("open");
    expect(field.ariaExpanded).toBe("false");

    await press("{Escape}");
    expect(dialog.dataset["state"]).toBe("closed");
});

test("Escape on the button of an open ActionDial in it leaves it open", async () => {
    mount(
        <FloatingWindow defaultOpen>
            <FloatingWindowContent aria-label="Notes">
                <ActionDialModule
                    label="Create"
                    defaultOpen
                    closeOnEscape={false}
                    items={[{ label: "New page", content: "P" }]}
                />
            </FloatingWindowContent>
        </FloatingWindow>,
    );
    const dialog = document.querySelector<HTMLElement>("[role=dialog]")!;
    dialog
        .querySelector<HTMLElement>("[data-slot=action-dial-trigger]")!
        .focus();

    await press("{Escape}");

    expect(dialog.dataset["state"]).toBe("open");
});

test.each([
    {
        name: "the header",
        grip: () =>
            document.querySelector("[data-slot=floating-window-header]"),
        moved: { x: "140px", y: "80px", width: "250px", height: "200px" },
    },
    {
        name: "an edge",
        grip: () => handleOf("end"),
        moved: { x: "40px", y: "50px", width: "350px", height: "200px" },
    },
])(
    "a drag of $name stays through a redraw and a page that grows",
    async ({ grip, moved }) => {
        const view = (words: string) => (
            <FloatingWindow
                defaultOpen
                defaultPosition={{ x: 40, y: 50 }}
                defaultSize={{ width: 250, height: 200 }}
            >
                <FloatingWindowContent aria-label="Notes">
                    <FloatingWindowHeader>{words}</FloatingWindowHeader>
                </FloatingWindowContent>
            </FloatingWindow>
        );
        const { host, redraw } = mount(view("One"));
        const dialog = document.querySelector<HTMLElement>("[role=dialog]")!;
        const at = () => ({
            x: dialog.style.insetInlineStart,
            y: dialog.style.top,
            width: dialog.style.width,
            height: dialog.style.height,
        });
        const element = grip() as HTMLElement;
        element.setPointerCapture = () => undefined;
        const send = (type: string, clientX = 0, clientY = 0): void => {
            act(() => {
                element.dispatchEvent(
                    new PointerEvent(type, {
                        pointerId: 1,
                        button: 0,
                        bubbles: true,
                        clientX,
                        clientY,
                    }),
                );
            });
        };

        send("pointerdown");
        send("pointermove", 100, 30);
        expect(at()).toEqual(moved);

        redraw(view("Two"));
        expect(at()).toEqual(moved);

        host.style.height = "3000px";
        // The observer of the page runs before the second frame.
        for (let frame = 0; frame < 2; frame += 1) {
            await new Promise(requestAnimationFrame);
        }
        expect(at()).toEqual(moved);

        send("lostpointercapture");
        expect(at()).toEqual(moved);
    },
);

test("one with no trigger gives focus back to where it was", async () => {
    /** A window that a button of the app opens. */
    function App(): ReactElement {
        const [open, setOpen] = useState(false);

        return (
            <>
                <button type="button" onClick={() => setOpen(true)}>
                    Notes
                </button>
                <FloatingWindow open={open} onOpenChange={setOpen}>
                    <FloatingWindowContent aria-label="Notes">
                        Hello
                    </FloatingWindowContent>
                </FloatingWindow>
            </>
        );
    }
    const { host } = mount(<App />);
    const own = host.querySelector("button") as HTMLButtonElement;
    act(() => own.focus());

    await press("{Enter}");
    expect(document.activeElement?.getAttribute("role")).toBe("dialog");
    await press("{Escape}");

    expect(document.activeElement).toBe(own);
});

test("an effect of the app finds the trigger and the window in their refs", () => {
    const seen = vi.fn();
    /** Reads both refs as it is first drawn. */
    function App(): ReactElement {
        const trigger = useRef<HTMLButtonElement>(null);
        const content = useRef<HTMLDivElement>(null);
        useEffect(() => {
            seen(trigger.current?.dataset["slot"], content.current?.role);
        }, []);

        return (
            <FloatingWindow defaultOpen>
                <FloatingWindowTrigger ref={trigger}>
                    Notes
                </FloatingWindowTrigger>
                <FloatingWindowContent ref={content} aria-label="Notes" />
            </FloatingWindow>
        );
    }
    mount(<App />);

    expect(seen.mock.calls).toEqual([["floating-window-trigger", "dialog"]]);
});

test("a window that is opened from inside another comes in front of it", async () => {
    mount(
        <FloatingWindow defaultOpen>
            <FloatingWindowContent aria-label="Outer">
                <FloatingWindow>
                    <FloatingWindowTrigger>More</FloatingWindowTrigger>
                    <FloatingWindowContent aria-label="Inner" />
                </FloatingWindow>
            </FloatingWindowContent>
        </FloatingWindow>,
    );
    const [outer, inner] = ["Outer", "Inner"].map(
        (name) => document.querySelector(`[aria-label=${name}]`) as HTMLElement,
    ) as [HTMLElement, HTMLElement];

    await click(outer.querySelector("button") as HTMLElement);

    expect(document.activeElement).toBe(inner);
    expect([outer.style.zIndex, inner.style.zIndex]).toEqual(["40", "41"]);
});

test("a list that opens from the header, and a label in it, keep their press", async () => {
    mount(
        <FloatingWindow defaultOpen defaultPosition={{ x: 40, y: 50 }}>
            <FloatingWindowContent aria-label="Notes">
                <FloatingWindowHeader>
                    <SelectModule
                        aria-label="Page"
                        options={[
                            { value: "a", label: "Colors" },
                            { value: "b", label: "Motion" },
                        ]}
                    />
                    <label>
                        <input type="checkbox" />
                        <span>Stay here</span>
                    </label>
                </FloatingWindowHeader>
            </FloatingWindowContent>
        </FloatingWindow>,
    );
    await stylePage();
    const header = document.querySelector<HTMLElement>("[data-slot=floating-window-header]")!;
    const button = header.querySelector("button")!;

    await click(button);
    await click(document.querySelectorAll<HTMLElement>("[role=option]")[1]!);
    expect(button.textContent).toContain("Motion");

    await click(header.querySelector("label > span") as HTMLElement);
    expect(header.querySelector("input")!.checked).toBe(true);
});

test("a heading of yours names it by aria-labelledby", () => {
    mount(
        <FloatingWindow defaultOpen>
            <FloatingWindowContent aria-labelledby="mine">
                <h3 id="mine">Notes</h3>
            </FloatingWindowContent>
        </FloatingWindow>,
    );

    expect(
        document
            .querySelector("[role=dialog]")!
            .getAttribute("aria-labelledby"),
    ).toBe("mine");
});

test("a maximized window that is minimized stays at the top", async () => {
    const { part, at } = drawn({ defaultOpen: true });
    await click(part("maximize"));
    await click(part("minimize"));
    expect(at()).toMatchObject({ x: "8px", y: "8px", height: "" });

    await click(part("minimize"));
    await click(part("maximize"));
    expect(at()).toMatchObject({ x: "40px", y: "50px", height: "200px" });
});

test("a SelectionArea in the page of a window lets Escape close it, and in its header keeps its press", async () => {
    /** A list that keeps what is picked in it. */
    function Files(): ReactElement {
        const [picked, setPicked] = useState<readonly string[]>([]);

        return (
            <SelectionArea
                label="Files"
                picked={picked}
                onPickedChange={setPicked}
            >
                <SelectionAreaItem id="a">a.ts</SelectionAreaItem>
            </SelectionArea>
        );
    }
    mount(
        <FloatingWindow defaultOpen>
            <FloatingWindowContent aria-label="Files">
                <FloatingWindowHeader>
                    <Files />
                </FloatingWindowHeader>
            </FloatingWindowContent>
        </FloatingWindow>,
    );
    const dialog = document.querySelector<HTMLElement>("[role=dialog]")!;
    const item = dialog.querySelector<HTMLElement>("[role=option]")!;

    await click(item);
    expect(item.ariaSelected).toBe("true");
    expect(document.activeElement?.closest("[role=listbox]")).not.toBeNull();

    await press("{Escape}");
    expect(dialog.dataset["state"]).toBe("closed");
});

test("words in the header that can be edited keep their press", async () => {
    mount(
        <FloatingWindow
            defaultOpen
            defaultPosition={{ x: 40, y: 50 }}
            defaultSize={{ width: 250, height: 200 }}
        >
            <FloatingWindowContent aria-label="Notes">
                <FloatingWindowHeader>
                    <h2 contentEditable suppressContentEditableWarning>
                        Theme notes
                    </h2>
                </FloatingWindowHeader>
            </FloatingWindowContent>
        </FloatingWindow>,
    );
    const dialog = document.querySelector<HTMLElement>("[role=dialog]")!;
    const words = dialog.querySelector("h2")!;

    await click(words);
    expect(document.activeElement).toBe(words);

    await dragBy(words, 40, 40);
    expect(dialog.style.insetInlineStart).toBe("40px");
});
