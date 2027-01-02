import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { CarouselModule } from "../../../../modules/carousel-module/react/carousel-module.js";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";

test.each(
    // Slides with a fraction of a pixel in their width, from the row or `perView`.
    [362, 373.3, 430.7].flatMap((width) =>
        [1, 1.4].flatMap((perView) =>
            (["ltr", "rtl"] as const).map((dir) => ({ width, perView, dir })),
        ),
    ),
)(
    "in a box of $width pixels read $dir, with $perView in view, each press goes one slide on",
    async ({ width, perView, dir }) => {
        const onIndexChange = vi.fn();
        mount(
            <div style={{ width }} dir={dir}>
                <CarouselModule
                    label="Rooms"
                    loop
                    perView={perView}
                    onIndexChange={onIndexChange}
                >
                    {[1, 2, 3, 4, 5].map((room) => (
                        <p key={room}>{room}</p>
                    ))}
                </CarouselModule>
            </div>,
        );
        await stylePage();
        const row = page.getByRole("group", { name: "Rooms" }).element();
        /** How far the slide stands from the start of the row. */
        const away = (slide: number): number => {
            const side = dir === "rtl" ? "right" : "left";
            const place = row.children[slide]?.getBoundingClientRect();

            return Math.abs(
                (place?.[side] ?? NaN) - row.getBoundingClientRect()[side],
            );
        };

        for (const slide of [1, 2]) {
            await userEvent.click(
                page.getByRole("button", { name: "Next slide" }),
            );
            await vi.waitFor(() => {
                expect(away(slide)).toBeLessThan(1);
            });
            // Long enough for the row to settle, and to go on if it would.
            await new Promise((done) => setTimeout(done, 400));
            expect(away(slide)).toBeLessThan(1);
        }
        expect(onIndexChange.mock.calls).toEqual([[1], [2]]);
    },
);
