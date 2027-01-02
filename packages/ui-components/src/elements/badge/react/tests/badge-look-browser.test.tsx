import { createRef } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { draw, sentence } from "../../../../tests/core/draw.js";
import { mount } from "../../../../tests/mount.js";
import { Badge, type BadgePropsType } from "../badge.js";

/** Draws a Badge with the CSS of its classes. */
function drawn(props: BadgePropsType): HTMLElement {
    return draw(
        renderToStaticMarkup(<Badge {...props} {...{ "data-target": "" }} />),
    );
}

/** The space between the words and each edge: left, right, top and bottom. */
function spaceAround(badge: HTMLElement): readonly number[] {
    const range = document.createRange();
    range.selectNodeContents(badge);
    const words = range.getBoundingClientRect();
    const box = badge.getBoundingClientRect();

    return [
        words.left - box.left,
        box.right - words.right,
        words.top - box.top,
        box.bottom - words.bottom,
    ];
}

test.each([
    ["xs", 18],
    ["sm", 20],
    ["md", 22],
    ["lg", 24],
    ["xl", 28],
    ["2xl", 32],
] as const)(
    "at %s a Badge is %i pixels high, with its words in the middle also when it is wide",
    (size, height) => {
        for (const variant of ["primary", "primary-outline"] as const) {
            for (const className of [undefined, "w-full"]) {
                const badge = drawn({
                    size,
                    variant,
                    className,
                    children: "New",
                });
                const [left, right, top, bottom] = spaceAround(badge) as [
                    number,
                    number,
                    number,
                    number,
                ];

                expect(badge.offsetHeight).toBe(height);
                expect(Math.abs(left - right)).toBeLessThan(1);
                expect(Math.abs(top - bottom)).toBeLessThanOrEqual(1);
            }
        }
    },
);

test("words that wrap make a Badge taller, and each line is in the middle", () => {
    const badge = drawn({ children: sentence });

    expect(badge.offsetHeight).toBeGreaterThan(40);
    expect(badge.scrollHeight).toBeLessThanOrEqual(badge.offsetHeight);
    expect(getComputedStyle(badge).textAlign).toBe("center");
});

test("an icon is small and stands apart from the words, unless it has a size", () => {
    /** The width of an icon with this class, and the space after it. */
    const iconIn = (className?: string): readonly number[] => {
        const badge = drawn({
            children: (
                <>
                    <svg viewBox="0 0 24 24" className={className} />
                    <span>New</span>
                </>
            ),
        });
        const [icon, words] = [...badge.children].map((item) =>
            item.getBoundingClientRect(),
        ) as [DOMRect, DOMRect];

        expect(badge.offsetHeight).toBe(22);
        return [icon.width, words.left - icon.right];
    };

    expect(iconIn()).toEqual([12, 6]);
    expect(iconIn("size-4")).toEqual([16, 6]);
});

test.each([
    ["status-sm", 8],
    ["status", 12],
    ["status-lg", 16],
] as const)(
    "%s is a round dot of %i pixels that holds its words unseen",
    (size, pixels) => {
        for (const variant of [
            "success",
            "success-light",
            "outline",
        ] as const) {
            const dot = drawn({ size, variant, label: "Online" });
            const words = dot.firstElementChild!.getBoundingClientRect();

            expect([dot.offsetWidth, dot.offsetHeight]).toEqual([
                pixels,
                pixels,
            ]);
            expect(dot.textContent).toBe("Online");
            expect([words.width, words.height]).toEqual([1, 1]);
        }
    },
);

test("a Badge keeps its width beside long words", () => {
    const badge = draw(
        renderToStaticMarkup(
            <div className="flex">
                <p>{sentence}</p>
                <Badge {...{ "data-target": "" }}>In review</Badge>
            </div>,
        ),
    );

    expect(badge.offsetHeight).toBe(22);
    expect(badge.offsetWidth).toBeGreaterThan(50);
});

test("your classes win, and your attributes and ref reach the element", () => {
    const ref = createRef<HTMLSpanElement>();
    const { host } = mount(
        <Badge
            ref={ref}
            role="status"
            title="State"
            className="rounded-none bg-danger"
        >
            Late
        </Badge>,
    );
    const badge = host.firstElementChild!;

    expect(ref.current).toBe(badge);
    expect(badge.getAttribute("role")).toBe("status");
    expect(badge.getAttribute("title")).toBe("State");
    expect(badge.classList).toContain("bg-danger");
    expect(badge.classList).not.toContain("bg-primary");
    expect(badge.classList).not.toContain("rounded-full");
});
