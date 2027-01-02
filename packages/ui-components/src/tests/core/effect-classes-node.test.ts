import { expect, test } from "vitest";
import { createCompiler, unknownClasses } from "../tailwind.js";

test("the theme has every effect class", async () => {
    expect(
        await unknownClasses([
            "shimmer",
            "shimmer-box",
            "heartbeat",
            "glass",
            "shadow-soft",
            "animate-slide",
        ]),
    ).toEqual([]);
});

test.each(["shimmer", "shimmer-box", "heartbeat"])(
    "%s is still for a reader who asked for less motion",
    async (name) => {
        const css = (await createCompiler()).build([name]);
        const rule = css.slice(css.indexOf(`.${name} {`));

        expect(rule).toMatch(
            /prefers-reduced-motion: reduce\) \{[^}]*animation: none/,
        );
    },
);
