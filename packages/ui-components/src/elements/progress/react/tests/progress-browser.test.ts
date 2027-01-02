import { Progress } from "../progress.js";
import { conformanceOf } from "linen-ui";
import { progressDefinition } from "../../core/progress-definition.js";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import { createElement } from "react";
import type { ReactElement } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { expect, test } from "vitest";
import { page } from "vitest/browser";

/** Mounts `node`, returns what `read` finds in it, then unmounts it. */
function mounted<Result>(
    node: ReactElement,
    read: (host: HTMLElement) => Result,
): Result {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    flushSync(() => {
        root.render(node);
    });

    try {
        return read(host);
    } finally {
        root.unmount();
        host.remove();
    }
}

test("a Progress passes the static conformance suite as a bar, a ring and indeterminate", () => {
    const cases = [
        createElement(Progress, { value: 40 }),
        createElement(Progress, { value: 40, shape: "ring" }),
        createElement(Progress, { indeterminate: true }),
    ];

    cases.forEach((node) => {
        expect(
            mounted(node, (host) =>
                conformanceOf(progressDefinition).run({ root: host }),
            ),
        ).toEqual([]);
    });
});

test("the fill of a bar is as wide as its share of the maximum", () => {
    const widths = mounted(
        createElement(
            "div",
            { style: { width: "200px" } },
            createElement(Progress, { value: 1, max: 4 }),
        ),
        (host) => {
            const bar = host.querySelector<HTMLElement>('[role="progressbar"]');
            if (bar !== null) bar.style.display = "block";

            return [
                bar?.getBoundingClientRect().width,
                bar?.firstElementChild?.getBoundingClientRect().width,
                bar?.ariaValueNow,
                bar?.ariaValueMax,
            ];
        },
    );

    expect(widths).toEqual([200, 50, "1", "4"]);
});

test.each(["bar", "ring"] as const)(
    "the fill of a %s glides to a new value and keeps its element",
    async (shape) => {
        const host = document.createElement("div");
        document.body.append(host);
        const root = createRoot(host);
        /** Draws the Progress at a value and gives its fill. */
        const fillAt = (value: number): Element | null => {
            flushSync(() => {
                root.render(createElement(Progress, { value, shape }));
            });

            return host.querySelector("[data-slot=progress-fill]");
        };

        const fill = fillAt(25);
        if (fill === null) throw new Error("There is no fill.");
        await stylePage();
        // The transition starts from a style the browser has worked out.
        fill.getBoundingClientRect();

        expect(fill.getAnimations()).toHaveLength(0);
        expect(fillAt(75)).toBe(fill);
        expect(
            fill
                .getAnimations()
                .map((move) => (move as CSSTransition).transitionProperty),
        ).toEqual([shape === "bar" ? "width" : "stroke-dashoffset"]);

        root.unmount();
        host.remove();
    },
);

test.each(["bar", "ring"] as const)(
    "the fill of a %s glides from an empty start and back to it",
    async (shape) => {
        const at = (value: number): ReactElement =>
            createElement(Progress, { value, shape });
        const { host, redraw } = mount(at(0));
        await stylePage();
        const fill = host.querySelector("[data-slot=progress-fill]") as HTMLElement;
        const moved = shape === "bar" ? "width" : "stroke-dashoffset";
        /** Whether the fill is on its way to its new value, and seen. */
        const glides = (): boolean => {
            const moves = fill.getAnimations() as CSSTransition[];
            // A moment after the start, when it has left its old value.
            for (const move of moves) move.currentTime = 100;

            return (
                getComputedStyle(fill).visibility === "visible" &&
                moves.some((move) => move.transitionProperty === moved)
            );
        };
        expect(glides()).toBe(false);

        redraw(at(40));
        expect(glides()).toBe(true);
        for (const move of fill.getAnimations()) move.finish();

        redraw(at(0));
        expect(glides()).toBe(true);
    },
);

test("the fill of an empty ring draws nothing, and that of one just begun does", async () => {
    const at = (value: number): ReactElement =>
        createElement(Progress, {
            value,
            shape: "ring",
            style: { fontSize: "60px", display: "block" },
        });
    const { host, redraw } = mount(at(0));
    await stylePage();
    const fill = host.querySelector("[data-slot=progress-fill]") as SVGElement;
    fill.style.transition = "none";
    /** A picture of the ring, with its fill or without it. */
    const picture = (display: "" | "none"): Promise<string> => {
        fill.style.display = display;

        return page.getByRole("progressbar").screenshot({ save: false });
    };
    expect(await picture("")).toBe(await picture("none"));

    redraw(at(1));
    expect(await picture("")).not.toBe(await picture("none"));
});
