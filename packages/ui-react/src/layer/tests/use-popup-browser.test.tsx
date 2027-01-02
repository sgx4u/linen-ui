import { memo, useState, type ReactElement, type ReactNode } from "react";
import { expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { Dialog } from "@linen-ui/components/elements/dialog/react/dialog";
import {
    DialogContent,
    DialogTitle,
} from "@linen-ui/components/elements/dialog/react/dialog-parts";
import { mount } from "@linen-ui/components/tests/mount";
import { usePopup } from "../use-popup.js";

/** A layer with a button that has no anchor until told to, to probe the hook. */
function Probe({
    open,
    anchored = true,
    drawn = true,
    opener,
    onClose,
    onShow,
    ...closing
}: {
    readonly open: boolean;
    readonly anchored?: boolean;
    readonly drawn?: boolean;
    readonly opener?: HTMLElement | null | undefined;
    readonly onClose?: (() => void) | undefined;
    readonly onShow?: ((layer: HTMLElement) => void) | undefined;
    readonly closeOnEscape?: boolean;
    readonly closeOnClickOutside?: boolean;
    readonly locksScroll?: boolean;
}): ReactElement {
    const [button, setButton] = useState<HTMLElement | null>(null);
    const popup = usePopup({
        open,
        anchor: anchored ? button : null,
        ...(opener === undefined ? {} : { opener }),
        onClose,
        onShow,
        ...closing,
    });

    return (
        <>
            <button type="button" ref={setButton}>
                Anchor
            </button>
            {popup.mounted && drawn && (
                <div {...popup.props} data-testid="layer">
                    <button type="button">Inside</button>
                </div>
            )}
        </>
    );
}

/** The layer on the page, or `null` when none is drawn. */
const layerOf = (): HTMLElement | null =>
    document.querySelector("[data-testid=layer]");

test("a layer is drawn while open, shown as a popover and placed, then leaves", async () => {
    const onShow = vi.fn();
    const { redraw } = mount(<Probe open={false} onShow={onShow} />);

    expect(layerOf()).toBeNull();

    redraw(<Probe open onShow={onShow} />);
    await expect.poll(() => onShow.mock.calls.length).toBe(1);
    expect(onShow).toHaveBeenLastCalledWith(layerOf());
    expect(layerOf()?.matches(":popover-open")).toBe(true);
    expect(layerOf()?.getAttribute("popover")).toBe("manual");
    expect(layerOf()?.dataset["side"]).toBe("bottom");

    redraw(<Probe open={false} onShow={onShow} />);
    await expect.poll(layerOf).toBeNull();
});

test("without an anchor the layer is shown but not placed", () => {
    mount(<Probe open anchored={false} />);

    expect(layerOf()?.matches(":popover-open")).toBe(true);
    expect(layerOf()?.dataset["side"]).toBeUndefined();
});

test("a layer closed before it is shown does not move focus", async () => {
    const onShow = vi.fn();

    /** Opens and closes within the same tick. */
    function Flash(): ReactElement {
        const [open, setOpen] = useState(true);
        const popup = usePopup({ open, anchor: null, onShow });
        if (popup.layer !== null && open) setOpen(false);

        return popup.mounted ? <div {...popup.props}>Flash</div> : <></>;
    }
    mount(<Flash />);
    await new Promise((resolve) => setTimeout(resolve, 20));

    expect(onShow).not.toHaveBeenCalled();
});

test("a layer taken off the page while open is let go of", async () => {
    const onClose = vi.fn();
    const { redraw } = mount(<Probe open onClose={onClose} />);

    redraw(<Probe open drawn={false} onClose={onClose} />);
    expect(layerOf()).toBeNull();
    await userEvent.keyboard("{Escape}");
    expect(onClose).not.toHaveBeenCalled();
});

test("closing returns focus to the opener, and without one to where it was", async () => {
    const other = document.createElement("button");
    document.body.append(other);
    other.focus();

    const { redraw } = mount(<Probe open opener={null} />);
    layerOf()?.querySelector("button")?.focus();
    redraw(<Probe open={false} opener={null} />);
    expect(document.activeElement).toBe(other);
    await expect.poll(layerOf).toBeNull();

    const opener = document.createElement("button");
    document.body.append(opener);
    redraw(<Probe open opener={opener} />);
    layerOf()?.querySelector("button")?.focus();
    redraw(<Probe open={false} opener={opener} />);
    expect(document.activeElement).toBe(opener);

    other.remove();
    opener.remove();
});

test("a parent that keeps the layer open is asked again each time", async () => {
    const onClose = vi.fn();
    const opener = document.createElement("button");
    document.body.append(opener);
    mount(<Probe open opener={opener} onClose={onClose} />);

    await userEvent.keyboard("{Escape}");
    await userEvent.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledTimes(2);
    await userEvent.click(opener);
    expect(onClose).toHaveBeenCalledTimes(2);
    opener.remove();
});

test("Escape and a press outside can each be told not to close it", async () => {
    const onClose = vi.fn();
    const outside = document.createElement("button");
    outside.textContent = "Outside";
    document.body.append(outside);
    const { redraw } = mount(
        <Probe open onClose={onClose} closeOnEscape={false} />,
    );
    await userEvent.keyboard("{Escape}");
    expect(onClose).not.toHaveBeenCalled();
    await userEvent.click(outside);
    expect(onClose).toHaveBeenCalledOnce();

    redraw(<Probe open onClose={onClose} closeOnClickOutside={false} />);
    await userEvent.click(outside);
    expect(onClose).toHaveBeenCalledOnce();
    await userEvent.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledTimes(2);
    outside.remove();
});

test("a layer that locks the scroll holds the page and the boxes around its anchor still while open", () => {
    const { host, redraw } = mount(<Probe open />);
    host.style.overflow = "auto";
    /** The overflow of the page and of the box. */
    const held = () => [
        document.documentElement.style.overflow,
        host.style.overflow,
    ];

    expect(held()).toEqual(["", "auto"]);
    redraw(<Probe open locksScroll />);
    expect(held()).toEqual(["hidden", "hidden"]);
    redraw(<Probe open={false} locksScroll />);
    expect(held()).toEqual(["", "auto"]);
});

test("without an opener, a press on the anchor is not one outside", async () => {
    const onClose = vi.fn();
    const outside = document.createElement("button");
    document.body.append(outside);
    outside.textContent = "Outside";
    mount(<Probe open onClose={onClose} />);
    const anchor = [...document.querySelectorAll("button")].find(
        ({ textContent }) => textContent === "Anchor",
    );
    if (anchor === undefined) throw new Error("no anchor");

    await userEvent.click(anchor);
    expect(onClose).not.toHaveBeenCalled();
    await userEvent.click(outside);
    expect(onClose).toHaveBeenCalledOnce();
    outside.remove();
});

test("a press on the label of the button closes the layer, and its click does not open it again", async () => {
    const onChange = vi.fn();

    /** A button that opens and closes a layer, with a label. */
    function Labelled(): ReactElement {
        const [open, setOpen] = useState(false);
        const [button, setButton] = useState<HTMLElement | null>(null);
        /** Keeps whether the layer is open, and tells the test. */
        const change = (next: boolean): void => {
            onChange(next);
            setOpen(next);
        };
        const popup = usePopup({
            open,
            anchor: button,
            onClose: () => {
                change(false);
            },
        });

        return (
            <>
                <label htmlFor="labelled">Plan</label>
                <button
                    id="labelled"
                    type="button"
                    ref={setButton}
                    onClick={() => {
                        change(!open);
                    }}
                >
                    Free
                </button>
                {popup.mounted && <div {...popup.props}>List</div>}
            </>
        );
    }
    const { host } = mount(<Labelled />);
    const label = host.querySelector("label") as HTMLElement;

    await userEvent.click(label);
    expect(onChange.mock.calls).toEqual([[true]]);
    await userEvent.click(label);
    expect(onChange.mock.calls).toEqual([[true], [false]]);
});

test("a closed layer stays on the page until it has faded out", async () => {
    let fade: Animation | undefined;
    /** Gives the layer an animation that ends only when the test says so. */
    const onShow = (layer: HTMLElement): void => {
        fade = layer.animate([{ opacity: 0 }, { opacity: 1 }], 60_000);
    };
    const { redraw } = mount(<Probe open onShow={onShow} />);
    await expect.poll(() => fade).toBeDefined();

    redraw(<Probe open={false} onShow={onShow} />);
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(layerOf()).not.toBeNull();

    fade?.finish();
    await expect.poll(layerOf).toBeNull();
});

test("a layer grows out of the point of a press, and of the middle for a key", async () => {
    const { host, redraw } = mount(<Probe open={false} />);
    const anchor = host.querySelector("button") as HTMLElement;
    /** Opens the layer, gives the point from the top left of the anchor, and closes it. */
    const pointAfter = async (event?: Event): Promise<number[]> => {
        if (event) anchor.dispatchEvent(event);
        redraw(<Probe open />);
        const { style } = layerOf() as HTMLElement;
        const [x = 0, y = 0] = style
            .getPropertyValue("--origin")
            .split(" ")
            .map(parseFloat);
        const box = anchor.getBoundingClientRect();
        const point = [
            parseFloat(style.left) + x - box.left,
            parseFloat(style.top) + y - box.top,
        ];
        redraw(<Probe open={false} />);
        await expect.poll(layerOf).toBeNull();

        return point.map(Math.round);
    };
    const { left, top, width, height } = anchor.getBoundingClientRect();
    const middle = [width / 2, height / 2].map(Math.round);
    const press = (): Event =>
        new PointerEvent("pointerdown", {
            clientX: left + 3,
            clientY: top + 4,
        });

    expect(await pointAfter(press())).toEqual([3, 4]);
    // The next one opens by itself, and has no press of its own.
    expect(await pointAfter()).toEqual(middle);
    anchor.dispatchEvent(press());
    expect(await pointAfter(new KeyboardEvent("keydown"))).toEqual(middle);
});

/** A layer around `children`, and its opener, which counts the clicks on it. */
function Opened({
    onOpener,
    children,
}: {
    readonly onOpener: () => void;
    readonly children: ReactNode;
}): ReactElement {
    const popup = usePopup({ open: true, anchor: null });

    return (
        <>
            <button type="button" onClick={onOpener}>
                Open
            </button>
            <div {...popup.props}>{children}</div>
        </>
    );
}

test("in a label, a click in the layer is not one on the opener", async () => {
    const onOpener = vi.fn();
    const prevented: boolean[] = [];
    const { host } = mount(
        <label>
            Country
            <Opened onOpener={onOpener}>
                <p
                    onClick={(event) => {
                        prevented.push(event.defaultPrevented);
                    }}
                >
                    India
                </p>
                <input type="checkbox" />
            </Opened>
        </label>,
    );
    const box = host.querySelector("input") as HTMLInputElement;

    await userEvent.click(host.querySelector("p") as HTMLElement);
    expect(onOpener).not.toHaveBeenCalled();
    // The handlers of the layer still see a click that nobody prevented.
    expect(prevented).toEqual([false]);

    await userEvent.click(box);
    expect(box.checked).toBe(true);
    expect(onOpener).not.toHaveBeenCalled();
});

test("in a link, a click in the layer does not follow it, and a link in the layer works", async () => {
    const before = location.hash;
    const { host } = mount(
        <a href="#around">
            <Opened onOpener={() => {}}>
                <p>India</p>
                <span data-testid="place" />
            </Opened>
        </a>,
    );
    // React warns about a link in a link, which the page can still hold.
    const inside = document.createElement("a");
    inside.href = "#inside";
    inside.textContent = "Map";
    host.querySelector("[data-testid=place]")?.append(inside);

    await userEvent.click(host.querySelector("p") as HTMLElement);
    expect(location.hash).toBe(before);

    await userEvent.click(inside);
    expect(location.hash).toBe("#inside");
    history.replaceState(
        null,
        "",
        before || location.pathname + location.search,
    );
});

test("a click in the layer that the page stops leaves the next click alone", async () => {
    const { host } = mount(
        <label>
            <Opened onOpener={() => {}}>
                <p
                    onClick={(event) => {
                        event.stopPropagation();
                    }}
                >
                    India
                </p>
                <input type="checkbox" />
            </Opened>
        </label>,
    );
    const box = host.querySelector("input") as HTMLInputElement;

    (host.querySelector("p") as HTMLElement).click();
    await userEvent.click(box);
    expect(box.checked).toBe(true);
});

test("a label in the layer works, with and without a label around the layer", async () => {
    const onOpener = vi.fn();
    const layer = (
        <Opened onOpener={onOpener}>
            <label htmlFor="only">Only open</label>
            <input id="only" type="checkbox" />
        </Opened>
    );
    const { host, redraw } = mount(layer);
    /** Clicks the label in the layer, and tells whether its box is checked. */
    const isChecked = async (): Promise<boolean> => {
        await userEvent.click(
            host.querySelector("label[for=only]") as HTMLElement,
        );

        return (host.querySelector("input") as HTMLInputElement).checked;
    };

    expect(await isChecked()).toBe(true);
    redraw(<label>Country {layer}</label>);
    expect(await isChecked()).toBe(true);
    expect(onOpener).not.toHaveBeenCalled();
});

test("a click that makes another one in the layer still does not reach the label around it", async () => {
    const onOpener = vi.fn();
    const { host } = mount(
        <label>
            Country
            <Opened onOpener={onOpener}>
                <div
                    data-testid="row"
                    onClick={() => {
                        host.querySelector<HTMLElement>("input")?.click();
                    }}
                >
                    Row
                </div>
                <input type="checkbox" />
            </Opened>
        </label>,
    );
    await userEvent.click(
        host.querySelector("[data-testid=row]") as HTMLElement,
    );

    expect(host.querySelector("input")?.checked).toBe(true);
    expect(onOpener).not.toHaveBeenCalled();
});

/** A row with an open layer that is not drawn again when its list is. */
const Row = memo(function Row({
    name,
    onClose,
}: {
    readonly name: string;
    readonly onClose: () => void;
}): ReactElement {
    const [button, setButton] = useState<HTMLElement | null>(null);
    const popup = usePopup({
        open: true,
        anchor: button,
        side: "right",
        onClose,
        onShow: (layer) => {
            layer.querySelector("input")?.focus();
        },
    });

    return (
        <li style={{ height: 40 }}>
            <button type="button" ref={setButton}>
                {name}
            </button>
            <div {...popup.props} data-testid="layer" style={{ margin: 0 }}>
                <input aria-label="First" />
                <input aria-label="Second" />
            </div>
        </li>
    );
});

test("a layer whose row moves in its list stays shown beside its anchor, and keeps the focus", async () => {
    const onClose = vi.fn();
    const list = (names: readonly string[]): ReactElement => (
        <>
            <ul>
                {names.map((name) =>
                    name === "Open" ? (
                        <Row key={name} name={name} onClose={onClose} />
                    ) : (
                        <li key={name} style={{ height: 40 }}>
                            {name}
                        </li>
                    ),
                )}
            </ul>
            <input aria-label="Outside" />
        </>
    );
    const { host, redraw } = mount(list(["Open", "b", "c"]));
    const layer = layerOf() as HTMLElement;
    const field = (name: string): HTMLElement =>
        host.querySelector(`[aria-label=${name}]`) as HTMLElement;
    await expect.poll(() => document.activeElement).toBe(field("First"));
    field("Second").focus();
    const top = layer.getBoundingClientRect().top;

    // React moves the row that is drawn before one it was after.
    redraw(list(["b", "c", "Open"]));
    await expect.poll(() => layer.matches(":popover-open")).toBe(true);
    expect(layer.getBoundingClientRect().top).toBe(top + 80);
    expect(document.activeElement).toBe(field("Second"));
    expect(onClose).not.toHaveBeenCalled();

    // Focus that is somewhere else stays there.
    field("Outside").focus();
    expect(onClose).toHaveBeenCalledOnce();
    redraw(list(["Open", "b", "c"]));
    redraw(list(["b", "Open", "c"]));
    await expect.poll(() => layer.matches(":popover-open")).toBe(true);
    expect(layer.getBoundingClientRect().top).toBe(top + 40);
    expect(document.activeElement).toBe(field("Outside"));
});

test("a layer without an anchor is shown again after it has moved", async () => {
    /** One layer, and a word before or after it. */
    const list = (keys: readonly string[]): ReactElement => (
        <div>
            {keys.map((key) =>
                key === "layer" ? (
                    <Opened key={key} onOpener={() => {}}>
                        <p data-testid="words">Words</p>
                    </Opened>
                ) : (
                    <p key={key}>{key}</p>
                ),
            )}
        </div>
    );
    const { host, redraw } = mount(list(["layer", "b"]));
    const isShown = (): boolean | undefined =>
        host
            .querySelector("[data-testid=words]")
            ?.parentElement?.matches(":popover-open");
    expect(isShown()).toBe(true);

    redraw(list(["b", "layer"]));
    await expect.poll(isShown).toBe(true);
});

/** A button that opens a layer with a field, which takes the focus. */
const Opener = memo(function Opener({
    onClose,
}: {
    readonly onClose: () => void;
}): ReactElement {
    const [open, setOpen] = useState(false);
    const [button, setButton] = useState<HTMLElement | null>(null);
    const popup = usePopup({
        open,
        anchor: button,
        onClose: () => {
            onClose();
            setOpen(false);
        },
        onShow: (layer) => {
            layer.querySelector("input")?.focus();
        },
    });

    return (
        <>
            <button
                type="button"
                data-testid="opener"
                ref={setButton}
                onClick={() => {
                    setOpen(true);
                }}
            >
                Filters
            </button>
            {popup.mounted && (
                <div {...popup.props} data-testid="layer">
                    <input aria-label="Name" />
                </div>
            )}
        </>
    );
});

test("a layer with the focus closes when it moves together with the modal Dialog it was opened in", async () => {
    const onClose = vi.fn();
    /** Rows in this order, one of them with an open Dialog in it. */
    const list = (keys: readonly string[]): ReactElement => (
        <ul>
            {keys.map((key) => (
                <li key={key}>
                    {key === "dialog" && (
                        <Dialog open>
                            <DialogContent>
                                <DialogTitle>Rename</DialogTitle>
                                <Opener onClose={onClose} />
                            </DialogContent>
                        </Dialog>
                    )}
                </li>
            ))}
        </ul>
    );
    const { host, redraw } = mount(list(["dialog", "b"]));
    const opener = host.querySelector("[data-testid=opener]") as HTMLElement;
    await userEvent.click(opener);
    await expect
        .poll(() => document.activeElement)
        .toBe(host.querySelector("[aria-label=Name]"));

    redraw(list(["b", "dialog"]));
    await expect.poll(layerOf).toBeNull();
    expect(onClose).toHaveBeenCalledOnce();
    expect(document.activeElement).toBe(opener);
    expect(host.querySelector("dialog")?.matches(":modal")).toBe(true);
});
