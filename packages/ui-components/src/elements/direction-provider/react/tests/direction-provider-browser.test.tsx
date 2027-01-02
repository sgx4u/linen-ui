import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { draw } from "../../../../tests/core/draw.js";
import { mount } from "../../../../tests/mount.js";
import { Icon } from "../../../icon/react/icon.js";
import { Portal } from "../../../portal/react/portal.js";
import { Toaster } from "../../../toast/react/toaster.js";
import { DirectionProvider, useDirection } from "../direction-provider.js";

test("what is in it reads in its direction, and it has no box of its own", () => {
    const { host } = mount(
        <DirectionProvider dir="rtl">
            <p>In</p>
            <DirectionProvider>
                <i>Back</i>
            </DirectionProvider>
        </DirectionProvider>,
    );

    const directionOf = (query: string): string =>
        getComputedStyle(host.querySelector(query) as Element).direction;
    expect(directionOf("p")).toBe("rtl");
    expect(directionOf("i")).toBe("ltr");
});

test.each([
    [["rtl"], "-1 1"],
    [["ltr", "rtl"], "-1 1"],
    [["rtl", "ltr"], "none"],
    [["ltr", "rtl", "ltr"], "none"],
] as const)(
    "the nearest direction of %j draws an arrow",
    (directions, scale) => {
        const nested = directions.reduceRight(
            (children, direction) => (
                <DirectionProvider dir={direction}>
                    {children}
                </DirectionProvider>
            ),
            <Icon name="chevron-right" data-target="" />,
        );

        expect(getComputedStyle(draw(renderToStaticMarkup(nested))).scale).toBe(
            scale,
        );
    },
);

test("a Portal and a Toaster take the direction along", () => {
    mount(
        <DirectionProvider dir="rtl">
            <Portal>
                <i id="away" />
            </Portal>
            <Toaster />
        </DirectionProvider>,
    );

    for (const query of ["#away", "[data-slot=toaster]"]) {
        const drawn = document.querySelector(query) as Element;
        expect(getComputedStyle(drawn).direction).toBe("rtl");
    }
});

test("useDirection gives the nearest direction, and undefined with no provider", () => {
    /** Writes the direction it reads. */
    function Reader() {
        return <i>{String(useDirection())}</i>;
    }
    const { host } = mount(
        <div dir="rtl">
            <Reader />
            <DirectionProvider dir="rtl">
                <Reader />
                <DirectionProvider>
                    <Reader />
                </DirectionProvider>
            </DirectionProvider>
        </div>,
    );

    expect(
        [...host.querySelectorAll("i")].map(({ textContent }) => textContent),
    ).toEqual(["undefined", "rtl", "ltr"]);
});
