import { act, useState } from "react";
import { expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import { SelectionArea, SelectionAreaItem } from "../selection-area.js";

test("a ref of the caller gets the listbox", () => {
    const ref = { current: null as HTMLDivElement | null };
    const { host } = mount(
        <SelectionArea
            ref={ref}
            label="Files"
            picked={[]}
            onPickedChange={() => {}}
        />,
    );

    expect(ref.current).toBe(host.querySelector("[role=listbox]"));
});

test("a drag shows its rectangle inside the area, until it ends", () => {
    const { host } = mount(
        <SelectionArea
            label="Files"
            picked={[]}
            onPickedChange={() => {}}
            style={{
                position: "fixed",
                left: 10,
                top: 10,
                width: 200,
                height: 100,
                boxSizing: "border-box",
                border: "2px solid",
                overflow: "auto",
            }}
        >
            <SelectionAreaItem id="a" style={{ height: 300 }}>
                A
            </SelectionAreaItem>
        </SelectionArea>,
    );
    const region = host.querySelector("[role=listbox]") as HTMLElement;
    const box = region.querySelector("[data-slot=selection-area-box]") as HTMLElement;
    // The tests load no stylesheet, so the class does not do this.
    box.style.position = "absolute";
    region.setPointerCapture = () => {};
    /** Sends a pointer event of a mouse whose button is held. */
    const point = (type: string, clientX: number, clientY: number) => {
        region.dispatchEvent(
            new PointerEvent(type, {
                bubbles: true,
                clientX,
                clientY,
                buttons: 1,
                pointerType: "mouse",
            }),
        );
    };
    /** Where the rectangle is, from the inner corner of the area. */
    const place = () => {
        const { left, top, width, height } = box.style;
        return [left, top, width, height].map(parseFloat);
    };

    point("pointerdown", 112, 62);
    point("pointermove", 113, 62);
    expect(box.hidden).toBe(true);
    point("pointermove", 62, 32);
    expect(box.hidden).toBe(false);
    expect(place()).toEqual([50, 20, 50, 30]);

    // Past the corner it stops at the edge, so the area scrolls no further.
    const { scrollHeight } = region;
    point("pointermove", 500, 500);
    expect(place()).toEqual([
        100,
        50,
        region.clientWidth - 100,
        region.clientHeight - 50,
    ]);
    expect(region.scrollHeight).toBe(scrollHeight);

    point("pointerup", 500, 500);
    expect(box.hidden).toBe(true);

    point("pointerdown", 112, 62);
    point("pointermove", 62, 32);
    region.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
    );
    expect(box.hidden).toBe(true);
});

test("the current item has a ring for the keys, and none for the mouse or without focus", async () => {
    const { host } = mount(
        <>
            <SelectionArea label="Files" picked={[]} onPickedChange={() => {}}>
                <SelectionAreaItem id="a">A</SelectionAreaItem>
                <SelectionAreaItem id="b">B</SelectionAreaItem>
            </SelectionArea>
            <button type="button">After</button>
        </>,
    );
    await stylePage();
    /** The outline of the item the keys act on. */
    const ring = (): string =>
        getComputedStyle(host.querySelector("[data-current]") as HTMLElement)
            .outlineStyle;

    await userEvent.click(host.querySelector("[role=option]") as HTMLElement);
    expect(ring()).toBe("none");

    await userEvent.keyboard("{ArrowRight}");
    expect(host.querySelector("[data-current]")?.textContent).toBe("B");
    expect(ring()).toBe("solid");

    await userEvent.tab();
    expect(document.activeElement?.textContent).toBe("After");
    expect(ring()).toBe("none");
});

test("a ref that stays the same is called once", () => {
    const ref = vi.fn();
    const { redraw } = mount(
        <SelectionArea
            ref={ref}
            label="One"
            picked={[]}
            onPickedChange={() => {}}
        />,
    );
    redraw(
        <SelectionArea
            ref={ref}
            label="Two"
            picked={[]}
            onPickedChange={() => {}}
        />,
    );

    expect(ref).toHaveBeenCalledOnce();
});

test("an area that is disabled for a moment goes on from the same item, and the same range", async () => {
    /** An area that keeps its own picked items. */
    function Files({ disabled }: { readonly disabled: boolean }) {
        const [picked, setPicked] = useState<readonly string[]>([]);

        return (
            <SelectionArea
                label="Files"
                picked={picked}
                onPickedChange={setPicked}
                disabled={disabled}
            >
                {["a", "b", "c", "d"].map((id) => (
                    <SelectionAreaItem key={id} id={id}>
                        {id}
                    </SelectionAreaItem>
                ))}
            </SelectionArea>
        );
    }
    const { host, redraw } = mount(<Files disabled={false} />);
    /** Presses keys with the focus where it is. */
    const press = (keys: string) =>
        act(async () => {
            await userEvent.keyboard(keys);
        });
    /** The words of the picked items. */
    const picked = () =>
        [...host.querySelectorAll("[aria-selected=true]")].map(
            (item) => item.textContent,
        );
    await act(async () => {
        await userEvent.tab();
    });
    await press("{ArrowRight}[Space]");
    expect(picked()).toEqual(["b"]);

    redraw(<Files disabled />);
    await press("{ArrowRight}[Space]");
    expect(picked()).toEqual(["b"]);

    redraw(<Files disabled={false} />);
    expect(host.querySelector("[data-current]")?.textContent).toBe("b");
    await press("{ArrowRight}{ArrowRight}{Shift>}[Space]{/Shift}");
    expect(picked()).toEqual(["b", "c", "d"]);
});
