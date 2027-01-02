import { expect, test, vi } from "vitest";
import { CarouselModule } from "../../../../modules/carousel-module/react/carousel-module.js";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";

test.each(
    [false, true].flatMap((loop) => [
        { loop, from: "horizontal", to: "vertical" } as const,
        { loop, from: "vertical", to: "horizontal" } as const,
    ]),
)(
    "a row that turns from $from to $to stays on its slide, with loop $loop",
    async ({ loop, from, to }) => {
        const onIndexChange = vi.fn();
        const tree = (...ways: readonly ("horizontal" | "vertical")[]) =>
            ways.map((orientation, place) => (
                <div key={place} style={{ width: 300 }}>
                    <CarouselModule
                        label={`Rooms ${place}`}
                        loop={loop}
                        defaultIndex={2}
                        orientation={orientation}
                        onIndexChange={onIndexChange}
                        contentProps={{ style: { height: 100 } }}
                    >
                        {[1, 2, 3, 4, 5].map((room) => (
                            <p key={room}>{room}</p>
                        ))}
                    </CarouselModule>
                </div>
            ));
        // The second one only brings the classes of the other way to the page.
        const { host, redraw } = mount(tree(from, to));
        await stylePage();
        redraw(null);
        redraw(tree(from));
        const row = () =>
            host.querySelector("[data-slot=carousel-content]") as HTMLElement;
        /** How far the third slide stands from the start of the row. */
        const away = () => {
            const box = row().getBoundingClientRect();
            const slide = row().children[2]!.getBoundingClientRect();

            return Math.hypot(slide.left - box.left, slide.top - box.top);
        };
        await vi.waitFor(() => {
            expect(away()).toBeLessThan(1);
        });

        redraw(tree(to));
        // Long enough for the row to tell where it rests.
        await new Promise((done) => setTimeout(done, 400));

        expect(away()).toBeLessThan(1);
        expect(onIndexChange).not.toHaveBeenCalled();
    },
);
