import { expect, onTestFinished, test } from "vitest";
import { page } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import { Grid } from "../grid.js";

test("the columns change at the widths of the theme, and a class of the app wins", async () => {
    const { innerWidth: width, innerHeight: height } = window;
    onTestFinished(() => page.viewport(width, height));
    mount(
        <>
            <Grid columns="4" />
            <Grid columns="4" className="laptop:grid-cols-5" />
            <Grid columns="4" className="lg:grid-cols-5" />
        </>,
    );
    await stylePage();
    /** How many columns each Grid has. */
    const columns = (): number[] =>
        [...document.querySelectorAll(".grid")].map(
            (grid) =>
                getComputedStyle(grid).gridTemplateColumns.split(" ").length,
        );

    for (const [at, expected] of [
        [575, [1, 1, 1]],
        [576, [2, 2, 2]],
        [1023, [2, 2, 2]],
        [1024, [4, 5, 5]],
    ] as const) {
        await page.viewport(at, height);
        expect(columns()).toEqual(expected);
    }
});
