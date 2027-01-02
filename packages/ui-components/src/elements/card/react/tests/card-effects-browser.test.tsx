import { act } from "react";
import { expect, test } from "vitest";
import { mount } from "../../../../tests/mount.js";
import { Card } from "../card.js";

test("a Card runs the effects it names, and none without a name", () => {
    const { host, redraw } = mount(
        <Card effects={["spotlight", "beam"]}>Theme</Card>,
    );
    const card = host.querySelector("[data-slot=card]") as HTMLElement;
    const layers = (): number =>
        card.querySelectorAll(":scope > [aria-hidden=true]").length;
    expect(layers()).toBe(1);

    act(() => {
        card.dispatchEvent(
            new PointerEvent("pointermove", { clientX: 20, clientY: 20 }),
        );
    });
    expect(layers()).toBe(2);

    redraw(<Card>Theme</Card>);
    expect(layers()).toBe(0);
    expect(card.querySelector("[data-slot=card-effects]")).toBeNull();
});

test("a beam follows the corners when the radius changes", () => {
    /** A Card with a beam, on a page that has the classes of two corners. */
    const draw = (radius: "none" | "xl") => (
        <>
            <style>
                {
                    ".rounded-none{border-radius:0}.rounded-xl{border-radius:12px}"
                }
            </style>
            <Card variant="liquid" radius={radius} effects={["beam"]}>
                Theme
            </Card>
        </>
    );
    const { host, redraw } = mount(draw("xl"));
    const paths = (): string[] =>
        [...host.querySelectorAll("span")]
            .map((one) => one.style.offsetPath)
            .filter((path) => path !== "");
    expect(paths()).toEqual([expect.stringContaining("12px")]);

    redraw(draw("none"));
    expect(paths()).toHaveLength(1);
    expect(paths()[0]).not.toContain("12px");
});
