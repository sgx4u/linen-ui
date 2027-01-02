import { act, createRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { beforeEach, expect, onTestFinished, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { conformanceOf } from "linen-ui";
import { Portal } from "../../../portal/react/portal.js";
import { carouselDefinition } from "../../core/carousel-definition.js";
import { mount } from "../../../../tests/mount.js";
import { CarouselModule } from "../../../../modules/carousel-module/react/carousel-module.js";
import {
    CarouselArrows,
    CarouselContent,
    CarouselDots,
    CarouselItem,
    CarouselNext,
    CarouselPlay,
    CarouselPrevious,
    Carousel,
    CarouselThumbnails,
} from "../carousel.js";

/** The layout the classes give, which a test page does not compile. */
const layout = `
[aria-roledescription=carousel] > [role=group] { display: flex; overflow: auto; width: 300px; scroll-snap-type: x mandatory; }
[aria-roledescription=carousel] > [role=group] > * { flex-shrink: 0; min-width: 0; min-height: 0; height: 50px; scroll-snap-align: start; }
[aria-roledescription=carousel] > [role=group].vertical { flex-direction: column; height: 100px; scroll-snap-type: y mandatory; }
[aria-roledescription=carousel] > [role=group].vertical > * { height: auto; }
`;

const slides = ["One", "Two", "Three"].map((word) => <p key={word}>{word}</p>);

beforeEach(async () => {
    const style = document.createElement("style");
    style.textContent = layout;
    const outside = document.createElement("button");
    outside.textContent = "Outside";
    document.body.append(outside, style);
    // The pointer starts away from the Carousel.
    await userEvent.hover(outside);

    return () => {
        outside.remove();
        style.remove();
    };
});

const row = () =>
    page.getByRole("group", { name: "Rooms" }).element() as HTMLElement;
const button = (name: string) => page.getByRole("button", { name });
const disabled = (name: string) =>
    button(name).element().matches("[disabled], [aria-disabled=true]");
const current = (name: string) =>
    button(name).element().getAttribute("aria-current");
const wait = (time: number) =>
    new Promise((resolve) => setTimeout(resolve, time));

test("the arrows, dots and small pictures move the row, and an end has no slide further on", async () => {
    const onIndexChange = vi.fn();
    const { host } = mount(
        <CarouselModule
            label="Rooms"
            onIndexChange={onIndexChange}
            controls={
                <>
                    <CarouselArrows />
                    <CarouselDots />
                    <CarouselThumbnails thumbnails={["a", "b", "c"]} />
                </>
            }
        >
            {slides}
        </CarouselModule>,
    );
    expect(disabled("Previous slide")).toBe(true);
    expect(
        page.getByRole("group", { name: "2 / 3" }).element().textContent,
    ).toBe("Two");

    await userEvent.click(button("Next slide"));
    expect(onIndexChange).toHaveBeenLastCalledWith(1);
    await expect.poll(() => row().scrollLeft).toBe(316);

    // A screen reader hears the place, which changes away from the focus.
    await expect.element(page.getByRole("status")).toHaveTextContent("2 / 3");

    await userEvent.click(button("Next slide"));
    await expect.poll(() => row().scrollLeft).toBe(632);
    expect(disabled("Next slide")).toBe(true);
    await expect.element(button("Next slide")).toHaveFocus();
    await userEvent.click(button("Go to slide 3").first());

    await userEvent.click(button("Previous slide"));
    expect(onIndexChange).toHaveBeenLastCalledWith(1);
    await expect.poll(() => row().scrollLeft).toBe(316);

    const small = button("Go to slide 1").nth(1);
    await userEvent.click(small);
    expect(onIndexChange).toHaveBeenLastCalledWith(0);
    expect(small.element().getAttribute("aria-current")).toBe("true");
    await expect.poll(() => row().scrollLeft).toBe(0);
    expect(conformanceOf(carouselDefinition).run({ root: host })).toEqual([]);
});

test("a looping Carousel goes on from each end, with the names it is given", async () => {
    const onIndexChange = vi.fn();
    mount(
        <CarouselModule
            label="Rooms"
            loop
            onIndexChange={onIndexChange}
            controls={
                <>
                    <CarouselArrows labels={{ previous: "Back", next: "On" }} />
                    <CarouselDots dotLabel={(slide) => `Room ${slide}`} />
                </>
            }
        >
            {slides}
        </CarouselModule>,
    );

    await userEvent.click(button("Back"));
    expect(onIndexChange).toHaveBeenLastCalledWith(2);
    expect(current("Room 3")).toBe("true");
    await userEvent.click(button("On"));
    expect(onIndexChange).toHaveBeenLastCalledWith(0);
    await userEvent.click(button("On"));
    expect(onIndexChange).toHaveBeenLastCalledWith(1);
    await userEvent.click(button("Back"));
    expect(onIndexChange).toHaveBeenLastCalledWith(0);
});

test("a page that is busy while the row glides does not take it back", async () => {
    const onIndexChange = vi.fn();
    mount(
        <CarouselModule
            label="Rooms"
            onIndexChange={onIndexChange}
            controls={
                <CarouselArrows labels={{ previous: "Back", next: "On" }} />
            }
        >
            {slides}
        </CarouselModule>,
    );
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    onTestFinished(() => {
        vi.useRealTimers();
    });
    /** Waits, without a timer, until the row is there. */
    const arrival = async (left: number): Promise<void> => {
        while (row().scrollLeft !== left) {
            await new Promise(requestAnimationFrame);
        }
    };
    /** Goes to the next slide, up to the first move of the row. */
    const glide = async (): Promise<void> => {
        const moves = new Promise((resolve) => {
            row().addEventListener("scroll", resolve, { once: true });
        });
        act(() => {
            (button("On").element() as HTMLElement).click();
        });
        // What is left of the glide before is not of this one.
        vi.advanceTimersByTime(120);
        await moves;
        await new Promise(requestAnimationFrame);
    };

    await glide();
    // So long without a move that the row seems to rest.
    vi.advanceTimersByTime(120);
    await arrival(316);
    await glide();
    await arrival(632);
    vi.advanceTimersByTime(120);

    expect(onIndexChange.mock.calls).toEqual([[1], [2]]);
});

test("the slide of the parent is the one in view, and the default one is in view at the start", async () => {
    const onIndexChange = vi.fn();
    const tree = (index: number) => (
        <CarouselModule
            label="Rooms"
            index={index}
            onIndexChange={onIndexChange}
            controls={<CarouselDots />}
        >
            {slides}
        </CarouselModule>
    );
    const { redraw } = mount(tree(1));
    expect(row().scrollLeft).toBe(316);

    await userEvent.click(button("Go to slide 3"));
    expect(onIndexChange).toHaveBeenLastCalledWith(2);
    expect(current("Go to slide 2")).toBe("true");

    redraw(tree(2));
    await expect.poll(() => row().scrollLeft).toBe(632);
    // An index with no slide moves nothing.
    redraw(tree(7));
    expect(row().scrollLeft).toBe(632);
});

test("a row scrolled by hand, by the keys or by dragging tells the slide it rests on", async () => {
    const onIndexChange = vi.fn();
    mount(
        <CarouselModule
            label="Rooms"
            onIndexChange={onIndexChange}
            controls={<CarouselDots />}
        >
            {slides}
        </CarouselModule>,
    );

    row().focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect.poll(() => current("Go to slide 2")).toBe("true");
    expect(onIndexChange.mock.calls).toEqual([[1]]);

    row().scrollTo({ left: 632, behavior: "instant" });
    await expect.poll(() => onIndexChange.mock.lastCall).toEqual([2]);

    await userEvent.dragAndDrop(row(), row(), {
        sourcePosition: { x: 20, y: 20 },
        targetPosition: { x: 280, y: 20 },
    });
    await expect.poll(() => onIndexChange.mock.lastCall).toEqual([1]);
});

test("a row from right to left and a vertical one stop at the start of a slide", async () => {
    mount(
        <div dir="rtl">
            <CarouselModule label="Rooms" controls={<CarouselArrows />}>
                {slides}
            </CarouselModule>
        </div>,
    );
    await userEvent.click(button("Next slide"));
    await expect.poll(() => row().scrollLeft).toBe(-316);
});

test("a vertical Carousel scrolls down", async () => {
    mount(
        <CarouselModule
            label="Rooms"
            orientation="vertical"
            gap={0}
            controls={<CarouselArrows />}
        >
            {slides}
        </CarouselModule>,
    );
    row().classList.add("vertical");

    await userEvent.click(button("Next slide"));
    await expect.poll(() => row().scrollTop).toBe(100);
    await userEvent.click(button("Previous slide"));
    await expect.poll(() => row().scrollTop).toBe(0);
});

test("with more than one slide in view, the last stop is the one that fills the row", async () => {
    mount(
        <CarouselModule
            label="Rooms"
            perView={2}
            controls={
                <>
                    <CarouselArrows />
                    <CarouselDots />
                    <CarouselThumbnails
                        thumbnails={["a", "b", "c"]}
                        dotLabel={(slide) => `Picture ${slide}`}
                    />
                </>
            }
        >
            {slides}
        </CarouselModule>,
    );
    expect(page.getByRole("button", { name: /^Go to/ }).all()).toHaveLength(2);

    await userEvent.click(button("Picture 3"));

    expect(current("Go to slide 2")).toBe("true");
    expect(disabled("Next slide")).toBe(true);
});

/**
 * Keeps the row where it is. A turn this short would start a glide before the
 * last one ends, and the resting place would be told in between.
 */
const holdRow = () =>
    vi.spyOn(Element.prototype, "scrollBy").mockImplementation(() => undefined);

test("autoplay goes round by itself, and waits while the pointer or the focus is inside", async () => {
    const still = holdRow();
    const onIndexChange = vi.fn();
    mount(
        <CarouselModule
            label="Rooms"
            autoPlay={80}
            onIndexChange={onIndexChange}
        >
            {slides}
        </CarouselModule>,
    );
    await expect.poll(() => onIndexChange.mock.calls.length).toBeGreaterThan(2);
    expect(onIndexChange.mock.calls.slice(0, 3)).toEqual([[1], [2], [0]]);

    await userEvent.hover(row());
    // A turn that is already due can still come.
    await wait(100);
    let count = onIndexChange.mock.calls.length;
    await wait(250);
    expect(onIndexChange).toHaveBeenCalledTimes(count);

    await userEvent.hover(button("Outside"));
    await expect
        .poll(() => onIndexChange.mock.calls.length)
        .toBeGreaterThan(count);

    row().focus();
    await wait(100);
    count = onIndexChange.mock.calls.length;
    await wait(250);
    expect(onIndexChange).toHaveBeenCalledTimes(count);
    row().blur();
    await expect
        .poll(() => onIndexChange.mock.calls.length)
        .toBeGreaterThan(count);
    still.mockRestore();
});

test("the pause button stops autoplay until it is pressed again", async () => {
    const still = holdRow();
    const onIndexChange = vi.fn();
    mount(
        <CarouselModule
            label="Rooms"
            autoPlay={80}
            playProps={{ labels: { pause: "Stop", play: "Go" } }}
            onIndexChange={onIndexChange}
        >
            {slides}
        </CarouselModule>,
    );
    const leave = async () => {
        (document.activeElement as HTMLElement).blur();
        await userEvent.hover(button("Outside"));
    };

    await userEvent.click(button("Stop"));
    await leave();
    await wait(100);
    const count = onIndexChange.mock.calls.length;
    await wait(250);
    expect(onIndexChange).toHaveBeenCalledTimes(count);

    await userEvent.click(button("Go"));
    await leave();
    await expect
        .poll(() => onIndexChange.mock.calls.length)
        .toBeGreaterThan(count);
    still.mockRestore();
});

test("for a user who asks for less motion, autoplay does not run and a move does not glide", async () => {
    const real = window.matchMedia.bind(window);
    const spy = vi
        .spyOn(window, "matchMedia")
        .mockImplementation((query) =>
            real(query.includes("reduced-motion") ? "all" : query),
        );
    const onIndexChange = vi.fn();
    mount(
        <CarouselModule
            label="Rooms"
            autoPlay={50}
            onIndexChange={onIndexChange}
            controls={<CarouselArrows />}
        >
            {slides}
        </CarouselModule>,
    );
    await wait(200);
    expect(onIndexChange).not.toHaveBeenCalled();

    const scrollBy = vi.spyOn(row(), "scrollBy");
    await userEvent.click(button("Next slide"));
    expect(scrollBy).toHaveBeenLastCalledWith({
        left: 316,
        behavior: "instant",
    });
    spy.mockRestore();
});

test("the small pictures fade an edge that hides some, and a press on it scrolls there", async () => {
    mount(
        <CarouselModule
            label="Rooms"
            className="pictures"
            controls={
                <CarouselThumbnails
                    label="Pictures"
                    style={{ display: "flex", width: 120, overflow: "auto" }}
                    thumbnails={["a", "b", "c"].map((word) => (
                        <div key={word} style={{ width: 100 }}>
                            {word}
                        </div>
                    ))}
                />
            }
        >
            {slides}
        </CarouselModule>,
    );
    const pictures = page
        .getByRole("region", { name: "Pictures" })
        .element() as HTMLElement;
    const hints = () =>
        pictures.parentElement?.querySelectorAll<HTMLElement>("[data-slot=scroll-area-hint]") ??
        [];
    expect(pictures.tabIndex).toBe(-1);
    await expect.poll(() => hints().length).toBe(1);

    hints()[0]?.click();
    await expect.poll(() => pictures.scrollLeft).toBeGreaterThan(50);
    await expect.poll(() => hints().length).toBe(2);
});

test("a Part of a Carousel needs its root", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    for (const [part, name] of [
        [<CarouselArrows />, "CarouselPrevious"],
        [<CarouselDots />, "CarouselDots"],
        [<CarouselItem />, "CarouselItem"],
    ] as const) {
        expect(() => mount(part)).toThrow(`${name} must be inside a Carousel.`);
    }
    expect(() =>
        mount(
            <Carousel label="Rooms" count={1}>
                <CarouselItem />
            </Carousel>,
        ),
    ).toThrow("CarouselItem must be inside a CarouselContent.");
    spy.mockRestore();
});

test("the Parts compose by hand, and take classes, native props and handlers", async () => {
    const onClick = vi.fn();
    const onPointerEnter = vi.fn();
    const onIndexChange = vi.fn();
    const track = createRef<HTMLDivElement>();
    mount(
        <Carousel
            label="Rooms"
            count={2}
            autoPlay={60_000}
            className="mine"
            onPointerEnter={onPointerEnter}
            onIndexChange={onIndexChange}
        >
            <CarouselContent className="track" ref={track}>
                <CarouselItem className="slide" id="hall">
                    Hall
                </CarouselItem>
                <CarouselItem>Kitchen</CarouselItem>
            </CarouselContent>
            <CarouselPrevious>Back</CarouselPrevious>
            <CarouselNext onClick={onClick}>On</CarouselNext>
            <CarouselPlay />
        </Carousel>,
    );
    expect(track.current).toBe(row());
    expect(row().className).toContain("track");
    expect(row().closest("section")?.className).toContain("mine");
    const slide = document.querySelector("#hall") as HTMLElement;
    expect(slide.className).toContain("slide");
    expect(slide.getAttribute("aria-label")).toBe("1 / 2");

    await userEvent.click(button("On"));
    expect(onClick).toHaveBeenCalledOnce();
    expect(onPointerEnter).toHaveBeenCalled();
    expect(onIndexChange).toHaveBeenLastCalledWith(1);
    await userEvent.click(button("Pause"));
    await expect.element(button("Play")).toBeInTheDocument();
});

test("with slides of other widths, the end of the row is the last place to go to", async () => {
    const onIndexChange = vi.fn();
    const { host } = mount(
        <CarouselModule
            label="Rooms"
            onIndexChange={onIndexChange}
            controls={
                <>
                    <CarouselArrows />
                    <CarouselDots />
                </>
            }
        >
            {slides}
        </CarouselModule>,
    );
    // The row shows 300 pixels, so the last two slides fit in it together.
    for (const slide of row().children) {
        (slide as HTMLElement).style.flex = "0 0 140px";
    }

    await expect
        .poll(() => host.querySelectorAll("[aria-label^='Go to slide']").length)
        .toBe(2);
    await userEvent.click(button("Next slide"));
    expect(disabled("Next slide")).toBe(true);
    await expect
        .poll(() => row().scrollLeft)
        .toBe(row().scrollWidth - row().clientWidth);
    await wait(200);
    expect(onIndexChange.mock.calls).toEqual([[1]]);
    expect(current("Go to slide 2")).toBe("true");
});

test("a slide held still by the mouse stays under the hand, and settles once it is let go", async () => {
    const onIndexChange = vi.fn();
    mount(
        <CarouselModule label="Rooms" onIndexChange={onIndexChange}>
            {slides}
        </CarouselModule>,
    );
    const send = (type: string, clientX: number): void => {
        row().dispatchEvent(
            new PointerEvent(type, {
                bubbles: true,
                pointerType: "mouse",
                pointerId: 1,
                buttons: 1,
                clientX,
            }),
        );
    };
    row().setPointerCapture = () => {};
    send("pointerdown", 250);
    send("pointermove", 40);
    await wait(300);
    expect(onIndexChange).not.toHaveBeenCalled();

    send("pointerup", 40);
    await expect.poll(() => onIndexChange.mock.lastCall).toEqual([1]);
});

test("the small picture of the current slide comes into view", async () => {
    mount(
        <CarouselModule
            label="Rooms"
            controls={
                <>
                    <CarouselArrows />
                    <CarouselThumbnails
                        style={{
                            width: 100,
                            overflow: "auto",
                            whiteSpace: "nowrap",
                        }}
                        thumbnails={slides.map((_, at) => (
                            <span
                                key={at}
                                style={{ display: "inline-block", width: 90 }}
                            />
                        ))}
                    />
                </>
            }
        >
            {slides}
        </CarouselModule>,
    );
    const thumbnails = document.querySelector("[data-slot=carousel-thumbnails]") as HTMLElement;
    expect(thumbnails.scrollLeft).toBe(0);

    await userEvent.click(button("Next slide"));

    await expect.poll(() => thumbnails.scrollLeft).toBeGreaterThan(20);
});

test("a Carousel whose slides are not there yet has nowhere to go", async () => {
    mount(
        <Carousel label="Rooms" count={3}>
            <CarouselContent>{[]}</CarouselContent>
            <CarouselArrows />
        </Carousel>,
    );

    expect(disabled("Previous slide")).toBe(true);
    await expect.poll(() => disabled("Next slide")).toBe(true);
});

test("fewer small pictures than slides leave the row of them where it is", async () => {
    const scrollBy = vi.spyOn(Element.prototype, "scrollBy");
    mount(
        <CarouselModule
            label="Rooms"
            defaultIndex={2}
            controls={<CarouselThumbnails thumbnails={["a", "b"]} />}
        >
            {slides}
        </CarouselModule>,
    );

    await expect
        .poll(() => button("Go to slide 1").element().ariaCurrent)
        .toBe("false");
    expect(
        scrollBy.mock.contexts.filter((one) =>
            (one as Element).querySelector("[data-slot=carousel-thumbnail]"),
        ),
    ).toEqual([]);
    scrollBy.mockRestore();
});

test("with less motion the small pictures jump into view", async () => {
    const matches = window.matchMedia.bind(window);
    const media = vi
        .spyOn(window, "matchMedia")
        .mockImplementation((query) =>
            matches(query.includes("reduced-motion") ? "all" : query),
        );
    const scrollBy = vi.spyOn(Element.prototype, "scrollBy");
    mount(
        <CarouselModule
            label="Rooms"
            controls={<CarouselThumbnails thumbnails={["a", "b", "c"]} />}
        >
            {slides}
        </CarouselModule>,
    );

    await expect
        .poll(() => scrollBy.mock.calls)
        .toContainEqual([expect.objectContaining({ behavior: "instant" })]);
    scrollBy.mockRestore();
    media.mockRestore();
});

test("a CarouselPlay with words of its own is named by them", () => {
    mount(
        <Carousel label="Rooms" count={3} autoPlay={60_000}>
            <CarouselContent>{slides}</CarouselContent>
            <CarouselPlay>Stop</CarouselPlay>
        </Carousel>,
    );

    expect(button("Stop").element().hasAttribute("aria-label")).toBe(false);
});

test("a slide with a key stays the same one when a slide before it leaves", () => {
    /** A Carousel of these rooms, with words that are no element after them. */
    const drawn = (rooms: readonly string[]) => (
        <Carousel label="Rooms" count={rooms.length}>
            <CarouselContent>
                {rooms.map((room) => (
                    <CarouselItem key={room}>
                        <input aria-label={room} />
                    </CarouselItem>
                ))}
                Words
            </CarouselContent>
        </Carousel>
    );
    const { redraw } = mount(drawn(["Hall", "Kitchen", "Attic"]));
    const field = page.getByLabelText("Attic").element();
    redraw(drawn(["Kitchen", "Attic"]));

    expect(page.getByLabelText("Attic").element()).toBe(field);
    expect(row().textContent).toBe("Words");
    expect(
        field.closest("[data-slot=carousel-item]")?.getAttribute("aria-label"),
    ).toBe("2 / 2");
});

/** The words of the slide that stands first in the row. */
const inView = () =>
    [...row().children].find(
        (slide) =>
            Math.abs(
                slide.getBoundingClientRect().left -
                    row().getBoundingClientRect().left,
            ) < 2,
    )?.textContent;

const five = ["One", "Two", "Three", "Four", "Five"].map((word) => (
    <p key={word}>{word}</p>
));

test.each([{ loop: false }, { loop: true }])(
    "a Carousel that was hidden shows the slide it says, with loop $loop",
    async ({ loop }) => {
        const onIndexChange = vi.fn();
        const tree = (hidden: boolean, index?: number) => (
            <div hidden={hidden}>
                <CarouselModule
                    label="Rooms"
                    loop={loop}
                    defaultIndex={3}
                    index={index}
                    onIndexChange={onIndexChange}
                >
                    {five}
                </CarouselModule>
            </div>
        );
        const { host, redraw } = mount(tree(true));
        await wait(100);
        redraw(tree(false));
        await expect.poll(inView).toBe("Four");
        expect(host.querySelector("[data-current]")?.textContent).toBe("Four");

        // The parent goes to another slide while it is hidden again.
        redraw(tree(true, 3));
        await wait(100);
        redraw(tree(true, 1));
        await wait(100);
        redraw(tree(false, 1));
        await expect.poll(inView).toBe("Two");
        await wait(300);
        expect(inView()).toBe("Two");
        expect(onIndexChange).not.toHaveBeenCalled();
    },
);

test("autoplay that went on while it was hidden shows the slide it says", async () => {
    const tree = (hidden: boolean, autoPlay: number | undefined) => (
        <div hidden={hidden}>
            <CarouselModule label="Rooms" autoPlay={autoPlay}>
                {five}
            </CarouselModule>
        </div>
    );
    const { host, redraw } = mount(tree(true, 100));
    const said = () => host.querySelector("[data-current]")?.textContent;
    await expect.poll(said).toBe("Three");
    redraw(tree(false, undefined));

    await expect.poll(inView).toBe(said());
    expect(said()).not.toBe("One");
});

test.each([
    { from: 3, count: 3, to: 2 },
    { from: 4, count: 3, to: 2 },
    { from: 1, count: 1, to: 0 },
])(
    "from slide $from a row left with $count goes to its last one",
    async ({ from, count, to }) => {
        const onIndexChange = vi.fn();
        const tree = (length: number) => (
            <CarouselModule
                label="Rooms"
                defaultIndex={from}
                onIndexChange={onIndexChange}
            >
                {five.slice(0, length)}
            </CarouselModule>
        );
        const { host, redraw } = mount(tree(from === 1 ? 2 : 5));
        const said = () => host.querySelector("[data-current]")?.textContent;
        await expect.poll(inView).toBe(five[from]?.props.children);

        // What waited for the row to rest at the start is over.
        await wait(300);
        redraw(tree(count));
        // The row is measured at once, so it scrolls before it is watched.
        inView();
        await expect.poll(said).toBe(five[to]?.props.children);
        // The row tells where it rests a moment later.
        await wait(300);
        expect(said()).toBe(inView());
        expect(onIndexChange.mock.calls).toEqual([[to]]);
    },
);

test("in a layer that is still growing the row has the same last place", async () => {
    const { host } = mount(
        <div style={{ transform: "scale(0.9)" }}>
            <CarouselModule label="Rooms" perView={2} defaultIndex={3}>
                {five}
            </CarouselModule>
        </div>,
    );
    await wait(300);

    expect(page.getByRole("button", { name: /^Go to/ }).all()).toHaveLength(4);
    expect(host.querySelector("[data-current]")?.textContent).toBe("Four");
});

test("Next and then Previous at once leave the row where it was", async () => {
    const onIndexChange = vi.fn();
    mount(
        <CarouselModule label="Rooms" onIndexChange={onIndexChange}>
            {slides}
        </CarouselModule>,
    );
    for (const name of ["Next slide", "Previous slide"]) {
        act(() => {
            (button(name).element() as HTMLElement).click();
        });
    }
    // Longer than a glide and the rest after it.
    await wait(1000);

    expect(row().scrollLeft).toBe(0);
    expect(onIndexChange.mock.calls).toEqual([[1], [0]]);
});

test("a looping Carousel with no slides yet keeps its index", async () => {
    const onIndexChange = vi.fn();
    const tree = (rooms: readonly string[]) => (
        <Carousel
            label="Rooms"
            loop
            count={rooms.length}
            onIndexChange={onIndexChange}
        >
            <CarouselContent>
                {rooms.map((room) => (
                    <CarouselItem key={room}>{room}</CarouselItem>
                ))}
            </CarouselContent>
            <CarouselArrows />
            <CarouselDots />
        </Carousel>
    );
    const { redraw } = mount(tree([]));
    await wait(100);
    await userEvent.click(button("Previous slide"));
    await userEvent.click(button("Next slide"));
    redraw(tree(["Hall", "Kitchen"]));

    await expect.poll(() => current("Go to slide 1")).toBe("true");
    expect(onIndexChange).not.toHaveBeenCalled();
});

test.each([
    { perView: 1.6, count: 5 },
    { perView: 2.5, count: 7 },
])(
    "Previous moves the row from its end, with $perView in view",
    async ({ perView, count }) => {
        const onIndexChange = vi.fn();
        mount(
            <CarouselModule
                label="Rooms"
                perView={perView}
                defaultIndex={count - Math.floor(perView)}
                onIndexChange={onIndexChange}
            >
                {Array.from({ length: count }, (_, at) => (
                    <p key={at}>{at}</p>
                ))}
            </CarouselModule>,
        );
        const end = row().scrollWidth - row().clientWidth;
        await expect.poll(() => row().scrollLeft).toBeGreaterThan(end - 1);
        const index = count - Math.floor(perView) - 1;
        expect(disabled("Next slide")).toBe(true);

        await userEvent.click(button("Previous slide"));

        // The slide was nearest to the start of the row before the press too.
        await expect
            .poll(() => {
                const slide = row().children[index] as HTMLElement;

                return Math.abs(
                    slide.getBoundingClientRect().left -
                        row().getBoundingClientRect().left,
                );
            })
            .toBeLessThan(1);
        await wait(300);
        expect(onIndexChange.mock.calls).toEqual([[index]]);
    },
);

test("autoplay goes on once a slide that had the focus is removed", async () => {
    const ref = createRef<HTMLElement>();
    /** Rooms that each have a button to take them away. */
    function Rooms() {
        const [rooms, setRooms] = useState(["Hall", "Kitchen", "Attic"]);

        return (
            <CarouselModule label="Rooms" autoPlay={60_000} ref={ref}>
                {rooms.map((room) => (
                    <button
                        key={room}
                        type="button"
                        onClick={() => {
                            setRooms(rooms.filter((one) => one !== room));
                        }}
                    >
                        {room}
                    </button>
                ))}
            </CarouselModule>
        );
    }
    mount(<Rooms />);
    const hall = button("Hall").element() as HTMLElement;
    act(() => {
        hall.focus();
    });
    expect(ref.current?.dataset["state"]).toBe("paused");

    act(() => {
        hall.click();
    });

    expect(hall.isConnected).toBe(false);
    await expect.poll(() => ref.current?.dataset["state"]).toBe("playing");
});

test("autoplay goes on once the focus leaves a layer that a slide opens elsewhere", () => {
    const { host } = mount(
        <>
            <CarouselModule label="Rooms" autoPlay={60_000}>
                <div>
                    Hall
                    <Portal>
                        <button type="button">Book</button>
                    </Portal>
                </div>
                <p>Kitchen</p>
            </CarouselModule>
            <button type="button">After</button>
        </>,
    );
    const state = () =>
        host.querySelector<HTMLElement>("[data-slot=carousel]")?.dataset[
            "state"
        ];
    act(() => {
        (button("Book").element() as HTMLElement).focus();
    });
    expect(state()).toBe("paused");

    act(() => {
        (button("After").element() as HTMLElement).focus();
    });
    expect(state()).toBe("playing");
});

test("autoplay goes on once the focus moves on inside a shadow root", () => {
    const place = document.createElement("div");
    document.body.append(place);
    const shadow = place.attachShadow({ mode: "open" });
    const root = createRoot(shadow);
    onTestFinished(() => {
        act(() => {
            root.unmount();
        });
        place.remove();
    });
    act(() => {
        root.render(
            <>
                <CarouselModule label="Rooms" autoPlay={60_000}>
                    <button type="button">Hall</button>
                    <p>Kitchen</p>
                </CarouselModule>
                <button type="button" id="after">
                    After
                </button>
            </>,
        );
    });
    const state = () =>
        shadow.querySelector<HTMLElement>("[data-slot=carousel]")?.dataset[
            "state"
        ];
    act(() => {
        (button("Hall").element() as HTMLElement).focus();
    });
    expect(state()).toBe("paused");

    act(() => {
        shadow.querySelector<HTMLElement>("#after")?.focus();
    });
    expect(state()).toBe("playing");
});

test.each([{ loop: false }, { loop: true }])(
    "a row scrolled to a slide the parent refuses goes back to its own, with loop $loop",
    async ({ loop }) => {
        const onIndexChange = vi.fn();
        mount(
            <CarouselModule
                label="Rooms"
                loop={loop}
                index={0}
                onIndexChange={onIndexChange}
            >
                {slides}
            </CarouselModule>,
        );
        /** How far the first slide is from the start of the row. */
        const away = () =>
            Math.round(
                page
                    .getByRole("group", { name: "1 / 3" })
                    .element()
                    .getBoundingClientRect().left -
                    row().getBoundingClientRect().left,
            );
        await wait(300);

        row().scrollBy({ left: 316, behavior: "instant" });
        expect(away()).toBe(-316);

        await expect.poll(() => onIndexChange.mock.calls).toEqual([[1]]);
        await expect.poll(away).toBe(0);
        await wait(300);
        expect(onIndexChange).toHaveBeenCalledOnce();
    },
);
