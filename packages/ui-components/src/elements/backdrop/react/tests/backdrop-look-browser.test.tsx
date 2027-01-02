import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { draw } from "../../../../tests/core/draw.js";
import { Backdrop } from "../backdrop.js";

/** Draws a Backdrop that is open or closed. */
function drawn(open: boolean): HTMLElement {
    return draw(
        renderToStaticMarkup(
            <Backdrop open={open} {...{ "data-target": "" }} />,
        ),
    );
}

/** Goes to the middle of the fade, and gives the look it has there. */
function halfway(backdrop: HTMLElement): readonly [string, boolean, string] {
    const { display, pointerEvents } = getComputedStyle(backdrop);
    for (const fade of backdrop.getAnimations()) {
        fade.pause();
        fade.currentTime = 75;
    }
    const opacity = Number(getComputedStyle(backdrop).opacity);

    return [display, opacity > 0 && opacity < 1, pointerEvents];
}

/** Ends the fade, and gives the look after it. */
function after(backdrop: HTMLElement): readonly string[] {
    for (const fade of backdrop.getAnimations()) fade.finish();
    const { display, opacity } = getComputedStyle(backdrop);

    return [display, opacity];
}

test("it fades in as it is added, fades out as it closes, and fades in again", () => {
    const backdrop = drawn(true);
    expect(halfway(backdrop)).toEqual(["block", true, "auto"]);
    expect(after(backdrop)).toEqual(["block", "1"]);
    expect([backdrop.offsetWidth, backdrop.offsetHeight]).toEqual([
        document.documentElement.clientWidth,
        window.innerHeight,
    ]);

    // It is still seen while it fades, but a press goes to the page.
    backdrop.dataset["state"] = "closed";
    expect(halfway(backdrop)).toEqual(["block", true, "none"]);
    expect(after(backdrop)).toEqual(["none", "0"]);

    backdrop.dataset["state"] = "open";
    expect(halfway(backdrop)).toEqual(["block", true, "auto"]);
    expect(after(backdrop)).toEqual(["block", "1"]);
});

test("one that starts closed is not seen, and does not fade", () => {
    const backdrop = drawn(false);

    expect(getComputedStyle(backdrop).display).toBe("none");
    expect(backdrop.getAnimations()).toEqual([]);
});

test.each(["dark", "light", "transparent"] as const)(
    "a %s one blurs the page by 8 pixels, and only the colors dim it",
    (variant) => {
        const { backdropFilter, backgroundColor } = getComputedStyle(
            draw(
                renderToStaticMarkup(
                    <Backdrop variant={variant} {...{ "data-target": "" }} />,
                ),
            ),
        );

        expect(backdropFilter).toBe("blur(8px)");
        expect(backgroundColor === "rgba(0, 0, 0, 0)").toBe(
            variant === "transparent",
        );
    },
);

test("your classes win over its color, its blur and the time of its fade", () => {
    const backdrop = draw(
        renderToStaticMarkup(
            <Backdrop
                className="bg-dark/60 backdrop-blur-none duration-300"
                {...{ "data-target": "" }}
            />,
        ),
    );

    expect([...backdrop.classList]).not.toContain("bg-overlay");
    expect(getComputedStyle(backdrop).backdropFilter).not.toContain("8px");
    expect(getComputedStyle(backdrop).transitionDuration).toBe("0.3s");
});
