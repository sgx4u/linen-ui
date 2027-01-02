import { act, createRef } from "react";
import { expect, test, vi } from "vitest";
import { mount } from "../../../../tests/mount.js";
import { StickyBox } from "../sticky-box.js";

/** Lets the observer tell what it saw, and React draw it. */
async function drawn(): Promise<void> {
    await act(async () => {
        for (let frame = 0; frame < 3; frame += 1) {
            await new Promise(requestAnimationFrame);
        }
    });
}

test.each([
    { edge: "top", held: 0, margin: 0, from: 300 },
    { edge: "top", held: 64, margin: 0, from: 236 },
    { edge: "top", held: 8, margin: 8, from: 300 },
    { edge: "top", held: 0, margin: 16, from: 316 },
    { edge: "bottom", held: 0, margin: 0, from: 220 },
    { edge: "bottom", held: 64, margin: 0, from: 284 },
    { edge: "bottom", held: 0, margin: 16, from: 220 },
] as const)(
    "at the $edge, held $held pixels inside with a margin of $margin, it is stuck where CSS holds it",
    async ({ edge, held, margin, from }) => {
        const box = createRef<HTMLDivElement>();
        const onStuckChange = vi.fn();
        const { host } = mount(
            <div style={{ height: 100, overflow: "auto" }}>
                <div style={{ height: 300 }} />
                {/* The tests have no CSS of the classes. */}
                <StickyBox
                    ref={box}
                    edge={edge}
                    onStuckChange={onStuckChange}
                    style={{
                        position: "sticky",
                        height: 20,
                        [edge]: held,
                        [edge === "top" ? "marginTop" : "marginBottom"]: margin,
                    }}
                />
                <div style={{ height: 300 }} />
            </div>,
        );
        for (const mark of host.querySelectorAll<HTMLElement>("[aria-hidden]")) {
            mark.style.height = "1px";
            mark.style[edge === "top" ? "marginBottom" : "marginTop"] = "-1px";
        }
        const region = host.firstElementChild as HTMLElement;
        const isStuck = () => box.current?.hasAttribute("data-stuck");
        const [free, stuck] = edge === "top" ? [-3, 3] : [3, -3];

        region.scrollTop = from + free;
        await drawn();
        expect(isStuck()).toBe(false);
        region.scrollTop = from + stuck;
        await drawn();
        expect(isStuck()).toBe(true);
        expect(onStuckChange).toHaveBeenLastCalledWith(true);
    },
);

test("a box that is no longer watched has no mark and does not say it is stuck", async () => {
    const view = (onStuckChange?: () => void) => (
        <div style={{ height: 100, overflow: "auto" }}>
            <StickyBox {...(onStuckChange && { onStuckChange })}>In</StickyBox>
            <div style={{ height: 300 }} />
        </div>
    );
    const { host, redraw } = mount(view(() => undefined));
    const region = host.firstElementChild as HTMLElement;
    const box = host.querySelector("[data-slot=sticky-box]") as HTMLElement;
    region.scrollTop = 50;
    await drawn();
    expect(box.hasAttribute("data-stuck")).toBe(true);

    redraw(view());

    expect(host.querySelector("[aria-hidden]")).toBeNull();
    expect(box.hasAttribute("data-stuck")).toBe(false);
});
