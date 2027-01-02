import { expect, test } from "vitest";
import { placeLayer } from "../place-layer.js";

const base = {
    anchor: { left: 500, top: 100, width: 80, height: 32 },
    layer: { width: 200, height: 120 },
    view: { width: 1024, height: 768 },
};

/** The anchor, somewhere else. */
function at(left: number, top: number) {
    return { anchor: { ...base.anchor, left, top } };
}

test.each([
    [{}, 440, 138, "bottom", 624],
    [{ gap: 0 }, 440, 132, "bottom", 630],
    [{ align: "start" }, 500, 138, "bottom", 624],
    [{ align: "end" }, 380, 138, "bottom", 624],
    [{ align: "start", rightToLeft: true }, 380, 138, "bottom", 624],
    [{ align: "end", rightToLeft: true }, 500, 138, "bottom", 624],
    [{ align: "center", rightToLeft: true }, 440, 138, "bottom", 624],
    // The window edges hold it.
    [{ ...at(0, 100), align: "center" }, 6, 138, "bottom", 624],
    [{ ...at(1000, 100) }, 818, 138, "bottom", 624],
    [{ layer: { width: 2000, height: 120 } }, 6, 138, "bottom", 624],
    // No room on its side: it goes to the other one.
    [{ side: "top" }, 440, 138, "bottom", 624],
    [{ ...at(500, 700) }, 440, 574, "top", 688],
    [{ ...at(500, 400), side: "top" }, 440, 274, "top", 388],
    // Beside the anchor.
    [{ side: "right" }, 586, 56, "right", 756],
    [{ side: "left" }, 294, 56, "left", 756],
    [{ ...at(100, 100), side: "left" }, 186, 56, "right", 756],
    [
        { side: "right", align: "start", rightToLeft: true },
        586,
        100,
        "right",
        756,
    ],
    [{ side: "right", align: "end" }, 586, 12, "right", 756],
] as const)("%o is placed at %i, %i", (change, left, top, side, room) => {
    expect(placeLayer({ ...base, ...change })).toEqual({
        left,
        top,
        side,
        room,
    });
});

test("a layer with room on neither side takes the larger one and is cut to it", () => {
    expect(placeLayer({ ...base, view: { width: 1024, height: 200 } })).toEqual(
        { left: 440, top: 6, side: "top", room: 88 },
    );
});

test("an anchor outside the window leaves no room, never a negative one", () => {
    expect(
        placeLayer({
            ...base,
            ...at(500, 5),
            view: { width: 1024, height: 40 },
            side: "top",
        }),
    ).toEqual({ left: 440, top: 6, side: "top", room: 0 });
    expect(
        placeLayer({
            ...base,
            view: { width: 1024, height: 8 },
            side: "right",
        }).room,
    ).toBe(0);
});

test.each([
    [-200, "bottom"],
    [968, "top"],
] as const)(
    "a tall layer stays in the window when its anchor has scrolled to %i",
    (top, side) => {
        expect(
            placeLayer({
                ...base,
                ...at(500, top),
                layer: { width: 200, height: 3000 },
            }),
        ).toEqual({ left: 440, top: 6, side, room: 756 });
    },
);
