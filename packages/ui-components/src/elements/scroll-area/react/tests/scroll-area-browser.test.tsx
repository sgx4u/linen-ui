import { act } from "react";
import { expect, onTestFinished, test, vi } from "vitest";
import { cdp } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import { ScrollArea } from "../scroll-area.js";
import { ScrollAreaHint } from "../scroll-area-hint.js";

test("a ref of the caller gets the region that scrolls", () => {
    const ref = { current: null as HTMLDivElement | null };
    const { host } = mount(<ScrollArea ref={ref} label="Log" />);

    expect(ref.current).toBe(host.querySelector("[role=region]"));
});

test("for a reader who wants less motion a hint jumps, though it is asked to glide", () => {
    const match = window.matchMedia.bind(window);
    const spy = vi
        .spyOn(window, "matchMedia")
        .mockImplementation((query) =>
            match(query.includes("reduced-motion") ? "all" : query),
        );
    const box = document.createElement("div");
    const scrollBy = vi.spyOn(box, "scrollBy");
    const { host } = mount(
        <ScrollAreaHint edge="bottom" behavior="smooth" region={() => box} />,
    );

    host.querySelector("button")?.click();

    expect(scrollBy).toHaveBeenCalledWith(
        expect.objectContaining({ behavior: "auto" }),
    );
    spy.mockRestore();
});

test("a ref that stays the same is called once", () => {
    const ref = vi.fn();
    const { redraw } = mount(<ScrollArea ref={ref} label="One" />);
    redraw(<ScrollArea ref={ref} label="Two" />);

    expect(ref).toHaveBeenCalledOnce();
});

test("beside something taller the hints stay over the region", async () => {
    const { host } = mount(
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr" }}>
            <ScrollArea label="Log" height={200} hints>
                <div style={{ height: 900 }} />
            </ScrollArea>
            <div style={{ height: 500 }} />
        </div>,
    );
    await stylePage();
    const region = host.querySelector("[role=region]") as HTMLElement;
    const bottom = (): number =>
        host
            .querySelector("[data-slot=scroll-area-hint]")
            ?.getBoundingClientRect().bottom as number;

    expect(region.offsetHeight).toBe(200);
    await vi.waitFor(() => {
        expect(bottom()).toBe(region.getBoundingClientRect().bottom);
    });
});

test("the wheel over a fade scrolls the region and not the page", async () => {
    const { host } = mount(
        <div style={{ height: 200 }}>
            <ScrollArea label="Log" hints>
                <div style={{ height: 900 }} />
            </ScrollArea>
        </div>,
    );
    await stylePage();
    const fade = await vi.waitFor(() => {
        const found = host.querySelector("[data-slot=scroll-area-hint]");
        expect(found).not.toBeNull();

        return found as HTMLElement;
    });
    const turn = new WheelEvent("wheel", {
        deltaY: 50,
        bubbles: true,
        cancelable: true,
    });
    act(() => {
        fade.dispatchEvent(turn);
    });

    expect(turn.defaultPrevented).toBe(true);
    expect(host.querySelector("[role=region]")?.scrollTop).toBe(50);
});

test.each([
    { orientation: "vertical", dir: "ltr" },
    { orientation: "horizontal", dir: "ltr" },
    { orientation: "horizontal", dir: "rtl" },
] as const)(
    "on a touch screen a finger on a fade scrolls a $orientation region, $dir, and a tap there reaches the content",
    async ({ orientation, dir }) => {
        const session = cdp() as unknown as {
            send: (method: string, params: object) => Promise<unknown>;
        };
        /** Makes the screen a touch screen, or no longer. */
        const touch = (enabled: boolean): Promise<unknown> =>
            session.send("Emulation.setTouchEmulationEnabled", { enabled });
        const onClick = vi.fn();
        const { host } = mount(
            <div dir={dir} style={{ width: 200, height: 200 }}>
                <ScrollArea label="Log" orientation={orientation} hints>
                    <button
                        type="button"
                        style={{ width: 900, height: 900 }}
                        onClick={onClick}
                    />
                </ScrollArea>
            </div>,
        );
        await stylePage();
        const region = host.querySelector("[role=region]") as HTMLElement;
        const fade = await vi.waitFor(() => {
            const found = host.querySelector("[data-slot=scroll-area-hint]");
            expect(found).not.toBeNull();

            return found as HTMLElement;
        });
        const { left, top, width, height } = fade.getBoundingClientRect();
        const x = left + width / 2;
        const y = top + height / 2;
        /** What the pointer reaches at the middle of the fade. */
        const reached = () =>
            document.elementFromPoint(x, y)?.closest("button");
        expect(reached()).toBe(fade);

        onTestFinished(async () => {
            await touch(false);
        });
        await touch(true);
        expect(matchMedia("(pointer: coarse)").matches).toBe(true);
        // The session counts from the corner of the window, not of the test.
        const frame = (window.frameElement as Element).getBoundingClientRect();
        const scale = frame.width / window.innerWidth;
        const isDown = orientation === "vertical";
        const way = dir === "rtl" ? 1 : -1;
        /** Sends one event of a finger that has moved this far. */
        const finger = (type: string, moved?: number): Promise<unknown> =>
            session.send("Input.dispatchTouchEvent", {
                type,
                touchPoints:
                    moved === undefined
                        ? []
                        : [
                              {
                                  x:
                                      frame.left +
                                      (x + (isDown ? 0 : moved * way)) * scale,
                                  y:
                                      frame.top +
                                      (y + (isDown ? -moved : 0)) * scale,
                              },
                          ],
            });

        await finger("touchStart", 0);
        await finger("touchEnd");
        await vi.waitFor(() => {
            expect(onClick).toHaveBeenCalledOnce();
        });
        expect(region.scrollTop + Math.abs(region.scrollLeft)).toBe(0);

        await finger("touchStart", 0);
        for (const moved of [20, 40, 60, 80]) await finger("touchMove", moved);
        // A finger that rests before it lifts leaves no glide. The browser
        // ignores the tap of the next test while a glide still runs.
        await new Promise((resolve) => setTimeout(resolve, 150));
        await finger("touchMove", 80);
        await finger("touchEnd");
        await vi.waitFor(() => {
            expect(
                isDown ? region.scrollTop : Math.abs(region.scrollLeft),
            ).toBeGreaterThan(20);
        });
        expect(onClick).toHaveBeenCalledOnce();
    },
);
