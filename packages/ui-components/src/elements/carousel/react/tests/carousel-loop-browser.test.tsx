import { beforeEach, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import {
    CarouselModule,
    type CarouselModulePropsType,
} from "../../../../modules/carousel-module/react/carousel-module.js";

/** The layout the classes give, which a test page does not compile. */
const layout = `
[aria-roledescription=carousel] > [role=group] { display: flex; overflow: auto; width: 300px; scroll-snap-type: x mandatory; }
[aria-roledescription=carousel] > [role=group] > * { flex-shrink: 0; min-width: 0; min-height: 0; height: 50px; scroll-snap-align: start; }
.vertical [aria-roledescription=carousel] > [role=group] { flex-direction: column; height: 100px; scroll-snap-type: y mandatory; }
.vertical [aria-roledescription=carousel] > [role=group] > * { height: auto; }
`;

beforeEach(async () => {
    const style = document.createElement("style");
    style.textContent = layout;
    const outside = document.createElement("button");
    outside.textContent = "Outside";
    document.body.append(outside, style);
    await userEvent.hover(outside);

    return () => {
        outside.remove();
        style.remove();
    };
});

const row = () =>
    page.getByRole("group", { name: "Rooms" }).element() as HTMLElement;
const button = (name: string) => page.getByRole("button", { name });
const wait = (time: number) =>
    new Promise<void>((resolve) => setTimeout(resolve, time));

/** Waits until the row has stood still for longer than it takes to settle. */
const rest = async () => {
    let still = 0;
    let last = "";
    while (still < 6) {
        await wait(50);
        const now = `${row().scrollLeft} ${row().scrollTop}`;
        still = now === last ? still + 1 : 0;
        last = now;
    }
};

/** Draws a looping Carousel of `count` slides. */
const draw = (
    count: number,
    props: Partial<CarouselModulePropsType> = {},
    around: { readonly dir?: "rtl"; readonly className?: string } = {},
) =>
    mount(
        <div {...around}>
            <CarouselModule label="Rooms" loop {...props}>
                {Array.from({ length: count }, (_, at) => (
                    <p key={at}>{at + 1}</p>
                ))}
            </CarouselModule>
        </div>,
    );

/** The slides in view from the start of the row on, by their numbers. */
const inView = (axis: "x" | "y" = "x") => {
    const box = row().getBoundingClientRect();
    const [start, end] =
        axis === "x"
            ? (["left", "right"] as const)
            : (["top", "bottom"] as const);
    const rtl = getComputedStyle(row()).direction === "rtl" ? -1 : 1;

    return Array.from(row().children, (slide) => ({
        place: slide.getBoundingClientRect(),
        text: slide.textContent,
    }))
        .filter(
            ({ place }) =>
                place[end] > box[start] + 2 && place[start] < box[end] - 2,
        )
        .sort((a, b) => (a.place[start] - b.place[start]) * rtl)
        .map(({ text }) => text)
        .join(" ");
};

/**
 * Runs `move`, and gives what was in view in each frame until the row rests, or
 * until `move` is done for a row that never does.
 */
const watch = async (
    move: () => Promise<void>,
    axis: "x" | "y" = "x",
    ownPace = false,
) => {
    const seen = [inView(axis)];
    let watching = true;
    const look = () => {
        if (!watching) return;
        const now = inView(axis);
        if (now !== seen.at(-1)) seen.push(now);
        requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
    await move();
    if (!ownPace) await rest();
    watching = false;

    return seen;
};
const press = (name: string) => () => userEvent.click(button(name));

test("the first slide comes in after the last, and the last before the first", async () => {
    draw(3, { defaultIndex: 2 });
    expect(inView()).toBe("3");

    expect(await watch(press("Next slide"))).toEqual(["3", "3 1", "1"]);
    expect(await watch(press("Next slide"))).toEqual(["1", "1 2", "2"]);
    expect(await watch(press("Previous slide"))).toEqual(["2", "1 2", "1"]);
    expect(await watch(press("Previous slide"))).toEqual(["1", "3 1", "3"]);
});

test("two slides go on the same way", async () => {
    draw(2);
    expect(await watch(press("Next slide"))).toEqual(["1", "1 2", "2"]);
    expect(await watch(press("Next slide"))).toEqual(["2", "2 1", "1"]);
    expect(await watch(press("Previous slide"))).toEqual(["1", "2 1", "2"]);
    expect(await watch(press("Previous slide"))).toEqual(["2", "1 2", "1"]);
});

test("autoplay goes on the same way at the end", async () => {
    const onIndexChange = vi.fn();
    draw(3, { autoPlay: 700, defaultIndex: 1, onIndexChange });
    const seen = await watch(() => wait(2300), "x", true);

    expect(seen.slice(0, 5)).toEqual(["2", "2 3", "3", "3 1", "1"]);
    expect(onIndexChange.mock.calls.slice(0, 3)).toEqual([[2], [0], [1]]);
});

test("with two in view, the row starts with every slide", async () => {
    draw(4, { perView: 2, gap: 0, defaultIndex: 2 });
    expect(page.getByRole("button", { name: /^Go to/ }).all()).toHaveLength(4);
    expect(inView()).toBe("3 4");
    expect(await watch(press("Next slide"))).toEqual(["3 4", "3 4 1", "4 1"]);
    expect(await watch(press("Next slide"))).toEqual(["4 1", "4 1 2", "1 2"]);
});

test("a dot goes to its slide wherever it stands", async () => {
    draw(3, { perView: 2, gap: 0 });
    for (const slide of [3, 1, 2, 1, 3, 2]) {
        await userEvent.click(button(`Go to slide ${slide}`));
        await rest();
        expect(inView()).toBe(`${slide} ${(slide % 3) + 1}`);
        expect(
            button(`Go to slide ${slide}`)
                .element()
                .getAttribute("aria-current"),
        ).toBe("true");
    }
});

test("quick presses end at the right slide", async () => {
    draw(3);
    for (let turn = 0; turn < 4; turn += 1) {
        (button("Next slide").element() as HTMLElement).click();
        await wait(150);
    }
    await rest();
    expect(inView()).toBe("2");
});

test("a row moved by hand goes round in both ways", async () => {
    draw(3);
    for (const slide of ["3", "2", "1"]) {
        row().scrollBy({ left: -316, behavior: "instant" });
        await wait(300);
        expect(inView()).toBe(slide);
    }
});

test("from right to left and down, it goes round too", async () => {
    draw(3, { defaultIndex: 2 }, { dir: "rtl" });
    expect(await watch(press("Next slide"))).toEqual(["3", "3 1", "1"]);
    expect(await watch(press("Previous slide"))).toEqual(["1", "3 1", "3"]);
});

test("a vertical row goes round", async () => {
    draw(
        3,
        { defaultIndex: 2, orientation: "vertical", gap: 0 },
        { className: "vertical" },
    );
    expect(await watch(press("Next slide"), "y")).toEqual(["3", "3 1", "1"]);
    expect(await watch(press("Previous slide"), "y")).toEqual([
        "1",
        "3 1",
        "3",
    ]);
});

test("an index with no slide moves nothing", async () => {
    draw(3, { index: 7 });
    await rest();
    expect(inView()).toBe("1");
});

test("a row that shows all its slides stays as it is", () => {
    draw(2, { perView: 2, gap: 0 });
    expect(inView()).toBe("1 2");
    expect(button("Next slide").all()).toHaveLength(0);
});

test("a second press before the row is half way goes back to the slide it left", async () => {
    const onIndexChange = vi.fn();
    draw(2, { onIndexChange });
    for (const pause of [0, 80]) {
        onIndexChange.mockClear();
        (button("Next slide").element() as HTMLElement).click();
        await wait(pause);
        (button("Next slide").element() as HTMLElement).click();
        await rest();

        expect(inView()).toBe("1");
        expect(onIndexChange.mock.calls).toEqual([[1], [0]]);
    }
});
