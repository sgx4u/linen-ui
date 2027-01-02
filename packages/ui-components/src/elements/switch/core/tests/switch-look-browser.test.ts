import { expect, onTestFinished, test } from "vitest";
import { cdp } from "vitest/browser";
import { draw } from "../../../../tests/core/draw.js";
import {
    switchClassName,
    switchProps,
    type SwitchSizeType,
} from "../switch-definition.js";

/** The start and the end edge of the thumb, from the start of the Switch. */
function edges(input: HTMLInputElement): readonly [number, number] {
    const { left, right } = getComputedStyle(input, "::before");

    return [
        Number.parseFloat(left),
        input.offsetWidth - Number.parseFloat(right),
    ];
}

/** Draws a Switch with a soft thumb. */
function squash(size: SwitchSizeType): HTMLInputElement {
    return draw(
        `<input data-target type="checkbox" class="${switchClassName({ variant: "squash", size, state: "none" })}">`,
    ) as HTMLInputElement;
}

test.each(switchProps.size.values)(
    "a squash thumb of %s is round at both ends",
    (size) => {
        const input = squash(size);
        const width = input.offsetWidth;
        const thumb = input.offsetHeight - 4;

        expect(edges(input)).toEqual([2, 2 + thumb]);
        input.checked = true;
        for (const move of input.getAnimations({ subtree: true }))
            move.finish();
        expect(edges(input)).toEqual([width - 2 - thumb, width - 2]);
    },
);

test("on the way it is longer than it is high, and the front leads both ways", () => {
    const input = squash("md");
    const thumb = input.offsetHeight - 4;
    /** Stops every transition after 80 milliseconds, and measures the thumb. */
    const partly = (): readonly [number, number] => {
        getComputedStyle(input, "::before").left;
        for (const move of input.getAnimations({ subtree: true })) {
            move.pause();
            move.currentTime = 80;
        }

        return edges(input);
    };

    input.checked = true;
    const [start, end] = partly();
    expect(start).toBe(2);
    expect(end - start).toBeGreaterThan(thumb + 4);

    for (const move of input.getAnimations({ subtree: true })) move.finish();
    input.checked = false;
    const back = partly();
    expect(back[1]).toBe(input.offsetWidth - 2);
    expect(back[1] - back[0]).toBeGreaterThan(thumb + 4);
});

test.each(switchProps.size.values)(
    "a plain thumb of %s slides to the end of a track of any width",
    (size) => {
        const input = draw(
            `<input data-target type="checkbox" class="${switchClassName({ variant: "plain", size, state: "none" })}">`,
        ) as HTMLInputElement;
        /** The margin that moves the thumb. */
        const margin = () =>
            Number.parseFloat(
                getComputedStyle(input, "::before").marginInlineStart,
            );

        for (const width of ["", "120px"]) {
            input.style.width = width;
            input.checked = false;
            for (const move of input.getAnimations({ subtree: true }))
                move.finish();
            expect(margin()).toBe(0);

            input.checked = true;
            const moves = input.getAnimations({ subtree: true });
            expect(moves.length).toBeGreaterThan(0);
            for (const move of moves) move.finish();
            // The track has two pixels around the thumb, which is round.
            expect(margin()).toBe(input.offsetWidth - input.offsetHeight);
        }
    },
);

test.each(switchProps.variant.values)(
    "for a person who asks for less motion the thumb of %s moves at once, both ways",
    async (variant) => {
        const session = cdp() as unknown as {
            send: (method: string, params: object) => Promise<unknown>;
        };
        /** Asks for less motion, or no longer. */
        const reduce = (value: "reduce" | ""): Promise<unknown> =>
            session.send("Emulation.setEmulatedMedia", {
                features: [{ name: "prefers-reduced-motion", value }],
            });
        onTestFinished(async () => {
            await reduce("");
        });
        await reduce("reduce");
        const input = draw(
            `<input data-target type="checkbox" class="${switchClassName({ variant, size: "md", state: "none" })}">`,
        ) as HTMLInputElement;

        for (const checked of [true, false]) {
            getComputedStyle(input, "::before").left;
            input.checked = checked;
            expect(
                input
                    .getAnimations({ subtree: true })
                    .filter(
                        (move) =>
                            (move.effect as KeyframeEffect).pseudoElement ===
                            "::before",
                    ),
            ).toEqual([]);
        }
    },
);
