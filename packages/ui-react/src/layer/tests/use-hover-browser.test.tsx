import { act, useLayoutEffect, type ReactElement } from "react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { mount } from "@linen-ui/components/tests/mount";
import { holdsVisibleFocus, useHover, type HoverType } from "../use-hover.js";
import { useValue } from "../use-value.js";

let hover: HoverType | undefined;

/** A control that reports what `useHover` asks for. */
function Hovered(props: {
    readonly onOpenChange: (open: boolean) => void;
}): ReactElement {
    const given = useHover({
        onOpenChange: props.onOpenChange,
        openDelay: 300,
        closeDelay: 100,
    });

    useLayoutEffect(() => {
        hover = given;
    });

    return <span {...given.handlers}>Save</span>;
}

/** Moves a pointer onto or off the control, as React hears it. */
function move(
    host: HTMLElement,
    type: "pointerover" | "pointerout",
    pointerType = "mouse",
): void {
    host.querySelector("span")?.dispatchEvent(
        new PointerEvent(type, { bubbles: true, pointerType }),
    );
}

beforeEach(() => {
    vi.useFakeTimers();
});
afterEach(() => {
    vi.useRealTimers();
});

test("it asks to open after the wait, and to close after the shorter one", () => {
    const onOpenChange = vi.fn();
    const { host } = mount(<Hovered onOpenChange={onOpenChange} />);

    move(host, "pointerover");
    vi.advanceTimersByTime(299);
    expect(onOpenChange).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(onOpenChange).toHaveBeenLastCalledWith(true);

    move(host, "pointerout");
    vi.advanceTimersByTime(100);
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
});

test("a later move replaces the one that waits, and a touch does nothing", () => {
    const onOpenChange = vi.fn();
    const { host } = mount(<Hovered onOpenChange={onOpenChange} />);

    move(host, "pointerover", "touch");
    move(host, "pointerout", "touch");
    vi.runAllTimers();
    expect(onOpenChange).not.toHaveBeenCalled();

    move(host, "pointerover");
    move(host, "pointerout");
    vi.runAllTimers();
    expect(onOpenChange.mock.calls).toEqual([[false]]);
});

test("ask is at once and drops the wait, and so does taking the control away", () => {
    const onOpenChange = vi.fn();
    const { host, redraw } = mount(<Hovered onOpenChange={onOpenChange} />);

    move(host, "pointerover");
    hover?.ask(false);
    vi.runAllTimers();
    expect(onOpenChange.mock.calls).toEqual([[false]]);

    move(host, "pointerover");
    redraw(null);
    vi.runAllTimers();
    expect(onOpenChange).toHaveBeenCalledOnce();
});

test("a wait that ends asks the parent as it is now, and not as it was", () => {
    const before = vi.fn();
    const now = vi.fn();
    const { host, redraw } = mount(<Hovered onOpenChange={before} />);

    move(host, "pointerover");
    redraw(<Hovered onOpenChange={now} />);
    vi.runAllTimers();

    expect(before).not.toHaveBeenCalled();
    expect(now.mock.calls).toEqual([[true]]);
});

test("a layer that opens while the wait to close runs is closed by it", () => {
    let show: () => void = () => {};
    /** A layer that holds whether it is open itself, as a HoverCard does. */
    function Own(): ReactElement {
        const [open, setOpen] = useValue({
            value: undefined,
            defaultValue: false,
        });
        useLayoutEffect(() => {
            show = () => {
                setOpen(true);
            };
        });

        return (
            <>
                <Hovered onOpenChange={setOpen} />
                {open && <p>Layer</p>}
            </>
        );
    }
    const { host } = mount(<Own />);

    move(host, "pointerout");
    act(() => {
        show();
    });
    expect(host.querySelector("p")).not.toBeNull();
    act(() => {
        vi.advanceTimersByTime(100);
    });
    expect(host.querySelector("p")).toBeNull();
});

test("keyboard focus on or in an element is found, and focus from a press is not", () => {
    const { host } = mount(
        <div tabIndex={-1}>
            <button type="button">Save</button>
        </div>,
    );
    const box = host.querySelector("div") as HTMLElement;
    const button = host.querySelector("button") as HTMLElement;

    expect(holdsVisibleFocus(box)).toBe(false);
    button.focus({ focusVisible: true } as FocusOptions);
    expect(holdsVisibleFocus(button)).toBe(true);
    expect(holdsVisibleFocus(box)).toBe(true);
    button.blur();
    button.focus({ focusVisible: false } as FocusOptions);
    expect(holdsVisibleFocus(box)).toBe(false);
});
