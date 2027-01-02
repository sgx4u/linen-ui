import { expect, test } from "vitest";
import { draw } from "../../../../tests/core/draw.js";
import { inputClassName, inputProps } from "../input-definition.js";

test.each([
    ["xs", 28],
    ["sm", 32],
    ["md", 40],
    ["lg", 48],
    ["xl", 56],
] as const)(
    "at %s a field is %i pixels high with a border of 1 pixel, whatever its look",
    (size, height) => {
        for (const variant of inputProps.variant.values) {
            for (const state of inputProps.state.values) {
                const field = draw(
                    `<input data-target class="${inputClassName({ variant, size, state })}">`,
                );
                const look = `${variant} ${state}`;

                expect(getComputedStyle(field).borderWidth, look).toBe("1px");
                expect(field.offsetHeight, look).toBe(height);
            }
        }
    },
);
