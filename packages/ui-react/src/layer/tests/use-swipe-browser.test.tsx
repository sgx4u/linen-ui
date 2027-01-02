import { act, useState, type ReactElement } from "react";
import { expect, test, vi } from "vitest";
import { mount } from "@linen-ui/components/tests/mount";
import {
    swipe,
    touch,
    type SwipeStepType,
} from "@linen-ui/components/tests/swipe";
import { useSwipe, type SwipeDirectionType } from "../use-swipe.js";

/** A box of 200 by 200 that is dragged, with a field, a scroller and a layer. */
function Probe({
    directions,
    onSwipe,
    rightToLeft = false,
}: {
    readonly directions: readonly SwipeDirectionType[];
    readonly onSwipe: (direction: SwipeDirectionType) => boolean | void;
    readonly rightToLeft?: boolean;
}): ReactElement {
    const [element, setElement] = useState<HTMLElement | null>(null);
    useSwipe({ element, directions, onSwipe });

    return (
        <div
            ref={setElement}
            data-testid="box"
            dir={rightToLeft ? "rtl" : "ltr"}
            style={{ width: 200, height: 200 }}
        >
            <p>Words</p>
            <input aria-label="Field" />
            <div
                data-testid="scroller"
                style={{ width: 100, height: 50, overflow: "auto" }}
            >
                <div style={{ width: 300, height: 300 }}>Long</div>
            </div>
            <p data-swipe="off">Left alone</p>
            <div popover="manual">Layer</div>
        </div>
    );
}

/** Draws the box and gives its parts. */
function draw(
    directions: readonly SwipeDirectionType[],
    { keeps = false, rightToLeft = false } = {},
) {
    const onSwipe = vi.fn(() => keeps);
    const { host } = mount(
        <Probe
            directions={directions}
            onSwipe={onSwipe}
            rightToLeft={rightToLeft}
        />,
    );
    const find = (selector: string): HTMLElement =>
        host.querySelector(selector) as HTMLElement;

    return {
        onSwipe,
        box: find("[data-testid=box]"),
        words: find("p"),
        field: find("input"),
        scroller: find("[data-testid=scroller]"),
        alone: find("[data-swipe=off]"),
        layer: find("[popover]"),
    };
}

test.each<{ way: SwipeDirectionType; step: SwipeStepType; at: string }>([
    { way: "right", step: [100, 3], at: "100px" },
    { way: "left", step: [-100, 3], at: "-100px" },
    { way: "down", step: [3, 100], at: "0px 100px" },
    { way: "up", step: [3, -100], at: "0px -100px" },
])(
    "a box follows a finger to the $way, and far enough lets it go",
    ({ way, step, at }) => {
        const { box, words, onSwipe } = draw([way]);
        touch(words, "touchstart", [[0, 0]]);
        expect(touch(words, "touchmove", [[1, 1]])).toBe(true);
        expect(box.style.translate).toBe("");
        // The page must not scroll while the finger drags.
        expect(touch(words, "touchmove", [step])).toBe(false);
        expect(box.style.translate).toBe(at);
        expect(box.style.transition).toContain("none");

        touch(words, "touchend");
        expect(onSwipe).toHaveBeenCalledExactlyOnceWith(way);
        expect(box.style.translate).toBe("");
        expect(box.style.transition).toBe("");
    },
);

test("a box that is let go of early goes back, and a throw lets it go", async () => {
    const { box, words, onSwipe } = draw(["right"]);
    await swipe(
        words,
        [
            [10, 0],
            [30, 0],
        ],
        150,
    );
    expect(onSwipe).not.toHaveBeenCalled();
    expect(box.style.translate).toBe("");

    await swipe(words, [
        [10, 0],
        [60, 0],
    ]);
    expect(onSwipe).toHaveBeenCalledExactlyOnceWith("right");
});

test("a box stays where the finger left it when the answer is true", async () => {
    const { box, words } = draw(["right"], { keeps: true });
    await swipe(words, [[120, 0]]);
    expect(box.style.translate).toBe("120px");
});

test("a box is not dragged back past its place", () => {
    const { box, words, onSwipe } = draw(["right"]);
    touch(words, "touchstart", [[0, 0]]);
    touch(words, "touchmove", [[20, 0]]);
    touch(words, "touchmove", [[-150, 0]]);
    expect(box.style.translate).toBe("0px");
    touch(words, "touchend");
    expect(onSwipe).not.toHaveBeenCalled();
});

test("a finger that is taken away by the system drags nothing away", () => {
    const { box, words, onSwipe } = draw(["right"]);
    touch(words, "touchstart", [[0, 0]]);
    touch(words, "touchmove", [[150, 0]]);
    touch(words, "touchcancel");
    touch(words, "touchend");
    expect(box.style.translate).toBe("");
    expect(onSwipe).not.toHaveBeenCalled();
});

test("another direction, two fingers, a field, a box that is left alone and a layer inside do not drag the box", async () => {
    const { box, words, field, alone, layer, onSwipe } = draw(["right"]);
    await swipe(words, [[0, 150]]);
    await swipe(field, [[150, 0]]);
    await swipe(alone, [[150, 0]]);
    await swipe(layer, [[150, 0]]);
    touch(words, "touchstart", [
        [0, 0],
        [50, 0],
    ]);
    touch(words, "touchmove", [[150, 0]]);
    touch(words, "touchend");
    expect(box.style.translate).toBe("");
    expect(onSwipe).not.toHaveBeenCalled();
});

test("a box inside that can still scroll that way scrolls instead", async () => {
    const { scroller, onSwipe } = draw(["left", "right", "up", "down"]);
    scroller.scrollTo(50, 50);
    for (const step of [
        [150, 0],
        [-150, 0],
        [0, 150],
        [0, -150],
    ] as const) {
        await swipe(scroller, [step]);
    }
    expect(onSwipe).not.toHaveBeenCalled();

    scroller.scrollTo(0, 0);
    await swipe(scroller, [[150, 0]]);
    await swipe(scroller, [[0, 150]]);
    scroller.scrollTo(1000, 1000);
    await swipe(scroller, [[-150, 0]]);
    await swipe(scroller, [[0, -150]]);
    expect(onSwipe.mock.calls).toEqual([["right"], ["down"], ["left"], ["up"]]);
});

test("a box that reads right to left scrolls the other way first", async () => {
    const { scroller, onSwipe } = draw(["left", "right"], {
        rightToLeft: true,
    });
    await swipe(scroller, [[150, 0]]);
    expect(onSwipe).not.toHaveBeenCalled();
    await swipe(scroller, [[-150, 0]]);
    expect(onSwipe).toHaveBeenCalledExactlyOnceWith("left");
});

test("a box that is gone is not dragged", () => {
    const { host, redraw } = mount(
        <Probe directions={["right"]} onSwipe={() => undefined} />,
    );
    const box = host.querySelector("[data-testid=box]") as HTMLElement;
    act(() => {
        redraw(null);
    });
    touch(box, "touchstart", [[0, 0]]);
    touch(box, "touchmove", [[150, 0]]);
    expect(box.style.translate).toBe("");
});

test("a second finger puts the element back", () => {
    const { box } = draw(["right"]);
    touch(box, "touchstart", [[0, 0]]);
    touch(box, "touchmove", [[60, 0]]);
    expect(box.style.translate).toBe("60px");

    touch(box, "touchstart", [
        [60, 0],
        [90, 0],
    ]);

    expect(box.style.translate).toBe("");
});
