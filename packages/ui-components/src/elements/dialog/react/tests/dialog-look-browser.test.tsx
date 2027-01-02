import { expect, test } from "vitest";
import { cn } from "linen-ui";
import { draw } from "../../../../tests/core/draw.js";
import { sheetClassName } from "../../../sheet/core/sheet-definition.js";
import { dialogClassName } from "../../core/dialog-definition.js";

/** Draws a closed `dialog` with these classes. */
function drawn(className: string): HTMLDialogElement {
    return draw(
        `<dialog data-target class="${className}">Words</dialog>`,
    ) as HTMLDialogElement;
}

/** The opacity of the layer and of its backdrop, halfway their fades. */
function halfway(layer: HTMLElement): readonly number[] {
    // Reading a style starts the transitions of the change.
    getComputedStyle(layer).opacity;
    for (const fade of layer.getAnimations({ subtree: true })) {
        const { duration } = fade.effect!.getComputedTiming();
        fade.pause();
        fade.currentTime = Number(duration) / 2;
    }

    return [undefined, "::backdrop"].map((part) =>
        Number(getComputedStyle(layer, part).opacity),
    );
}

/** Ends the fades. */
function finish(layer: HTMLElement): void {
    for (const fade of layer.getAnimations({ subtree: true })) fade.finish();
}

test("a Dialog and its backdrop fade in as it opens, and out as it closes", () => {
    const layer = drawn(dialogClassName({ size: "md", padding: "md" }));
    const partly = expect.toSatisfy(
        (opacity: number) => opacity > 0 && opacity < 1,
    );

    layer.showModal();
    expect(halfway(layer)).toEqual([partly, partly]);
    finish(layer);
    expect(halfway(layer)).toEqual([1, 1]);

    // It is still seen while it fades, but takes no press.
    layer.close();
    expect(halfway(layer)).toEqual([partly, partly]);
    expect(getComputedStyle(layer).display).toBe("block");
    expect(getComputedStyle(layer).pointerEvents).toBe("none");
    finish(layer);
    expect(getComputedStyle(layer).display).toBe("none");
});

test("a Sheet slides without a fade of its own, and only its backdrop fades", () => {
    const layer = drawn(
        cn(
            dialogClassName({ size: "md", padding: "md" }),
            sheetClassName({ side: "right", size: "sm" }),
        ),
    );

    layer.showModal();
    expect(halfway(layer)[0]).toBe(1);
    finish(layer);
    layer.close();
    const [sheet, backdrop] = halfway(layer);

    expect(sheet).toBe(1);
    expect(backdrop).toBeLessThan(1);
    finish(layer);
    expect(getComputedStyle(layer).display).toBe("none");
});
