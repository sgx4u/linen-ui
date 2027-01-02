import { expect, test } from "vitest";
import { draw } from "../../../../tests/core/draw.js";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import { dialogClassName } from "../../core/dialog-definition.js";
import { DialogContent, DialogTitle } from "../dialog-parts.js";
import { Dialog } from "../dialog.js";

/** The middle of a box, in pixels from the corner of the window. */
function middle(element: Element): readonly number[] {
    const { left, right, top, bottom } = element.getBoundingClientRect();

    return [Math.round((left + right) / 2), Math.round((top + bottom) / 2)];
}

/** An open Dialog, in the middle of `section` when there is one. */
const dialogIn = (section: HTMLElement | null, open = true) => (
    <Dialog open={open} section={section}>
        <DialogContent>
            <DialogTitle>Tea</DialogTitle>
        </DialogContent>
    </Dialog>
);

/** Ends the way the Dialog opens, and gives it. */
function opened(): HTMLElement {
    const layer = document.querySelector("dialog") as HTMLElement;
    for (const move of layer.getAnimations({ subtree: true })) move.finish();

    return layer;
}

/** Gives the space from the edges of the window to the backdrop of the Dialog. */
function backdropInset(layer: HTMLElement): readonly string[] {
    const { top, left, width, height } = getComputedStyle(layer, "::backdrop");

    return [top, left, width, height];
}

/** Draws a part of the page, with the CSS of a Dialog. */
function section(): HTMLElement {
    return draw(
        `<div data-target class="${dialogClassName({ size: "md", padding: "md" })}" style="display:block;position:fixed;inset:auto;margin:0;left:40px;top:60px;width:240px;height:200px;scale:1;opacity:1"></div>`,
    );
}

test("it opens in the middle of the window", () => {
    section();
    mount(dialogIn(null));

    expect(middle(opened())).toEqual([
        Math.round(document.documentElement.clientWidth / 2),
        Math.round(window.innerHeight / 2),
    ]);
});

test("the backdrop covers the section, or the window without one", () => {
    const place = section();
    place.style.borderRadius = "12px";
    const { redraw } = mount(dialogIn(place));

    expect(backdropInset(opened())).toEqual(["60px", "40px", "240px", "200px"]);
    expect(getComputedStyle(opened(), "::backdrop").borderRadius).toBe("12px");

    redraw(dialogIn(null));
    expect(backdropInset(opened())).toEqual([
        "0px",
        "0px",
        `${String(document.documentElement.clientWidth)}px`,
        `${String(window.innerHeight)}px`,
    ]);
});

test("with a section it opens in its middle, and stays there as it changes", async () => {
    const place = section();
    const { redraw } = mount(dialogIn(place));
    const layer = opened();

    expect(middle(layer)).toEqual(middle(place));
    expect(layer.offsetWidth).toBeLessThanOrEqual(240 - 32);

    place.style.width = "200px";
    await expect.poll(() => middle(layer)).toEqual(middle(place));
    place.style.top = "90px";
    window.dispatchEvent(new Event("scroll"));
    expect(middle(layer)).toEqual(middle(place));

    // It goes from the same place, and opens in the window without a section.
    redraw(dialogIn(place, false));
    expect(layer.dataset["section"]).toBe("");
    redraw(dialogIn(null));
    expect(layer.dataset["section"]).toBeUndefined();
});

test.each([true, false])(
    "one that fits is as wide as what it holds in a section too, with modal %s",
    async (modal) => {
        mount(
            <Dialog open modal={modal} section={section()}>
                <DialogContent size="fit" aria-label="Tea">
                    <div style={{ width: 100 }} />
                </DialogContent>
            </Dialog>,
        );
        await stylePage();

        // The words, 24px on each side of them, and the border.
        expect(opened().offsetWidth).toBe(150);
    },
);

test.each([true, false])(
    "one that fits stays in the section when it holds more, with modal %s",
    async (modal) => {
        mount(
            <Dialog open modal={modal} section={section()}>
                <DialogContent size="fit" aria-label="Tea">
                    <div style={{ width: 900 }} />
                </DialogContent>
            </Dialog>,
        );
        await stylePage();
        // Without its CSS it was so wide that the page had a scrollbar.
        window.dispatchEvent(new Event("resize"));
        const layer = opened();

        expect(layer.offsetLeft).toBe(40 + 16);
        expect(layer.offsetWidth).toBe(240 - 32);
        layer.scrollLeft = 900;
        expect(layer.scrollLeft).toBeGreaterThan(700);
    },
);

test.each([true, false])(
    "what is higher than the section is scrolled to, with modal %s",
    async (modal) => {
        mount(
            <Dialog open modal={modal} section={section()}>
                <DialogContent aria-label="Tea">
                    <div style={{ height: 900 }} />
                </DialogContent>
            </Dialog>,
        );
        await stylePage();
        const layer = opened();

        expect(layer.offsetHeight).toBe(200 - 32);
        layer.scrollTop = 900;
        expect(layer.scrollTop).toBeGreaterThan(700);
    },
);
