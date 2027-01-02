import { expect, test } from "vitest";
import { cn } from "linen-ui";
import { badgeClassName, buttonClassName } from "../../core.js";
import { draw, host, sentence, tableOf } from "./draw.js";

const longWord = "x".repeat(200);
const button = buttonClassName({
    variant: "outline",
    size: "md",
});
const badge = badgeClassName({
    variant: "primary",
    size: "md",
    radius: "full",
});

/** Whether the words of an element fit on one line. */
function isOneLine(element: HTMLElement): boolean {
    const range = document.createRange();
    range.selectNodeContents(element);

    return (
        new Set([...range.getClientRects()].map(({ top }) => top)).size === 1
    );
}

test.each(["head", "cell"] as const)(
    "a long word breaks inside a Table's %s and leaves short words whole",
    (part) => {
        const word = "<span data-target>Shipped</span>";
        const target = draw(tableOf([word, longWord], part));

        // The Table's own box scrolls, so the host never gets wider.
        expect(host.firstElementChild?.scrollWidth).toBe(320);
        expect(isOneLine(target)).toBe(true);
    },
);

test("a Badge breaks a long word and holds all its lines", () => {
    const target = draw(
        `<span data-target class="${badge}">${longWord}</span>`,
    );
    const range = document.createRange();
    range.selectNodeContents(target);

    expect(host.scrollWidth).toBe(320);
    expect(isOneLine(target)).toBe(false);
    expect(range.getBoundingClientRect().height).toBeLessThanOrEqual(
        target.getBoundingClientRect().height,
    );
});

test("a Button keeps a long word on one line, unless its classes let it wrap", () => {
    expect(
        isOneLine(
            draw(`<button data-target class="${button}">${longWord}</button>`),
        ),
    ).toBe(true);

    const wrapping = cn(button, "h-auto whitespace-normal wrap-anywhere");
    const target = draw(
        `<button data-target class="${wrapping}">${longWord}</button>`,
    );
    const range = document.createRange();
    range.selectNodeContents(target);

    expect(host.scrollWidth).toBe(320);
    expect(isOneLine(target)).toBe(false);
    expect(range.getBoundingClientRect().height).toBeLessThanOrEqual(
        target.getBoundingClientRect().height,
    );
});

test.each([
    ["Button", "button", button],
    ["Badge", "span", badge],
])("a %s keeps a short word whole beside long text", (_, tag, classes) => {
    const item = `<${tag} data-target class="${classes}">Shipped</${tag}>`;

    expect(
        isOneLine(draw(`<div class="flex">${item}<p>${sentence}</p></div>`)),
    ).toBe(true);
    expect(isOneLine(draw(tableOf([item, sentence, sentence])))).toBe(true);
});

test("a Button of one line keeps the height of its size", () => {
    for (const [size, height] of [
        ["sm", 32],
        ["md", 40],
        ["lg", 48],
    ] as const) {
        const classes = buttonClassName({
            variant: "outline",
            size,
        });
        const target = draw(
            `<button data-target class="${classes}">Save</button>`,
        );
        expect(target.getBoundingClientRect().height, size).toBe(height);
    }
});
