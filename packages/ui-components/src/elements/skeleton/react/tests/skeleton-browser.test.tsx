import { act } from "react";
import { expect, onTestFinished, test } from "vitest";
import { cdp } from "vitest/browser";
import { draw } from "../../../../tests/core/draw.js";
import { mount } from "../../../../tests/mount.js";
import {
    skeletonClassName,
    skeletonHandoffClassName,
    skeletonHandoffPartClassName,
} from "../../core/skeleton-definition.js";
import { Skeleton } from "../skeleton.js";

/** The placeholders on the page. */
const placeholders = (): readonly HTMLElement[] => [
    ...document.querySelectorAll<HTMLElement>("[data-slot=skeleton]"),
];
/** The pieces of content on the page. */
const contents = (): readonly HTMLElement[] => [
    ...document.querySelectorAll<HTMLElement>("[data-slot=skeleton-content]"),
];

/** Puts the CSS of a Skeleton on the page. */
function addStyles(): void {
    draw(
        `<i class="${[
            skeletonClassName({ shape: "line", animation: "pulse" }),
            skeletonHandoffClassName(),
            skeletonHandoffPartClassName("content"),
            skeletonHandoffPartClassName("arriving"),
            skeletonHandoffPartClassName("leaving"),
        ].join(" ")}"></i>`,
    );
}

/** Waits for longer than the fades take. */
async function settle(): Promise<void> {
    await act(async () => {
        await new Promise((resolve) => {
            setTimeout(resolve, 600);
        });
    });
}

/** Two pieces that load together. */
const pair = (loading: boolean) => (
    <>
        <Skeleton loading={loading}>Tea</Skeleton>
        <Skeleton loading={loading}>Cake</Skeleton>
    </>
);

test("each one fades into its content, after the one before it", async () => {
    addStyles();
    const { host, redraw } = mount(pair(true));
    expect(contents()).toEqual([]);
    expect(host.querySelectorAll("[aria-busy=true]")).toHaveLength(2);

    redraw(pair(false));
    expect(contents().map((part) => part.textContent)).toEqual(["Tea", "Cake"]);
    expect(host.querySelector("[aria-busy]")).toBeNull();
    const fades = [...contents(), ...placeholders()].map((part) =>
        part.getAnimations().map((fade) => fade.effect?.getTiming().delay ?? 0),
    );
    expect(fades).toEqual([[0], [80], [0], [80]]);

    await settle();
    expect(placeholders()).toEqual([]);
    expect(contents()).toHaveLength(2);

    // The next one of the page starts at once again.
    redraw(pair(true));
    expect(placeholders()).toHaveLength(2);
    expect(contents()).toEqual([]);
    redraw(pair(false));
    expect(contents()[0]?.style.transitionDelay).toBe("0ms");
});

test("one that loads again while it fades keeps its placeholder", async () => {
    addStyles();
    const { redraw } = mount(pair(true));
    redraw(pair(false));
    redraw(pair(true));

    await settle();
    expect(placeholders()).toHaveLength(2);
});

test("content that is there from the start shows at once, with no placeholder", () => {
    addStyles();
    const { host } = mount(<Skeleton loading={false}>Tea</Skeleton>);

    expect(host.textContent).toBe("Tea");
    expect(contents()[0]?.getAnimations()).toEqual([]);
    expect(placeholders()).toEqual([]);
});

test("content that only comes with the end of the loading fades in too", () => {
    addStyles();
    const { redraw } = mount(<Skeleton loading />);
    redraw(<Skeleton loading={false}>Tea</Skeleton>);

    expect(contents()[0]?.getAnimations()).toHaveLength(1);
    expect(placeholders()[0]?.getAnimations()).toHaveLength(1);
});

test("content that turns without an end does not keep the placeholder", async () => {
    addStyles();
    const turning = (loading: boolean) => (
        <Skeleton loading={loading}>
            <style>{"@keyframes turn { to { rotate: 1turn } }"}</style>
            <i style={{ animation: "turn 1s linear infinite" }}>Busy</i>
        </Skeleton>
    );
    const { redraw } = mount(turning(true));
    redraw(turning(false));
    await settle();

    expect(placeholders()).toEqual([]);
});

test("many that end together do not keep the last one waiting", () => {
    addStyles();
    const many = (loading: boolean) =>
        Array.from({ length: 20 }, (_, index) => (
            <Skeleton key={index} loading={loading}>
                {index}
            </Skeleton>
        ));
    const { redraw } = mount(many(true));
    redraw(many(false));

    expect(
        contents().map((part) => (part as HTMLElement).style.transitionDelay),
    ).toEqual([
        ...["0ms", "80ms", "160ms", "240ms", "320ms"],
        ...Array.from({ length: 15 }, () => "400ms"),
    ]);
});

test("for a reader who asks for less motion it gives its place at once", async () => {
    addStyles();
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
    const { redraw } = mount(pair(true));
    expect(placeholders()[0]?.getAnimations()).toEqual([]);

    redraw(pair(false));
    expect(contents().flatMap((part) => part.getAnimations())).toEqual([]);
    await act(async () => {
        await Promise.resolve();
    });
    expect(placeholders()).toEqual([]);
});
