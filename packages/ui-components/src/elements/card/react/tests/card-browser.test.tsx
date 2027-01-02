import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import { draw, host } from "../../../../tests/core/draw.js";
import { Card } from "../card.js";

/** How far a Card is moved up, and whether it has a shadow. */
function elevationOf(card: HTMLElement): readonly [string, boolean] {
    const { translate, boxShadow } = getComputedStyle(card);

    return [translate, /\d+px \d+px [1-9]/.test(boxShadow)];
}

test.each([
    { variant: "lift", flatAtFirst: true, edge: "bottom" },
    { variant: "press", flatAtFirst: false, edge: "top" },
] as const)(
    "a $variant Card changes its elevation on a hover, a focus inside, and at its $edge edge",
    async ({ variant, flatAtFirst, edge }) => {
        draw(
            renderToStaticMarkup(
                <div style={{ padding: 40 }}>
                    <Card variant={variant} style={{ transition: "none" }}>
                        <button type="button">Install</button>
                    </Card>
                    <p>Outside</p>
                </div>,
            ),
        );
        const card = host.querySelector<HTMLElement>("[data-slot=card]");
        const outside = host.querySelector("p");
        if (card === null || outside === null) {
            throw new Error("Nothing was drawn");
        }
        const flat = ["0px", false];
        const floating = ["0px -4px", true];
        const first = flatAtFirst ? floating : flat;
        const rest = flatAtFirst ? flat : floating;
        const isAt = ([translate, shadow]: readonly unknown[]): void => {
            const [now, hasShadow] = elevationOf(card);
            expect([now === "none" ? "0px" : now, hasShadow]).toEqual([
                translate,
                shadow,
            ]);
        };

        await userEvent.hover(outside);
        isAt(rest);

        // Where the Card is before it moves away from the pointer.
        const { left, width, top, bottom } = card.getBoundingClientRect();
        const x = left + width / 2;
        const y = edge === "bottom" ? bottom - 1 : top + 1;
        await userEvent.hover(card);
        isAt(first);
        expect(document.elementFromPoint(x, y)).toBe(card);

        await userEvent.hover(outside);
        isAt(rest);
        await userEvent.keyboard("{Tab}");
        expect(document.activeElement?.textContent).toBe("Install");
        isAt(first);
    },
);

test("a glow Card has the color of its border and a glow on a hover alone", async () => {
    draw(
        renderToStaticMarkup(
            <div style={{ padding: 40 }}>
                <Card variant="glow" style={{ transition: "none" }}>
                    Install
                </Card>
                <p>Outside</p>
            </div>,
        ),
    );
    const card = host.querySelector("[data-slot=card]") as HTMLElement;
    const outside = host.querySelector("p") as HTMLElement;
    const hasGlow = (): boolean =>
        getComputedStyle(card).boxShadow.includes("16px");

    await userEvent.hover(outside);
    const color = getComputedStyle(card).borderTopColor;
    expect(hasGlow()).toBe(false);

    await userEvent.hover(card);
    expect(hasGlow()).toBe(true);
    expect(getComputedStyle(card).borderTopColor).not.toBe(color);
});
