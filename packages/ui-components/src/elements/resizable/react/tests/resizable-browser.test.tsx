import { renderToStaticMarkup } from "react-dom/server";
import { expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { draw } from "../../../../tests/core/draw.js";
import { mount } from "../../../../tests/mount.js";
import { ResizableHandle, ResizablePanel, Resizable } from "../resizable.js";

test("Parts composed by hand resize the first panel, and keep the props of the caller", async () => {
    const onResize = vi.fn();
    const ref = { current: null as HTMLDivElement | null };
    const { host } = mount(
        <Resizable size={30} onResize={onResize} id="split" className="p-9">
            <ResizablePanel className="p-3" style={{ color: "red" }}>
                One
            </ResizablePanel>
            <ResizableHandle aria-label="Resize" ref={ref} className="w-9" />
            <ResizablePanel lang="en">Two</ResizablePanel>
        </Resizable>,
    );
    const handle = host.querySelector("[role=separator]") as HTMLElement;

    expect(ref.current).toBe(handle);
    handle.focus();
    await userEvent.keyboard("{ArrowRight}");

    expect(onResize).toHaveBeenLastCalledWith(31);
    const first = host.querySelector<HTMLElement>(
        `[id="${String(handle.getAttribute("aria-controls"))}"]`,
    );
    expect([first?.style.flexBasis, first?.style.color]).toEqual([
        "31%",
        "red",
    ]);
    expect(handle.className).toContain("w-9");
    expect(host.querySelector("#split")?.className).toContain("p-9");
    expect(host.querySelector("[lang]")?.hasAttribute("style")).toBe(false);
});

test("the buttons beside the handle move it ten percent and stop at the limits", async () => {
    const onResize = vi.fn();
    const { host } = mount(
        <Resizable size={30} min={15} onResize={onResize}>
            <ResizablePanel>One</ResizablePanel>
            <ResizableHandle
                aria-label="Resize"
                stepLabels={["narrower", "wider"]}
            />
            <ResizablePanel>Two</ResizablePanel>
        </Resizable>,
    );
    const handle = host.querySelector("[role=separator]") as HTMLElement;
    const [less, more] = [...host.querySelectorAll("button")] as [
        HTMLButtonElement,
        HTMLButtonElement,
    ];
    expect(less.getAttribute("aria-label")).toBe("Resize, narrower");
    expect(more.getAttribute("aria-label")).toBe("Resize, wider");
    expect([less.tabIndex, more.tabIndex]).toEqual([-1, -1]);

    handle.focus();
    await userEvent.click(more);
    expect(onResize).toHaveBeenLastCalledWith(40);
    // The focus stays on the handle, which is what shows the buttons.
    expect(document.activeElement).toBe(handle);

    for (let press = 0; press < 3; press += 1) await userEvent.click(less);
    expect(onResize).toHaveBeenLastCalledWith(15);
    expect(handle.getAttribute("aria-valuenow")).toBe("15");
    expect([less.disabled, more.disabled]).toEqual([true, false]);
});

test("a button beside the handle gives a size of two decimals, as a drag does", () => {
    const onResize = vi.fn();
    const { host } = mount(
        <Resizable size={1.12} onResize={onResize}>
            <ResizablePanel>One</ResizablePanel>
            <ResizableHandle aria-label="Resize" />
            <ResizablePanel>Two</ResizablePanel>
        </Resizable>,
    );
    host.querySelector<HTMLElement>("[aria-label='Resize, larger']")?.click();

    expect(onResize.mock.calls).toEqual([[11.12]]);
});

test.each(["row", "column"] as const)(
    "the handle of a %s is a thin line with a grip in its middle",
    (direction) => {
        const host = draw(
            renderToStaticMarkup(
                <div data-target style={{ width: 400, height: 200 }}>
                    <Resizable direction={direction}>
                        <ResizablePanel>One</ResizablePanel>
                        <ResizableHandle aria-label="Resize" />
                        <ResizablePanel>Two</ResizablePanel>
                    </Resizable>
                </div>,
            ),
        );
        const line = host
            .querySelector("[data-slot=resizable-handle]")
            ?.getBoundingClientRect() as DOMRect;
        const element = host.querySelector("[data-slot=resizable-grip]") as HTMLElement;
        const grip = element.getBoundingClientRect();

        expect(direction === "row" ? line.width : line.height).toBe(1);
        expect(grip.x + grip.width / 2).toBeCloseTo(line.x + line.width / 2, 0);
        expect(grip.y + grip.height / 2).toBeCloseTo(
            line.y + line.height / 2,
            0,
        );
        // It is above the place to press of the line, so its own cursor shows.
        expect(
            element.contains(
                document.elementFromPoint(grip.x + 2, grip.y + grip.height / 2),
            ),
        ).toBe(true);
    },
);

test("a panel with a key keeps its state when one before it goes", () => {
    const split = (hasFirst: boolean) => (
        <Resizable>
            {hasFirst && <ResizablePanel key="files">Files</ResizablePanel>}
            {hasFirst && <ResizableHandle key="handle" aria-label="Resize" />}
            <ResizablePanel key="editor">
                <input />
            </ResizablePanel>
        </Resizable>
    );
    const { host, redraw } = mount(split(true));
    const input = host.querySelector("input");

    redraw(split(false));

    expect(host.querySelector("input")).toBe(input);
});

test("a ref of the handle that stays the same is called once", () => {
    const ref = vi.fn();
    const split = (label: string) => (
        <Resizable>
            <ResizablePanel>One</ResizablePanel>
            <ResizableHandle aria-label={label} ref={ref} />
            <ResizablePanel>Two</ResizablePanel>
        </Resizable>
    );
    const { redraw } = mount(split("Resize"));
    redraw(split("Move"));

    expect(ref).toHaveBeenCalledOnce();
});
